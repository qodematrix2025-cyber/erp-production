const fs = require("fs");
const path = require("path");

const pagesDir = path.join(__dirname, "../frontend/src/pages");

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach((f) => {
    const fp = path.join(dir, f);
    const stat = fs.statSync(fp);
    if (stat.isDirectory()) walk(fp);
    else if (fp.endsWith(".jsx") || fp.endsWith(".js")) {
      let content = fs.readFileSync(fp, "utf8");
      const orig = content;
      // Replace patterns like: const fetchSomething = async () => {
      content = content.replace(
        /const\s+(fetch[A-Za-z0-9_]*)\s*=\s*async\s*\(\)\s*=>\s*\{/g,
        "async function $1() {",
      );
      // Also handle const fetchX = async (param) => {
      content = content.replace(
        /const\s+(fetch[A-Za-z0-9_]*)\s*=\s*async\s*\(([^)]*)\)\s*=>\s*\{/g,
        "async function $1($2) {",
      );

      if (content !== orig) {
        fs.writeFileSync(fp, content, "utf8");
        console.log("Updated", fp);
      }
    }
  });
}

walk(pagesDir);
console.log("Done");
