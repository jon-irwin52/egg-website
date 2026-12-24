import { readFile } from "node:fs/promises";
import path from "node:path";

export const dynamic = "force-static";

export async function GET() {
  const html = await readFile(
    path.join(process.cwd(), "content", "home.html"),
    "utf8"
  );
  // Web3Forms access keys are public by design; the page needs it to send the contact form.
  const key = (process.env.NEXT_PUBLIC_WEB3FORMS_KEY ?? "").replace(/[^\w-]/g, "");
  return new Response(html.replace("__WEB3FORMS_KEY__", key), {
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}
