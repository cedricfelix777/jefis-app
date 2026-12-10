import fs from "fs";
import { execSync } from "child_process";
const out = execSync('find src/app -type d -name "[*]"', { encoding: "utf8" }).trim().split("\n").filter(Boolean);
console.log("Found dynamic routes:");
out.forEach(r => console.log(" -", r));
const base = JSON.parse(fs.readFileSync("wrangler.base.json", "utf8"));
fs.writeFileSync("wrangler.json", JSON.stringify(base, null, 2));
console.log("Wrote wrangler.json");
