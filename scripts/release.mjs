import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { setTimeout as delay } from "node:timers/promises";

function run(command, args, capture = false) {
  return execFileSync(command, args, {
    encoding: "utf8",
    stdio: capture ? ["ignore", "pipe", "inherit"] : "inherit",
    shell: process.platform === "win32" && command === "corepack",
  })?.trim();
}
const tag = process.env.RELEASE_VERSION;
if (!/^v\d+\.\d+\.\d+$/.test(tag ?? "")) throw new Error("Use VERSION=vX.Y.Z");
const version = tag.slice(1);
if (
  run("git", ["branch", "--show-current"], true) !== "main" ||
  run("git", ["status", "--porcelain"], true)
) {
  throw new Error("Release requires a clean main branch");
}
run("git", ["fetch", "origin", "main", "--tags"]);
if (
  run("git", ["rev-parse", "HEAD"], true) !==
  run("git", ["rev-parse", "origin/main"], true)
)
  throw new Error("Synchronize with origin/main first");
if (run("git", ["tag", "--list", tag], true))
  throw new Error(
    "Tag already exists. Rerun its release workflow if necessary.",
  );
const paths = [
  "src/eduriam-ui-core/package.json",
  "src/eduriam-ui-x/package.json",
];
const packages = paths.map((path) => JSON.parse(readFileSync(path, "utf8")));
const compare = (a, b) => {
  const left = a.split(".").map(Number);
  const right = b.split(".").map(Number);
  return left[0] - right[0] || left[1] - right[1] || left[2] - right[2];
};
if (packages.some((pkg) => compare(version, pkg.version) < 0))
  throw new Error(
    "Release version must be at least both current package versions",
  );
if (packages.some((pkg) => pkg.version !== version)) {
  for (const pkg of packages) pkg.version = version;
  packages[1].dependencies["@eduriam/ui-core"] = `^${version}`;
  for (let i = 0; i < paths.length; i++)
    writeFileSync(paths[i], `${JSON.stringify(packages[i], null, 2)}\n`);
  run("corepack", ["yarn", "install", "--mode=update-lockfile"]);
  run("git", ["add", ...paths, "yarn.lock"]);
  process.env.HUSKY = "0";
  run("git", ["commit", "-m", `chore: release ${tag}`]);
  run("git", ["push", "origin", "main"]);
}
const sha = run("git", ["rev-parse", "HEAD"], true);
let id;
for (let i = 0; i < 60 && !id; i++) {
  const runs = JSON.parse(
    run(
      "gh",
      [
        "run",
        "list",
        "--workflow",
        "ci.yml",
        "--branch",
        "main",
        "--commit",
        sha,
        "--json",
        "databaseId",
        "--limit",
        "1",
      ],
      true,
    ),
  );
  id = runs[0]?.databaseId;
  if (!id) await delay(5000);
}
if (!id)
  throw new Error("UI CI has not started yet. Try again after it completes.");
run("gh", ["run", "watch", String(id), "--exit-status"]);
run("git", ["tag", "-a", tag, "-m", `Eduriam UI ${tag}`]);
run("git", ["push", "origin", tag]);
run("gh", [
  "release",
  "create",
  tag,
  "--verify-tag",
  "--title",
  tag,
  "--generate-notes",
]);

let publishId;
for (let i = 0; i < 60 && !publishId; i++) {
  const runs = JSON.parse(
    run(
      "gh",
      [
        "run",
        "list",
        "--workflow",
        "publish-packages.yml",
        "--commit",
        sha,
        "--event",
        "release",
        "--json",
        "databaseId",
        "--limit",
        "1",
      ],
      true,
    ),
  );
  publishId = runs[0]?.databaseId;
  if (!publishId) await delay(5000);
}
if (!publishId)
  throw new Error(
    "Release created; check its publishing workflow on GitHub Actions.",
  );
run("gh", ["run", "watch", String(publishId), "--exit-status"]);
