const test = require("node:test");
const assert = require("node:assert/strict");
const { local, validate } = require("../app/commands");
const { Hotkey } = require("../app/hotkey");
const { perform, Monitor } = require("../app/lite");
const { Subscription } = require("../app/codex");
const { Speech } = require("../app/speech");
function desktop() {
  const controller = new AbortController();
  const events = [];
  const driver = {
    active: () => 9,
    passing: () => false,
    typing: () => false,
    pressing: () => false,
    windowCommand: (...args) => events.push(args),
    windowResult: () => true,
    press: (k) => events.push(k),
    key: (...k) => events.push(k),
  };
  return {
    events,
    controller,
    driver,
    expected: 9,
    front: () => ({ id: "notepad.exe" }),
    approve: async () => true,
    delay: async () => {},
    signal: controller.signal,
  };
}
test("Windows fast routes stay exact and are unavailable as model actions", () => {
  for (const s of [
    "open chrome",
    "open notepad",
    "open calculator",
    "open tradingview",
    "open downloads",
    "open a new tab",
    "close tab",
    "close current window",
    "close notepad",
    "minimize window",
    "maximize window",
    "switch apps",
    "scroll up",
    "scroll down",
    "volume up",
    "volume down",
    "type sample",
    "press ctrl+s",
  ])
    assert.ok(local(s, "en", "win32"), s);
  for (const s of [
    "don't close notepad",
    "close tab and pay",
    "open tradingview.com/other",
  ])
    assert.equal(local(s, "en", "win32"), undefined);
  assert.throws(() => validate([local("close notepad", "en", "win32")]));
});
test("Close checks the exact window again after approval and never forces a save prompt", async () => {
  const d = desktop();
  d.driver.windowResult = () => false;
  assert.match(await perform("notepad", d), /save prompt/);
  assert.deepEqual(d.events, [[9, "close"]]);
  d.driver.windowResult = () => true;
  assert.equal(await perform("notepad", d), "Window closed.");
});
test("Wrong app, takeover, refusal and stop cannot send input", async () => {
  for (const reason of ["wrong", "switch", "cancel", "refuse", "typing"]) {
    const d = desktop();
    if (reason === "wrong") d.front = () => ({ id: "chrome.exe" });
    d.approve = async () => {
      if (reason === "switch") d.driver.active = () => 8;
      if (reason === "cancel") d.controller.abort();
      if (reason === "typing") d.driver.typing = () => true;
      return reason !== "refuse";
    };
    await assert.rejects(perform("notepad", d));
    assert.deepEqual(d.events, []);
  }
});
test("Tab targets only browsers and volume key is released", async () => {
  const d = desktop();
  await assert.rejects(perform("tab", d));
  d.front = () => ({ id: "chrome.exe" });
  await perform("tab", d);
  await perform("up", d);
  assert.deepEqual(d.events, ["primary+w", [175, true], [175, false]]);
});
test("Conflicting Ctrl Space falls back once and reports a conflict", async () => {
  const attempts = [];
  const h = new Hotkey(
    {
      register: (key) => {
        attempts.push(key);
        return key.endsWith("+O");
      },
      isRegistered: () => true,
    },
    () => {},
    { platform: "win32" },
  );
  await h.start();
  assert.equal(await h.start(), "Control+Alt+O");
  assert.equal(h.lost, true);
  assert.deepEqual(attempts, ["Control+Space", "Control+Alt+O"]);
});
test("Only a speech onset followed by silence submits a clip", () => {
  const clips = [];
  const speech = new Speech(
    () => {},
    (url) => clips.push(url),
  );
  for (let i = 0; i < 100; i++) speech.push(Buffer.alloc(960));
  assert.equal(clips.length, 0);
  for (let i = 0; i < 12; i++) speech.push(Buffer.alloc(960, 5));
  for (let i = 0; i < 100; i++) speech.push(Buffer.alloc(960));
  assert.equal(clips.length, 1);
  assert.match(clips[0], /^data:audio\/wav/);
});
test("Text fallback when Codex has no audio", async () => {
  await assert.rejects(
    Subscription.prototype.voiceReady.call({ lite: true, hasAudio: false }),
    /Type instead/,
  );
});
test("Timeout cancels once, subsequent completion disarms it and logs omit payloads", async (t) => {
  t.mock.timers.enable({ apis: ["setTimeout"] });
  let count = 0;
  const m = new Monitor(() => {
    count++;
    m.end("timed out SECRET");
  });
  m.start("cloud", 15);
  t.mock.timers.tick(15000);
  m.start("desktop", 15);
  m.end();
  t.mock.timers.tick(20000);
  assert.equal(count, 1);
  const report = m.report(
    [{ memory: { workingSetSize: 2048 }, cpu: { percentCPUUsage: 1 } }],
    false,
    true,
  );
  assert.match(report, /timeout/);
  assert.doesNotMatch(report, /SECRET/);
});
