interface RichContentProps {
  content?: string | null;
  className?: string;
}

/**
 * Safe HTML sanitizer removing executable script tags, iframes, objects,
 * inline event handlers (on*), and javascript: URLs while preserving all
 * editorial HTML pasted in Strapi Admin (h1-h6, p, ul, ol, li, table, a, img, blockquote, div, span, strong, em, br, hr).
 */
function sanitizeHtml(raw: string): string {
  return raw
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<iframe\b[^<]*(?:(?!<\/iframe>)<[^<]*)*<\/iframe>/gi, '')
    .replace(/<object\b[^<]*(?:(?!<\/object>)<[^<]*)*<\/object>/gi, '')
    .replace(/<embed\b[^>]*>/gi, '')
    .replace(/\s+on[a-z]+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, '')
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"');
}

function hasHtmlTags(value: string): boolean {
  return /<\/?[a-z][\s\S]*?>/i.test(value);
}

export function RichContent({ content, className = '' }: RichContentProps) {
  if (!content || !content.trim()) return null;

  if (hasHtmlTags(content)) {
    const clean = sanitizeHtml(content);
    return (
      <div
        className={`rich-html ${className}`.trim()}
        dangerouslySetInnerHTML={{ __html: clean }}
      />
    );
  }

  const paragraphs = content
    .split(/\n{2,}/)
    .map((p) => p.trim())
    .filter(Boolean);

  return (
    <div className={`rich-html ${className}`.trim()}>
      {paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}
    </div>
  );
}
