const { local } = require(
  require("node:path").resolve(process.argv[2] || "app", "commands"),
);
const inputs = [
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
];
const route = (s) => local(s, "en", "win32");
const misses = inputs.filter((s) => !route(s));
for (let i = 0; i < 100; i++) inputs.forEach(route);
const start = performance.now(),
  cpu = process.cpuUsage();
for (let i = 0; i < 1000; i++) inputs.forEach(route);
console.log({
  misses,
  ms: performance.now() - start,
  cpu: process.cpuUsage(cpu),
});
