import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { execSync } from "node:child_process";

const root = process.cwd();
const distDir = resolve(root, "dist");
const iosWebDir = resolve(root, "ios-web");
const iosSubDir = resolve(iosWebDir, "walkplay");

execSync("npm run build", { stdio: "inherit", cwd: root });

rmSync(iosWebDir, { recursive: true, force: true });
mkdirSync(iosSubDir, { recursive: true });

// Copy built assets under /walkplay/ to match Vite base and Vue Router history base.
cpSync(distDir, iosSubDir, { recursive: true });

// Serve root index.html for capacitor://localhost/ while rewriting URL to /walkplay/.
const distIndex = readFileSync(resolve(distDir, "index.html"), "utf8");
const historyFix = `<script>if(location.pathname==='/'||location.pathname==='/index.html'){history.replaceState(null,'','/walkplay/');}</script>`;
const patchedIndex = distIndex.replace("<head>", `<head>\n    ${historyFix}`);

writeFileSync(resolve(iosWebDir, "index.html"), patchedIndex, "utf8");
writeFileSync(resolve(iosSubDir, "index.html"), patchedIndex, "utf8");
console.log("Prepared ios-web/ for Capacitor iOS.");
