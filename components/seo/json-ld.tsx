interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Safely serializes Schema.org JSON-LD into a <script type="application/ld+json"> tag,
 * escaping `<` characters per Next.js security guidance.
 */
export function JsonLd({ data }: JsonLdProps) {
  const safeJson = JSON.stringify(data).replace(/</g, "\\u003c");

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: safeJson }}
    />
  );
}
