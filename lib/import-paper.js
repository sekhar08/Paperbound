import https from "node:https";
import { lookup } from "node:dns/promises";
import ipaddr from "ipaddr.js";
import { load } from "cheerio";

const limit = 12 * 1024 * 1024;
export const tidy = (text) =>
  text
    .replace(/[\u0000-\u0008]/g, "")
    .replace(/\s+/g, " ")
    .trim();
const paperError = (message) => new Error(message);

async function publicPage(value, redirects = 0) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw paperError("Enter the complete HTTPS link to a paper.");
  }
  if (
    url.protocol !== "https:" ||
    url.username ||
    url.password ||
    (url.port && url.port !== "443")
  )
    throw paperError("Use a public HTTPS paper link or upload the PDF.");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  const addresses = await lookup(host, { all: true });
  if (
    !addresses.length ||
    addresses.some(
      ({ address }) => ipaddr.process(address).range() !== "unicast",
    )
  )
    throw paperError("Use a public research paper URL.");
  const record = addresses.find((a) => a.family === 4) || addresses[0];
  const reply = await new Promise((resolve, reject) => {
    const req = https.get(
      url,
      {
        agent: false,
        family: record.family,
        autoSelectFamily: false,
        lookup: (_hostname, options, callback) =>
          options.all
            ? callback(null, [record])
            : callback(null, record.address, record.family),
        headers: {
          "User-Agent": "Paperbound/1.0 (research reading tool)",
          Accept: "text/html,application/pdf",
          "Accept-Encoding": "identity",
        },
        signal: AbortSignal.timeout(18000),
      },
      (res) => {
        if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
          res.resume();
          resolve({ next: res.headers.location });
          return;
        }
        if (res.statusCode !== 200) {
          res.resume();
          reject(
            paperError(
              "The publisher did not return the paper. Upload a readable PDF instead.",
            ),
          );
          return;
        }
        const chunks = [];
        let bytes = 0;
        res.on("data", (chunk) => {
          bytes += chunk.length;
          if (bytes > limit) {
            req.destroy(paperError("The linked document is too large."));
            return;
          }
          chunks.push(chunk);
        });
        res.on("error", reject);
        res.on("end", () =>
          resolve({
            buffer: Buffer.concat(chunks),
            type: res.headers["content-type"] || "",
            url: url.href,
          }),
        );
      },
    );
    req.on("error", reject);
  });
  if ("next" in reply) {
    if (!reply.next || redirects >= 4)
      throw paperError("Too many redirects. Try a direct PDF link.");
    return publicPage(new URL(reply.next, url).href, redirects + 1);
  }
  return reply;
}
export async function parsePdf(buffer, filename, url = "") {
  if (buffer.subarray(0, 5).toString() !== "%PDF-")
    throw paperError("This file does not appear to be a PDF.");
  const { getDocument } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  const task = getDocument({
    data: new Uint8Array(buffer),
    useSystemFonts: false,
    isEvalSupported: false,
    useWorkerFetch: false,
  });
  try {
    const doc = await task.promise;
    if (doc.numPages > 120) throw paperError("Use a paper of up to 120 pages.");
    const meta = await doc.getMetadata().catch(() => ({}));
    const blocks = [];
    let firstLine = "";
    for (let i = 1; i <= doc.numPages; i++) {
      const page = await doc.getPage(i);
      const content = await page.getTextContent();
      const lines = content.items
        .filter((x) => typeof x.str === "string")
        .map((x) => x.str + (x.hasEOL ? "\n" : " "))
        .join("");
      if (i === 1) {
        const frontMatter = content.items.slice(0, 120);
        const eligible = frontMatter.filter(
          (item) =>
            typeof item.str === "string" &&
            item.str.trim().length > 9 &&
            item.str.length < 170 &&
            Math.abs(item.transform[1]) < 1 &&
            !/copyright|permission|reprint|^arxiv:|^proceedings|https?:|@/i.test(
              item.str,
            ),
        );
        const heading = eligible.sort((a, b) => b.height - a.height)[0];
        firstLine = heading ? tidy(heading.str) : "";
      }
      const text = tidy(lines.replace(/(\p{L})-\n(\p{Ll})/gu, "$1$2"));
      if (text)
        blocks.push({
          label: "Page " + i,
          text: text.slice(0, 16000),
          url: url ? url.split("#")[0] + "#page=" + i : "",
        });
      page.cleanup();
    }
    return {
      title: tidy(
        meta.info?.Title ||
          firstLine ||
          filename.replace(/\.pdf$/i, "") ||
          "Imported paper",
      ).slice(0, 180),
      byline: tidy(meta.info?.Author || "PDF expedition").slice(0, 120),
      url,
      blocks,
    };
  } finally {
    await task.destroy();
  }
}
export async function parseLink(input) {
  let url = input.trim();
  const arxiv = url.match(
    /^https:\/\/(?:www\.)?arxiv\.org\/(?:abs|pdf|html)\/([a-z.-]+\/\d{7}|\d{4}\.\d{4,5})(v\d+)?(?:\.pdf)?\/?(?:[?#].*)?$/i,
  );
  let reply;
  if (arxiv) {
    const id = arxiv[1] + (arxiv[2] || "");
    try {
      reply = await publicPage("https://arxiv.org/html/" + id);
    } catch {
      reply = await publicPage("https://arxiv.org/pdf/" + id);
    }
  } else reply = await publicPage(url);
  if (reply.buffer.subarray(0, 5).toString() === "%PDF-")
    return parsePdf(reply.buffer, "Linked paper", reply.url);
  if (!reply.type.includes("html"))
    throw paperError("Use a full-text article page or a direct PDF link.");
  const $ = load(reply.buffer.toString("utf8"));
  const title = tidy(
    $('meta[name="citation_title"]').attr("content") ||
      $("h1").first().text() ||
      $("title").text(),
  ).slice(0, 180);
  const author =
    $('meta[name="citation_author"]').first().attr("content") || "Linked paper";
  $(
    "nav,aside,footer,script,style,header,.ltx_bibliography,[role=navigation]",
  ).remove();
  const root = $("article").first().length
    ? $("article").first()
    : $("main").first().length
      ? $("main").first()
      : $("body");
  const blocks = [];
  let label = "Opening",
    anchor = "";
  root.find("h1,h2,h3,h4,p").each((_, el) => {
    if (el.tagName !== "p") {
      label = tidy($(el).text()).slice(0, 110) || label;
      anchor = $(el).attr("id") || $(el).closest("section").attr("id") || "";
      return;
    }
    const text = tidy($(el).text());
    if (
      text.length >= 65 &&
      !/references|bibliography/i.test(label) &&
      blocks.length < 400
    ) {
      blocks.push({
        label,
        text: text.slice(0, 5000),
        url:
          reply.url.split("#")[0] +
          (anchor ? "#" + encodeURIComponent(anchor) : ""),
      });
    }
  });
  return {
    title: title || "Linked paper",
    byline: author,
    url: reply.url,
    blocks,
  };
}
