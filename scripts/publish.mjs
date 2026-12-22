import { execFileSync, spawnSync } from "node:child_process";
import { readFileSync } from "node:fs";
import path from "node:path";

const registry = "https://npm.pkg.github.com";
for (const name of ["core", "x"]) {
  const cwd = path.resolve(`src/eduriam-ui-${name}`);
  const pkg = JSON.parse(readFileSync(path.join(cwd, "package.json"), "utf8"));
  const [packed] = JSON.parse(execFileSync("npm", ["pack", "--json", "--ignore-scripts"], { cwd, encoding: "utf8" }));
  const existing = spawnSync("npm", ["view", `${pkg.name}@${pkg.version}`, "dist.integrity", "--json", "--registry", registry], { cwd, encoding: "utf8" });
  if (existing.status === 0 && existing.stdout.trim()) {
    if (JSON.parse(existing.stdout) !== packed.integrity) throw new Error(`Published ${pkg.name}@${pkg.version} differs from this release`);
    console.log(`${pkg.name}@${pkg.version} is already published`);
    continue;
  }
  if (existing.status !== 0 && !/E404/.test(existing.stderr)) throw new Error(existing.stderr);
  execFileSync("npm", ["publish", packed.filename, "--ignore-scripts", "--registry", registry], { cwd, stdio: "inherit" });
}
