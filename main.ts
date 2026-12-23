// Entry paperwork for boost-x-daily-20261222-2000.
// Validates POSTS.json (the four quote-post URLs) and copies it unchanged
// into the output directory. No network, no randomness: same input, same
// output, every run.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf-8");
const manifest = JSON.parse(raw) as { posts?: unknown };
const posts = manifest.posts;

if (!Array.isArray(posts) || posts.length === 0 || posts.length > 4) {
  throw new Error("POSTS.json must list between 1 and 4 posts");
}

const seen = new Set<string>();
let account: string | null = null;
for (const post of posts) {
  if (typeof post !== "string") throw new Error("post entry is not a string");
  const m = post.match(
    /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d{15,25})$/,
  );
  if (!m) throw new Error(`malformed status URL: ${post}`);
  if (account === null) account = m[1];
  if (m[1] !== account) throw new Error("posts span more than one account");
  if (seen.has(m[2])) throw new Error(`duplicate status id: ${m[2]}`);
  seen.add(m[2]);
}

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(`ok: ${posts.length} posts from @${account}`);
