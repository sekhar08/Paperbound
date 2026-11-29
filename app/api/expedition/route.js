import { metric } from "@vercel/functions";
import { parseLink, parsePdf } from "../../../lib/import-paper";
import { makeQuest } from "../../../lib/make-quest";

export const runtime = "nodejs";
export const maxDuration = 120;
const maxFile = 4 * 1024 * 1024;
async function readBody(request) {
  const limit = maxFile + 32000;
  if (Number(request.headers.get("content-length")) > limit)
    throw new Error("Upload a PDF of 4 MB or less, or use its public link.");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Choose a PDF or enter a paper link.");
  const chunks = [];
  let size = 0;
  try {
    for (;;) {
      const { value, done } = await reader.read();
      if (done) break;
      size += value.length;
      if (size > limit) {
        await reader.cancel();
        throw new Error("This upload exceeds the 4 MB limit.");
      }
      chunks.push(Buffer.from(value));
    }
  } finally {
    reader.releaseLock();
  }
  return Buffer.concat(chunks);
}
export async function POST(request) {
  const start = performance.now();
  let outcome = "error";
  try {
    const body = await readBody(request);
    const type = request.headers.get("content-type") || "";
    let paper,
      withAI = false;
    if (type.includes("multipart/form-data")) {
      const data = await new Response(body, {
        headers: { "content-type": type },
      }).formData();
      const file = data.get("paper");
      if (
        !file ||
        typeof file.arrayBuffer !== "function" ||
        !file.size ||
        file.size > maxFile
      )
        throw new Error("Choose a PDF of up to 4 MB.");
      paper = await parsePdf(Buffer.from(await file.arrayBuffer()), file.name);
      withAI = data.get("ai") === "true";
    } else if (type.includes("application/json")) {
      const data = JSON.parse(body.toString());
      if (typeof data.url !== "string" || data.url.length > 2048)
        throw new Error("Enter a valid paper link.");
      paper = await parseLink(data.url);
      withAI = data.ai === true;
    } else throw new Error("Send a PDF file or a public paper link.");
    const result = await makeQuest(paper, withAI);
    outcome = "success";
    return Response.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    const message = error instanceof Error ? error.message : "";
    const known =
      /^(Enter |Use |Too many redirects|The (publisher|linked document|paper has)|Choose |Upload |This (file|upload)|We need |AI guide access|Send )/.test(
        message,
      );
    return Response.json(
      {
        error: known
          ? message
          : "We couldn’t read this paper or generate its guide. Try a searchable PDF or use passage mode.",
      },
      { status: 422 },
    );
  } finally {
    metric("expedition.imports", 1, { outcome });
    metric("expedition.import_ms", performance.now() - start, { outcome });
  }
}
