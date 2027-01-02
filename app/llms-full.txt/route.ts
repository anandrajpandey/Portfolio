import { getPortfolioContent } from "@/lib/cms/storage";
import { buildLlmsFullTxt } from "@/lib/seo/llms";

export const revalidate = 60;

export async function GET() {
  const content = await getPortfolioContent();
  const body = buildLlmsFullTxt(content);

  return new Response(body, {
    status: 200,
    headers: {
      "Content-Type": "text/plain; charset=utf-8",
      "Cache-Control": "public, s-maxage=60, stale-while-revalidate=300",
      "X-Robots-Tag": "index, follow",
    },
  });
}
