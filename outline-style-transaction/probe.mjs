import fs from 'node:fs'
const file = process.argv[2]
const css = fs.readFileSync(file, 'utf8')
const result = {
  file,
  opticalRim: /#op-prism-outline::before[\s\S]*?pointer-events:\s*none/i.test(css),
  opticalSheen: /#op-prism-outline::after[\s\S]*?pointer-events:\s*none/i.test(css),
  backdropBlur: /backdrop-filter:\s*blur\(24px\)\s+saturate\(150%\)/i.test(css),
  layeredContent: /#op-prism-outline\s*>\s*\.op-outline-head,[\s\S]*?z-index:\s*1/i.test(css),
  accentIndex: /#op-prism-outline \.op-outline-index[\s\S]*?background:\s*linear-gradient/i.test(css)
}
console.log(JSON.stringify(result))