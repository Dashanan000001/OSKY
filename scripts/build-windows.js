const { spawnSync } = require("node:child_process");
const { dirname, join } = require("node:path");
const { existsSync } = require("node:fs");
const { getMakeNsisPath } = require("app-builder-lib/out/toolsets/windows");
const { build } = require("../package.json");

async function run() {
  const args = process.argv.slice(2);
  if (
    process.platform === "win32" &&
    args.includes("nsis") &&
    !process.env.ELECTRON_BUILDER_NSIS_DIR
  ) {
    // Resolve the checksum-verified bundle through the pinned builder. Its .cmd
    // wrapper reparses quoted -X directives. Select the native executable instead.
    const tool = await getMakeNsisPath(build.toolsets.nsis);
    const root = join(dirname(tool.path), "windows");
    if (!existsSync(join(root, "Bin", "makensis.exe")))
      throw Error("Native NSIS compiler missing from Windows bundle");
    process.env.ELECTRON_BUILDER_NSIS_DIR = root;
  }
  const child = spawnSync(
    process.execPath,
    [require.resolve("electron-builder/cli.js"), ...args],
    { stdio: "inherit" },
  );
  if (child.error) throw child.error;
  process.exitCode = child.status ?? 1;
}
run().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
