import fs from "node:fs"
import path from "node:path"
import ts from "typescript"

const root = path.resolve("src")
const excluded = new Set([".test.tsx"])

function files(directory) {
  return fs.readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const target = path.join(directory, entry.name)
    if (entry.isDirectory()) return target.includes(`${path.sep}features${path.sep}i18n`) ? [] : files(target)
    return entry.name.endsWith(".tsx") && ![...excluded].some((suffix) => entry.name.endsWith(suffix)) ? [target] : []
  })
}

for (const filename of files(root)) {
  let source = fs.readFileSync(filename, "utf8")
  const sourceFile = ts.createSourceFile(filename, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const replacements = []

  function visit(node) {
    if (ts.isJsxText(node)) {
      const text = node.getText(sourceFile).trim()
      if (/[A-Za-z]/.test(text)) replacements.push({ start: node.getStart(sourceFile), end: node.getEnd(), text: `<T>${text}</T>` })
    }
    ts.forEachChild(node, visit)
  }
  visit(sourceFile)
  if (!replacements.length) continue
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    source = source.slice(0, replacement.start) + replacement.text + source.slice(replacement.end)
  }
  if (!source.includes('from "@/features/i18n/translated-text"')) {
    source = `import { T } from "@/features/i18n/translated-text"\n${source}`
  }
  fs.writeFileSync(filename, source)
}
