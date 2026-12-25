// হালকা বিল্ড: সোর্সের হ্যাশ মিললে ZIP-এ থাকা তৈরি বিল্ড ব্যবহার হয় (Render ফ্রি 512MB-তে
// বিল্ড আটকায় না); সোর্স বদলালে হ্যাশ মিলবে না, তখন কম মেমোরির সেটিংয়ে আসল বিল্ড হবে।
// তৈরি বিল্ড prebuilt-next/ ফোল্ডারে থাকে, .next-এ নয়: রিপোর পুরনো .gitignore .next বাদ
// দিলে git add -A তৈরি বিল্ড কমিট করত না, ফলে Render-এ পৌঁছাতই না।
const fs = require("fs");
const path = require("path");
const crypto = require("crypto");
const { spawnSync } = require("child_process");

const root = path.join(__dirname, "..");
function hashSources() {
  const h = crypto.createHash("sha256");
  const files = [];
  const walk = (dir) => {
    for (const e of fs.readdirSync(dir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const p = path.join(dir, e.name);
      if (e.isDirectory()) walk(p); else files.push(p);
    }
  };
  walk(path.join(root, "src"));
  walk(path.join(root, "public"));
  files.push(path.join(root, "next.config.js"), path.join(root, "package.json"));
  for (const f of files.sort()) { h.update(path.relative(root, f)); h.update(fs.readFileSync(f)); }
  return h.digest("hex");
}

const hashFile = path.join(root, ".next", ".source-hash");
if (process.env.FORCE_BUILD !== "1") {
  // আগে prebuilt-next/ দেখো, তারপর সরাসরি .next (দুটোর যেকোনো একটা থাকলেই চলবে)
  for (const dir of ["prebuilt-next", ".next"]) {
    const pre = path.join(root, dir);
    const preHash = path.join(pre, ".source-hash");
    if (fs.existsSync(path.join(pre, "BUILD_ID")) && fs.existsSync(preHash)
        && fs.readFileSync(preHash, "utf8").trim() === hashSources()) {
      if (dir !== ".next") {
        fs.rmSync(path.join(root, ".next"), { recursive: true, force: true });
        fs.cpSync(pre, path.join(root, ".next"), { recursive: true });
      }
      console.log(`তৈরি বিল্ড (${dir}) সোর্সের সঙ্গে মিলেছে — বিল্ড বাদ, সরাসরি চালু হবে।`);
      process.exit(0);
    }
  }
  console.log("তৈরি বিল্ড মেলেনি বা নেই — নতুন করে বিল্ড হচ্ছে।");
}

const env = { ...process.env };
delete env.DATABASE_URL; // বিল্ডে ডাটাবেস ছোঁয়া যাবে না
env.NEXT_TELEMETRY_DISABLED = "1";
env.UV_THREADPOOL_SIZE = "1";
env.MALLOC_ARENA_MAX = "2";
env.NODE_OPTIONS = "--max-old-space-size=256 --max-semi-space-size=8";
const nextBin = require.resolve("next/dist/bin/next");
const r = spawnSync(process.execPath, [nextBin, "build", "--no-lint"], { stdio: "inherit", env, cwd: root });
if (r.status === 0) {
  try { fs.writeFileSync(hashFile, hashSources()); } catch {}
}
process.exit(r.status === null ? 1 : r.status);
