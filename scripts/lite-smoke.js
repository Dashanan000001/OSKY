// Real sandboxed Electron windows, isolated profile, no credentials or desktop input.
const { app, BrowserWindow } = require("electron");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const wait = require("node:timers/promises").setTimeout;
const dir = fs.mkdtempSync(path.join(require("node:os").tmpdir(), "lite-"));
app.setPath("userData", dir);
process.env.XDG_CONFIG_HOME = dir;
delete process.env.WAYLAND_DISPLAY;
delete process.env.HYPRLAND_INSTANCE_SIGNATURE;
app.getPreferredSystemLanguages = () => ["en-US"];
fs.writeFileSync(
  path.join(dir, "preferences.json"),
  JSON.stringify({
    provider: "ollama",
    autoListen: true,
    localVoice: true,
    reviewMode: "never",
  }),
);
require("../app/main");
async function find(name) {
  for (let i = 0; i < 200; i++) {
    const w = BrowserWindow.getAllWindows().find((w) =>
      w.webContents.getURL().endsWith("/" + name + ".html"),
    );
    if (
      w &&
      !w.webContents.isLoading() &&
      (await w.webContents.executeJavaScript(
        "!!globalThis.sky && typeof prefs !=='undefined' && !!prefs",
      ))
    )
      return (code) => w.webContents.executeJavaScript(code, true);
    await wait(30);
  }
  throw Error("Missing " + name);
}
app
  .whenReady()
  .then(async () => {
    const setup = await find("setup");
    const bar = await find("bar");
    assert(
      await setup(
        "prefs.lite && !prefs.configured && !prefs.autoListen && prefs.hears==='ai' && prefs.reviewMode==='all' && prefs.provider==='chatgpt' && typeof require==='undefined'",
      ),
    );
    assert.equal(await setup('$("next").click(); step'), "ai");
    assert.equal(await setup('view.querySelectorAll(".way").length'), 1);
    for (const code of [
      '"onDevice","download"',
      '"connect",{connection:"ollama",model:"test"}',
      '"set","localVoice",true',
      '"set","autoListen",true',
      '"set","reviewMode","never"',
    ]) {
      assert(
        await setup(
          "sky.invoke(" + code + ").then(()=>false,e=>/Lite/.test(e.message))",
        ),
      );
    }
    for (const page of ["voice", "ask", "switch", "updates"])
      assert(
        await bar(
          'openSettings("' +
            page +
            '"); !document.body.innerText.includes("1.9 GB")',
        ),
      );
    await bar('closeSheet();sky.send("command","diagnostics")');
    await wait(300);
    assert(
      await bar(
        '!voice&&!stream&&!display&&!busy&&document.body.innerText.includes("Electron")',
      ),
    );
    console.log(
      "Lite setup, policy, settings, diagnostics and idle media passed.",
    );
    app.exit(0);
  })
  .catch((error) => {
    console.error(error);
    app.exit(1);
  });
