const fs = require("fs");
const path = require("path");

const pagesDir = path.join(__dirname, "../frontend/src/pages");

function extractFunctionBlock(content, startIdx) {
  // startIdx points to the 'async function' start
  let i = startIdx;
  // find opening brace
  const openBrace = content.indexOf("{", i);
  if (openBrace === -1) return null;
  let depth = 0;
  let j = openBrace;
  for (; j < content.length; j++) {
    if (content[j] === "{") depth++;
    else if (content[j] === "}") {
      depth--;
      if (depth === 0) {
        // include following semicolon and whitespace
        let end = j + 1;
        while (end < content.length && /[\s;]/.test(content[end])) end++;
        return { block: content.slice(startIdx, end), endIdx: end };
      }
    }
  }
  return null;
}

function processFile(fp) {
  let content = fs.readFileSync(fp, "utf8");
  const useEffectIdx = content.indexOf("useEffect(() =>");
  if (useEffectIdx === -1) return false;
  // find all async function fetch... after useEffect
  const regex = /async function (fetch[A-Za-z0-9_]*)\s*\(/g;
  let match;
  const toMove = [];
  while ((match = regex.exec(content)) !== null) {
    const funcName = match[1];
    const funcStart = match.index;
    if (funcStart > useEffectIdx) {
      const blockInfo = extractFunctionBlock(content, funcStart);
      if (blockInfo) {
        toMove.push({
          name: funcName,
          start: funcStart,
          end: blockInfo.endIdx,
          block: blockInfo.block,
        });
      }
    }
  }
  if (toMove.length === 0) return false;
  // Remove blocks from bottom to top to preserve indices
  toMove.sort((a, b) => b.start - a.start);
  for (const t of toMove) {
    content = content.slice(0, t.start) + content.slice(t.end);
  }
  // insert blocks before useEffectIdx
  const insertPos = content.indexOf("useEffect(() =>");
  const blocksText = toMove
    .map((t) => t.block)
    .reverse()
    .join("\n\n");
  content =
    content.slice(0, insertPos) +
    blocksText +
    "\n\n" +
    content.slice(insertPos);
  fs.writeFileSync(fp, content, "utf8");
  console.log("Moved", toMove.map((t) => t.name).join(", "), "in", fp);
  return true;
}

function walk(dir) {
  const files = fs.readdirSync(dir);
  files.forEach((f) => {
    const fp = path.join(dir, f);
    const stat = fs.statSync(fp);
    if (stat.isDirectory()) walk(fp);
    else if (fp.endsWith(".jsx") || fp.endsWith(".js")) {
      try {
        processFile(fp);
      } catch (e) {
        console.error("Error processing", fp, e);
      }
    }
  });
}

walk(pagesDir);
console.log("Done");
