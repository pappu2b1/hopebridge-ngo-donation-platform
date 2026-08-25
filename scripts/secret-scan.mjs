import { readdir, readFile } from "node:fs/promises";
import { extname, join, relative } from "node:path";

const root = process.cwd();
const ignoredDirectories = new Set([".git", ".idea", ".render", ".vercel", ".vscode", "coverage", "dist", "logs", "node_modules"]);
const ignoredNames = new Set([".DS_Store", "Desktop.ini", "Thumbs.db"]);
const publishableEnvironmentFiles = new Set([".env.example"]);
const binaryExtensions = new Set([".gif", ".ico", ".jpeg", ".jpg", ".pdf", ".png", ".webp", ".woff", ".woff2"]);
const signatures = [
  ["private key", /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/g],
  ["AWS access key", /\b(?:AKIA|ASIA)[A-Z0-9]{16}\b/g],
  ["GitHub token", /\bgh[pousr]_[A-Za-z0-9_]{30,}\b/g],
  ["Stripe live key", /\bsk_live_[A-Za-z0-9]{16,}\b/g],
  ["Razorpay live key", /\brzp_live_[A-Za-z0-9]{8,}\b/g],
  ["MongoDB URI with credentials", /mongodb(?:\+srv)?:\/\/[^\s/:]+:[^\s@]+@/g],
  ["JWT token", /\beyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+\b/g],
];

async function collect(directory) {
  const files = [];
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.isDirectory() && ignoredDirectories.has(entry.name)) continue;
    const absolute = join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await collect(absolute));
    else if (!ignoredNames.has(entry.name) && !entry.name.endsWith(".log") && (!entry.name.startsWith(".env") || publishableEnvironmentFiles.has(entry.name))) files.push(absolute);
  }
  return files;
}

const files = await collect(root);
if (process.argv.includes("--list")) {
  for (const file of files.map(file => relative(root, file)).sort()) console.log(file);
}
const findings = [];
for (const file of files) {
  if (binaryExtensions.has(extname(file).toLowerCase())) continue;
  const content = await readFile(file, "utf8");
  for (const [label, pattern] of signatures) {
    pattern.lastIndex = 0;
    if (pattern.test(content)) findings.push(`${relative(root, file)}: ${label}`);
  }
}

console.log(`Prospective tracked files scanned: ${files.length}`);
if (findings.length) {
  console.error(findings.join("\n"));
  process.exitCode = 1;
} else {
  console.log("Secret scan passed: no known credential signatures found.");
}
