#!/usr/bin/env node
/**
 * Wiki 层自检：`npm run lint:wiki` / `make lint-wiki`。
 *
 * 查四件事，任一不过即以非零退出：
 *   1. 锚点存活：`文件#符号` 里的文件存在，且文件里能找到该符号字面量；
 *   2. 索引双向一致：除 index.md 外每页都在 index.md 里挂一行，且每行链接都指向真实存在的页；
 *   3. 大小写唯一：仓库根不允许存在小写 `wiki/`（大小写不敏感文件系统会与 `Wiki/` 撞车）；
 *   4. 每页有 `# ` 一级标题。
 *
 * 只认 `文件#符号`，不认行号：行号必然随代码漂移，符号名不会。
 */
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { dirname, join, relative, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const WIKI = join(ROOT, 'Wiki')
const INDEX = join(WIKI, 'index.md')

/** 反引号包裹的 path#symbol 才算锚点，避免正文里的巧合被当成锚点。 */
const ANCHOR_RE = /`([A-Za-z0-9_][A-Za-z0-9_./-]*#[^`\s]+)`/g
/** index.md 里的相对链接 [text](path.md)。 */
const LINK_RE = /\[[^\]]*\]\(([^)]+\.md)\)/g

const results = []
const fail = (message) => results.push({ ok: false, message })
const pass = (message) => results.push({ ok: true, message })

function collectMarkdown(dir, acc = []) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name)
    if (entry.isDirectory()) collectMarkdown(full, acc)
    else if (entry.isFile() && entry.name.endsWith('.md')) acc.push(full)
  }
  return acc
}

if (!existsSync(WIKI) || !statSync(WIKI).isDirectory()) {
  console.error('Wiki/ 不存在')
  process.exit(1)
}

  // 大小写敏感的文件系统上 'wiki' 与 'Wiki' 是两个目录；大小写不敏感的盘上它们会互相覆盖。
// 这里比对真实目录名，不能靠 existsSync('wiki')——在大小写不敏感的盘上那永远为真。
const wikiTwins = readdirSync(ROOT).filter((name) => name.toLowerCase() === 'wiki' && name !== 'Wiki')
if (wikiTwins.length > 0) {
  fail('仓库根存在第二个 wiki 目录：' + wikiTwins.join(', ') + '（与 Wiki/ 撞车，大小写不敏感的文件系统会互相覆盖）')
} else {
  pass('大小写唯一：只有 Wiki/，没有其它大小写变体')
}

const toRepoPath = (file) => relative(ROOT, file).split('\\').join('/')
const pages = collectMarkdown(WIKI).map(toRepoPath).sort()

const anchors = []
for (const page of pages) {
  const text = readFileSync(join(ROOT, page), 'utf8')
  const firstLine = text.split('\n', 1)[0] ?? ''
  if (firstLine.startsWith('# ')) pass('标题 ' + page)
  else fail('缺少一级标题：' + page + '（首行须以 #  开头）')
  for (const match of text.matchAll(ANCHOR_RE)) {
    const body = match[1]
    const hash = body.lastIndexOf('#')
    anchors.push({ page, raw: match[0], target: body.slice(0, hash), symbol: body.slice(hash + 1) })
  }
}

const seen = new Set()
for (const item of anchors) {
  const key = item.target + '#' + item.symbol
  if (seen.has(key)) continue
  seen.add(key)
  const full = join(ROOT, item.target)
  if (!existsSync(full)) {
    fail('锚点失效：' + item.page + ' 引用 ' + item.raw + '，但 ' + item.target + ' 不存在')
    continue
  }
  let text = ''
  try {
    text = readFileSync(full, 'utf8')
  } catch (error) {
    fail('锚点错误：' + item.page + ' 引用 ' + item.raw + '，读取失败：' + String(error))
    continue
  }
  if (text.includes(item.symbol)) pass('锚点 ' + item.raw)
  else fail('锚点失效：' + item.page + ' 引用 ' + item.raw + '，但 ' + item.target + ' 里找不到该符号')
}

if (!existsSync(INDEX)) {
  fail('index.md 不存在：Wiki/ 必须有内容目录')
} else {
  const indexText = readFileSync(INDEX, 'utf8')
  const listed = new Set()
  for (const match of indexText.matchAll(LINK_RE)) {
    const target = match[1]
    if (target.startsWith('http')) continue
    const absolute = resolve(WIKI, target)
    listed.add(toRepoPath(absolute))
    if (existsSync(absolute)) pass('index 链接 ' + toRepoPath(absolute))
    else fail('index 链接失效：' + target + ' 指向的页不存在')
  }
  for (const page of pages) {
    if (page === 'Wiki/index.md') continue
    if (listed.has(page)) continue
    fail('孤儿页：' + page + ' 没有挂进 Wiki/index.md')
  }
}

for (const item of results) console.log((item.ok ? 'PASS ' : 'FAIL ') + item.message)
const failed = results.filter((item) => !item.ok)
console.log('')
console.log('# 结果：' + (results.length - failed.length) + '/' + results.length + ' 通过，锚点 ' + seen.size + ' 个')
if (failed.length > 0) {
  console.error('lint:wiki 失败：' + failed.length + ' 项')
  process.exit(1)
}
console.log('lint:wiki 通过')
