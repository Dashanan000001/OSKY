// Only literal, user-entered commands can request these operations.
const actions = new Map([
  ["open tradingview", "tradingview"],
  ["close tab", "tab"],
  ["close current tab", "tab"],
  ["close notepad", "notepad"],
  ["close current window", "close"],
  ["close window", "close"],
  ["minimize window", "minimize"],
  ["maximize window", "maximize"],
  ["minimize current window", "minimize"],
  ["maximize current window", "maximize"],
  ["volume up", "up"],
  ["volume down", "down"],
  ["mute volume", "mute"],
  ["increase volume", "up"],
  ["decrease volume", "down"],
  ["switch between applications", "switch"],
]);
function command(text) {
  const name = actions.get(text);
  if (name === "switch") return { action: "press", text: "alt+tab" };
  if (name) return { action: "lite", text: name };
}
async function perform(
  name,
  { driver, expected, front, approve, signal, delay, open },
) {
  signal.throwIfAborted();
  if (name === "tradingview") {
    await open("https://www.tradingview.com/");
    return "Check your browser for TradingView.";
  }
  const target = expected;
  const app = front();
  function check() {
    signal.throwIfAborted();
    if (
      !target ||
      !app ||
      driver.passing(target) ||
      front()?.id !== app.id ||
      driver.active() !== target ||
      driver.typing() ||
      driver.pressing()
    )
      throw Error("Focus the intended window and try again.");
  }
  check();
  if (name === "notepad" && !/^notepad\.exe$/i.test(app.id))
    throw Error("Bring Notepad to the front first.");
  if (
    name === "tab" &&
    !/^(chrome|msedge|firefox|brave|opera)\.exe$/i.test(app.id)
  )
    throw Error("Focus a browser tab first.");
  const closing = ["close", "notepad", "tab"].includes(name);
  if (closing) {
    const step = {
      action: "press",
      text: name === "tab" ? "primary+w" : "alt+f4",
    };
    if (!(await approve({ step, signal, app, hand: true })))
      throw Error("Action cancelled");
    await delay(100);
    check();
    if (name === "tab") {
      await driver.press(step.text, signal);
      return "Check whether the tab closed.";
    }
  }
  if (["up", "down", "mute"].includes(name)) {
    const code = { up: 175, down: 174, mute: 173 }[name];
    try {
      driver.key(code, true);
    } finally {
      driver.key(code, false);
    }
    return "Check the Windows volume indicator.";
  }
  const op = closing ? "close" : name;
  if (!driver.windowCommand(target, op))
    throw Error("Windows refused the window request.");
  for (let i = 0; i < 12; i++) {
    await delay(75);
    signal.throwIfAborted();
    if (driver.windowResult(target, op))
      return (
        "Window " +
        { close: "closed", maximize: "maximized", minimize: "minimized" }[op] +
        "."
      );
  }
  return closing
    ? "Window still open. Check for a save prompt."
    : "Could not verify the window state.";
}
class Monitor {
  constructor(onTimeout) {
    this.onTimeout = onTimeout;
    this.log = [];
  }
  start(kind, seconds) {
    clearTimeout(this.timer);
    this.kind = kind;
    this.startTime = performance.now();
    this.timer = setTimeout(
      () =>
        this.onTimeout("Task timed out. Check the result before trying again."),
      seconds * 1000,
    );
    this.timer.unref?.();
  }
  end(error) {
    clearTimeout(this.timer);
    if (!this.kind) return;
    const ms = Math.round(performance.now() - this.startTime);
    const category = error
      ? /timed out/i.test(error)
        ? "timeout"
        : /sign in|auth/i.test(error)
          ? "account"
          : /connect|network/i.test(error)
            ? "connection"
            : "interrupted"
      : "finished";
    const entry =
      new Date().toISOString() + " " + this.kind + " " + ms + " ms " + category;
    if (error) this.error = entry;
    if (this.kind === "cloud") this.cloud = ms;
    this.log = [entry, ...this.log.slice(0, 4)];
    this.kind = null;
  }
  report(metrics, voice, configured) {
    const sum = (fn) => metrics.reduce((a, m) => a + fn(m), 0);
    return [
      "ChatGPT · " + (configured ? "configured" : "setup required"),
      "Mic " + (voice ? "active" : "off") + " · " + (this.kind || "idle"),
      "Electron · " +
        sum((m) => m.cpu.percentCPUUsage).toFixed(1) +
        "% CPU · " +
        Math.round(sum((m) => m.memory.workingSetSize) / 1024) +
        " MB · " +
        (metrics.length - 1) +
        " children",
      "Last cloud turn " +
        (this.cloud === undefined ? "—" : this.cloud + " ms"),
      "Last error " + (this.error || "—"),
      ...this.log,
    ].join("\n");
  }
}
module.exports = { command, perform, Monitor };
