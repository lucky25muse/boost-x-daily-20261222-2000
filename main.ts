// Entry paperwork for boost-x-daily-20261222-2000.
// Validates POSTS.json (the four quote-post URLs) and copies it unchanged
// into the output directory. No network, no randomness: same input, same
// output, every run. Validation errors name the offending entry by its
// 1-based position so a bad manifest is quick to fix.
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const botDir = process.env.MAKEFUN_BOT_DIR ?? ".";
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "out";

const raw = readFileSync(join(botDir, "POSTS.json"), "utf-8");
const manifest = JSON.parse(raw) as { posts?: unknown };
const posts = manifest.posts;

if (!Array.isArray(posts)) {
  throw new Error("POSTS.json: \"posts\" must be an array of status URLs");
}
if (posts.length === 0 || posts.length > 4) {
  throw new Error(
    `POSTS.json: expected between 1 and 4 posts, found ${posts.length}`,
  );
}

const seen = new Map<string, number>();
const ids: string[] = [];
let account: string | null = null;
posts.forEach((post, index) => {
  const where = `POSTS.json entry ${index + 1} of ${posts.length}`;
  if (typeof post !== "string") {
    throw new Error(`${where}: not a string (${typeof post})`);
  }
  const m = post.match(
    /^https:\/\/x\.com\/([A-Za-z0-9_]+)\/status\/(\d{15,25})$/,
  );
  if (!m) throw new Error(`${where}: malformed status URL: ${post}`);
  if (account === null) account = m[1];
  if (m[1] !== account) {
    throw new Error(
      `${where}: account @${m[1]} differs from @${account} of entry 1`,
    );
  }
  const firstSeen = seen.get(m[2]);
  if (firstSeen !== undefined) {
    throw new Error(
      `${where}: duplicate status id ${m[2]} (first at entry ${firstSeen})`,
    );
  }
  seen.set(m[2], index + 1);
  ids.push(m[2]);
});

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, "POSTS.json"), raw);
console.log(
  `ok: ${posts.length} posts from @${account}, manifest ${raw.length} bytes copied unchanged`,
);
console.log(`ids (${ids.length}): ${ids.join(", ")}`);
