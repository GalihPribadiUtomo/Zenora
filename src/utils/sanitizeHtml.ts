/**
 * Sanitizes formatted exam/question HTML strings by stripping unsafe tags,
 * event handlers, and javascript: URIs while preserving basic inline
 * Japanese/formatting markup (<u>, <b>, <strong>, <em>, <ruby>, <rt>, <rp>, <br>).
 */
const ALLOWED_TAGS = new Set(['u', 'b', 'strong', 'em', 'i', 'ruby', 'rt', 'rp', 'br', 'span']);

export function sanitizeFormattedHtml(raw: string): string {
  if (!raw) return '';
  // Strip script/style/iframe/object/embed blocks entirely
  let cleaned = raw.replace(/<\s*(script|style|iframe|object|embed|svg|math)[^>]*>[\s\S]*?<\/\s*\1\s*>/gi, '');
  // Strip self-closing or unclosed dangerous tags
  cleaned = cleaned.replace(/<\s*(script|style|iframe|object|embed|link|meta|base)[^>]*\/?>/gi, '');
  // Keep only allowlisted tags and strip all attributes from them
  cleaned = cleaned.replace(/<\/?([a-zA-Z0-9-]+)(\s[^>]*)?>/g, (match, tagName: string) => {
    const lower = tagName.toLowerCase();
    if (!ALLOWED_TAGS.has(lower)) return '';
    if (match.startsWith('</')) return `</${lower}>`;
    if (lower === 'br') return '<br />';
    return `<${lower}>`;
  });
  return cleaned;
}
