import { spawn } from "node:child_process";
import { createReadStream, existsSync, readFileSync } from "node:fs";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

const files = JSON.parse(readFileSync("nature-parts/index.json", "utf8"));
const tar = spawn("tar", ["-xzf", "-", "-C", "public"], {stdio:["pipe","inherit","inherit"]});
const done = new Promise((resolve,reject) => {
  tar.once("error", reject);
  tar.once("close", code => code ? reject(new Error("Nature catalog extraction failed")) : resolve());
});
async function* input() {
  for (const file of files) yield* createReadStream("nature-parts/" + file);
}
await Promise.all([pipeline(Readable.from(input()), tar.stdin), done]);
for (const file of ["public/index.html","public/economics/index.html","public/nature/index.html","public/nature-data/index.json"]) {
  if (!existsSync(file)) throw new Error("Missing " + file);
}
