import { NextResponse } from 'next/server';
import { getProducts } from '@/lib/strapi';
import { getEffectivePrice } from '@/lib/format';
import type { Product } from '@/types/product';

interface AssistantRequest {
  message?: string;
  mode?: 'chat' | 'search';
}

function scoreProduct(product: Product, query: string): number {
  const q = query.toLowerCase();
  const tokens = q.split(/\s+/).filter((t) => t.length > 1);
  if (tokens.length === 0) return product.isFeatured ? 2 : 1;

  const haystack = [
    product.title,
    product.shortDescription || '',
    product.description || '',
    product.brand || '',
    product.category?.name || '',
    ...(Array.isArray(product.semanticTags) ? product.semanticTags : []),
    ...(product.specifications || []).map((s) => `${s.key} ${s.value}`),
  ]
    .join(' ')
    .toLowerCase();

  let score = 0;
  for (const token of tokens) {
    if (product.title.toLowerCase().includes(token)) score += 6;
    if ((product.category?.name || '').toLowerCase().includes(token)) score += 4;
    if (haystack.includes(token)) score += 2;
  }

  // Price intent hints
  const underMatch = q.match(/under\s*\$?(\d+)/);
  if (underMatch) {
    const budget = Number(underMatch[1]);
    if (getEffectivePrice(product) <= budget) score += 5;
    else score -= 3;
  }

  if (q.includes('sale') || q.includes('discount') || q.includes('deal')) {
    if (product.discountPrice && product.discountPrice < product.price) score += 5;
  }
  if (q.includes('gift') && getEffectivePrice(product) <= 120) score += 2;
  if (q.includes('desk') || q.includes('office') || q.includes('work')) {
    if (['workspace', 'lighting'].includes((product.category?.slug || '').toLowerCase())) score += 4;
  }

  return score;
}

async function callOpenAiIfConfigured(
  message: string,
  catalogSummary: string,
): Promise<string | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
        temperature: 0.4,
        max_tokens: 240,
        messages: [
          {
            role: 'system',
            content: `You are a concise, helpful luxury e-commerce shopping assistant. Recommend only products from the provided live catalog. Keep responses under 3 short sentences. Live catalog:\n${catalogSummary}`,
          },
          { role: 'user', content: message },
        ],
      }),
    });
    if (!res.ok) return null;
    const data = await res.json();
    return data?.choices?.[0]?.message?.content?.trim() || null;
  } catch {
    return null;
  }
}

async function callGeminiIfConfigured(
  message: string,
  catalogSummary: string,
): Promise<string | null> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are a concise, helpful luxury e-commerce shopping assistant. Recommend only products from the live catalog below. Keep responses under 3 sentences.\n\nCatalog:\n${catalogSummary}\n\nCustomer question: ${message}`,
                },
              ],
            },
          ],
        }),
      },
    );
    if (!res.ok) return null;
    const data = await res.json();
    return data?.candidates?.[0]?.content?.parts?.[0]?.text?.trim() || null;
  } catch {
    return null;
  }
}

export async function POST(req: Request) {
  let body: AssistantRequest = {};
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request' }, { status: 400 });
  }

  const message = (body.message || '').trim();
  const mode = body.mode || 'chat';
  if (!message) {
    return NextResponse.json({ error: 'Message is required' }, { status: 400 });
  }

  const { items: products } = await getProducts({ pageSize: 50 });

  const ranked = products
    .map((product) => ({ product, score: scoreProduct(product, message) }))
    .sort((a, b) => b.score - a.score)
    .filter((entry) => entry.score > 0)
    .slice(0, mode === 'search' ? 12 : 3)
    .map((entry) => entry.product);

  const recommended = (ranked.length > 0 ? ranked : products.slice(0, 3)).map((p) => ({
    slug: p.slug,
    title: p.title,
    price: getEffectivePrice(p),
    originalPrice: p.price,
    category: p.category?.name || '',
    stockQuantity: p.stockQuantity,
  }));

  if (mode === 'search') {
    return NextResponse.json({
      query: message,
      results: ranked.length > 0 ? ranked : [],
    });
  }

  const catalogSummary = recommended
    .map((p) => `- ${p.title} (${p.category}): $${p.price}, stock: ${p.stockQuantity}`)
    .join('\n');

  let reply =
    (await callOpenAiIfConfigured(message, catalogSummary)) ||
    (await callGeminiIfConfigured(message, catalogSummary));

  if (!reply) {
    const lower = message.toLowerCase();
    if (lower.includes('order') || lower.includes('track')) {
      reply =
        'You can track live order milestones anytime from your Account dashboard or by visiting /order and entering your order number or tracking ID.';
    } else if (lower.includes('return') || lower.includes('refund')) {
      reply =
        'All orders include a 30-day complimentary home trial with free returns. Refunds are processed within 3–5 business days after inspection.';
    } else if (lower.includes('ship') || lower.includes('delivery')) {
      reply =
        'Standard delivery takes 3–5 business days, while express delivery arrives in 1–2 business days and is complimentary on orders over $150.';
    } else if (recommended.length > 0) {
      reply = `Based on what you described, I recommend starting with ${recommended
        .map((p) => `${p.title} ($${p.price})`)
        .join(', ')}. Tap any suggestion below to inspect live stock and specifications.`;
    } else {
      reply =
        'Connect your Strapi 5 backend to load live catalog recommendations, or ask me about shipping, returns, or order tracking.';
    }
  }

  return NextResponse.json({
    reply,
    recommendations: recommended,
  });
}
