'use client';

import Link from 'next/link';
import { useState, type FormEvent } from 'react';
import { Send, Sparkles, X } from 'lucide-react';
import { formatPrice } from '@/lib/format';

interface AiRecommendation {
  slug: string;
  title: string;
  price: number;
  stockQuantity: number;
}

interface ChatMessage {
  id: string;
  role: 'assistant' | 'user';
  text: string;
  recommendations?: AiRecommendation[];
}

interface AiAssistantWidgetProps {
  label: string;
  welcomeMessage: string;
  currencySymbol: string;
}

const QUICK_PROMPTS = [
  'Minimalist lamp for reading',
  'Gifts under $120',
  'Track my order',
  'Shipping & returns',
];

export function AiAssistantWidget({
  label,
  welcomeMessage,
  currencySymbol,
}: AiAssistantWidgetProps) {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: welcomeMessage,
    },
  ]);

  const sendMessage = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
    };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/ai-assistant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, mode: 'chat' }),
      });
      const data = await res.json();
      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply || 'Here is what I found for you.',
          recommendations: data.recommendations,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'I could not reach the assistant endpoint right now. Please try again in a moment.',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {open ? (
        <section className="ai-panel" aria-label={label}>
          <header className="ai-panel-header">
            <div>
              <p className="ai-panel-title">{label}</p>
              <span className="ai-panel-status">Online · Live Catalog &amp; Specs</span>
            </div>
            <button
              type="button"
              className="icon-btn"
              aria-label="Close AI assistant"
              onClick={() => setOpen(false)}
            >
              <X size={18} color="#ffffff" />
            </button>
          </header>

          <div className="ai-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-bubble ai-bubble-${msg.role}`}>
                <p>{msg.text}</p>
                {msg.recommendations && msg.recommendations.length > 0 ? (
                  <div className="ai-suggestions">
                    {msg.recommendations.map((rec) => (
                      <Link
                        key={rec.slug}
                        href={`/product/${rec.slug}`}
                        className="ai-product-chip"
                        onClick={() => setOpen(false)}
                      >
                        <span>{rec.title}</span>
                        <strong>{formatPrice(rec.price, currencySymbol)}</strong>
                      </Link>
                    ))}
                  </div>
                ) : null}
              </div>
            ))}
            {loading ? (
              <div className="ai-bubble ai-bubble-assistant">Searching live catalog…</div>
            ) : null}
          </div>

          <div className="ai-quick-prompts">
            {QUICK_PROMPTS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                className="ai-prompt-chip"
                onClick={() => void sendMessage(prompt)}
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="ai-input-form">
            <input
              type="text"
              className="form-input"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about products, specs, orders…"
              aria-label="Ask AI shopping assistant"
            />
            <button type="submit" className="btn btn-primary btn-sm" aria-label="Send message">
              <Send size={14} />
            </button>
          </form>
        </section>
      ) : null}

      <button
        type="button"
        className="ai-launcher"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        <Sparkles size={16} aria-hidden="true" />
        <span>{label}</span>
      </button>
    </>
  );
}
