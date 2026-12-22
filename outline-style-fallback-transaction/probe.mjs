import fs from 'node:fs'
const file = process.argv[2]
const css = fs.readFileSync(file, 'utf8')
console.log(JSON.stringify({
  visibleBorder: /#op-prism-outline\s*\{[\s\S]*?border:\s*1px solid rgba\(153, 174, 224, \.46\)/i.test(css),
  rimFallback: /#op-prism-outline::before[\s\S]*?rgba\(177, 209, 255, \.72\)/i.test(css),
  sheenFallback: /#op-prism-outline::after[\s\S]*?rgba\(102, 157, 246, \.12\)/i.test(css),
  searchFallback: /#op-prism-outline\s*>\s*\.op-outline-search[\s\S]*?background:\s*rgba\(10, 14, 24, \.66\)/i.test(css),
  dynamicTheme: /color-mix\(in srgb, var\(--op-accent/.test(css)
}))