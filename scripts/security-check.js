const { execFileSync } = require("node:child_process");
const fs = require("node:fs");
const files = execFileSync("git", ["ls-files", "-z"])
  .toString()
  .split("\0")
  .filter(Boolean);
const secrets =
  /-----BEGIN (?:RSA |OPENSSH |EC )?PRIVATE KEY-----|gh[pousr]_[a-zA-Z0-9]{36,}|github_pat_[A-Za-z0-9_]{70,}|AKIA[A-Z0-9]{16}|sk-(?:proj-)?[a-zA-Z0-9_-]{48,}/;
const unsafe =
  /nodeIntegration\s*:\s*true|(?:sandbox|contextIsolation|rejectUnauthorized)\s*:\s*false|shell\s*:\s*true|\beval\s*\(/;
for (const file of files) {
  const data = fs.readFileSync(file);
  if (data.includes(0)) continue;
  const s = data.toString();
  if (secrets.test(s) || (/^app\/.*\.js$/.test(file) && unsafe.test(s)))
    throw Error("Review flagged source in " + file);
}
console.log(
  "Checked tracked text and desktop security settings across",
  files.length,
  "paths",
);
