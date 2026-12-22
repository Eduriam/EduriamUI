import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

const version = process.env.RELEASE_VERSION;
if (!/^v\d+\.\d+\.\d+$/.test(version ?? "")) throw new Error("Expected a stable vX.Y.Z tag");
for (const name of ["core", "x"]) {
  const pkg = JSON.parse(readFileSync(`src/eduriam-ui-${name}/package.json`, "utf8"));
  if (`v${pkg.version}` !== version) throw new Error(`Version mismatch in ${pkg.name}`);
}
const sha = execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim();
const runs = JSON.parse(execFileSync("gh", [
  "run", "list", "--workflow", "ci.yml", "--commit", sha, "--branch", "main",
  "--status", "success", "--json", "databaseId", "--limit", "1",
], { encoding: "utf8" }));
if (!runs.length) throw new Error("This commit needs a successful main CI run before publishing");
