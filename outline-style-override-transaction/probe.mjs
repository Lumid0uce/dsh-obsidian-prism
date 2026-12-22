import fs from 'node:fs'
const file = process.argv[2]
const css = fs.readFileSync(file, 'utf8')
console.log(JSON.stringify({
  importantSurface: /#op-prism-outline\s*\{[\s\S]*?border:\s*1px solid rgba\(153, 174, 224, \.46\) !important[\s\S]*?background:[\s\S]*?rgba\(25, 29, 42, \.96\)[\s\S]*?!important/i.test(css),
  importantRim: /#op-prism-outline::before[\s\S]*?background:[\s\S]*?rgba\(177, 209, 255, \.72\)[^;]*!important/i.test(css),
  importantSheen: /#op-prism-outline::after[\s\S]*?background:[\s\S]*?rgba\(255,255,255,\.12\)[^;]*!important/i.test(css),
  importantRows: /#op-prism-outline \.op-outline-index[\s\S]*?background:[\s\S]*?!important/i.test(css)
}))