export type CodeToken = { type: string; text: string }

const KEYWORDS = new Set([
  'import', 'from', 'export', 'default', 'const', 'let', 'var', 'function', 'return',
  'if', 'else', 'for', 'while', 'class', 'extends', 'new', 'typeof', 'await', 'async',
  'true', 'false', 'null', 'undefined', 'type', 'interface', 'as', 'of', 'in'
])

function push(tokens: CodeToken[], type: string, text: string) {
  if (!text) return
  const last = tokens[tokens.length - 1]
  if (last && last.type === type && type !== 'punct') last.text += text
  else tokens.push({ type, text })
}

function tokenizeShell(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const re = /(\s+)|(#.*$)|("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\S+)/gm
  let match: RegExpExecArray | null
  let first = true
  while ((match = re.exec(code))) {
    if (match[1]) push(tokens, 'plain', match[1])
    else if (match[2]) push(tokens, 'comment', match[2])
    else if (match[3]) push(tokens, 'string', match[3])
    else if (match[4]) {
      push(tokens, first ? 'command' : /^-/.test(match[4]) ? 'flag' : 'plain', match[4])
      first = false
    }
  }
  return tokens
}

function tokenizeJs(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const re =
    /(\s+)|(\/\/[^\n]*|\/\*[\s\S]*?\*\/)|(`(?:\\.|[^`\\])*`|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|(\b\d+(?:\.\d+)?\b)|([A-Za-z_$][\w$]*)|([{}()[\].,;:=<>/*+\-!?|&%^~]+)|(.)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(code))) {
    if (match[1]) push(tokens, 'plain', match[1])
    else if (match[2]) push(tokens, 'comment', match[2])
    else if (match[3]) push(tokens, 'string', match[3])
    else if (match[4]) push(tokens, 'number', match[4])
    else if (match[5]) push(tokens, KEYWORDS.has(match[5]) ? 'keyword' : 'ident', match[5])
    else if (match[6]) push(tokens, 'punct', match[6])
    else if (match[7]) push(tokens, 'plain', match[7])
  }
  return tokens
}

function tokenizeSvelte(code: string): CodeToken[] {
  const tokens: CodeToken[] = []
  let i = 0
  while (i < code.length) {
    if (code.startsWith('<!--', i)) {
      const end = code.indexOf('-->', i + 4)
      const close = end < 0 ? code.length : end + 3
      push(tokens, 'comment', code.slice(i, close))
      i = close
      continue
    }
    if (code.startsWith('<script', i) || code.startsWith('</script', i) ||
        code.startsWith('<style', i) || code.startsWith('</style', i)) {
      const gt = code.indexOf('>', i)
      const close = gt < 0 ? code.length : gt + 1
      const tag = code.slice(i, close)
      const isClose = tag.startsWith('</')
      push(tokens, 'punct', isClose ? '</' : '<')
      const name = tag.slice(isClose ? 2 : 1).replace(/>$/, '').trim().split(/\s/)[0]
      push(tokens, 'tag', name)
      const rest = tag.slice((isClose ? 2 : 1) + name.length, tag.endsWith('>') ? -1 : undefined)
      if (rest.trim()) for (const piece of tokenizeAttrs(rest)) tokens.push(piece)
      if (tag.endsWith('>')) push(tokens, 'punct', '>')
      i = close
      if (!isClose && name === 'script') {
        const end = code.indexOf('</script', i)
        const body = end < 0 ? code.slice(i) : code.slice(i, end)
        for (const piece of tokenizeJs(body)) tokens.push(piece)
        i = end < 0 ? code.length : end
      }
      continue
    }
    if (code[i] === '<') {
      const gt = code.indexOf('>', i)
      const close = gt < 0 ? code.length : gt + 1
      const tag = code.slice(i, close)
      const isClose = tag.startsWith('</')
      const self = /\/\s*>$/.test(tag)
      push(tokens, 'punct', isClose ? '</' : '<')
      const nameMatch = tag.slice(isClose ? 2 : 1).match(/^\/?\s*([A-Za-z][\w:-]*)/)
      const name = nameMatch?.[1] ?? ''
      if (name) push(tokens, /^[A-Z]/.test(name) ? 'component' : 'tag', name)
      const nameEnd = (isClose ? 2 : 1) + (nameMatch?.[0].length ?? 0)
      const inner = tag.slice(nameEnd, self ? tag.lastIndexOf('/') : tag.endsWith('>') ? -1 : undefined)
      for (const piece of tokenizeAttrs(inner)) tokens.push(piece)
      if (self) push(tokens, 'punct', '/>')
      else if (tag.endsWith('>')) push(tokens, 'punct', '>')
      i = close
      continue
    }
    if (code.startsWith('{', i)) {
      let depth = 0, j = i
      while (j < code.length) {
        if (code[j] === '{') depth++
        else if (code[j] === '}') {
          depth--
          if (depth === 0) { j++; break }
        } else if (code[j] === '"' || code[j] === "'" || code[j] === '`') {
          const q = code[j++]
          while (j < code.length && code[j] !== q) { if (code[j] === '\\') j++; j++ }
        }
        j++
      }
      push(tokens, 'punct', '{')
      for (const piece of tokenizeJs(code.slice(i + 1, j - 1))) tokens.push(piece)
      push(tokens, 'punct', '}')
      i = j
      continue
    }
    const next = code.slice(i).search(/[<{]/)
    const end = next < 0 ? code.length : i + next
    push(tokens, 'plain', code.slice(i, end))
    i = end
  }
  return tokens
}

function tokenizeAttrs(source: string): CodeToken[] {
  const tokens: CodeToken[] = []
  const re = /(\s+)|([A-Za-z_:][\w:.-]*)(?:(=)(\{(?:[^{}]|\{[^{}]*\})*\}|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'))?|(\S+)/g
  let match: RegExpExecArray | null
  while ((match = re.exec(source))) {
    if (match[1]) push(tokens, 'plain', match[1])
    else if (match[2]) {
      push(tokens, 'attr', match[2])
      if (match[3]) {
        push(tokens, 'punct', match[3])
        const value = match[4]
        if (value.startsWith('{')) {
          push(tokens, 'punct', '{')
          for (const piece of tokenizeJs(value.slice(1, -1))) tokens.push(piece)
          push(tokens, 'punct', '}')
        } else push(tokens, 'string', value)
      }
    } else if (match[5]) push(tokens, 'punct', match[5])
  }
  return tokens
}

/** Lightweight demo-only highlighter mapped to TOTEMui theme faces. */
export function highlight(code: string, lang = ''): CodeToken[] {
  const kind = lang.toLowerCase()
  if (kind === 'sh' || kind === 'bash' || kind === 'shell' || kind === 'zsh') return tokenizeShell(code)
  if (kind === 'svelte' || kind === 'html') return tokenizeSvelte(code)
  if (kind === 'js' || kind === 'ts' || kind === 'javascript' || kind === 'typescript' || kind === 'mjs') {
    return tokenizeJs(code)
  }
  return tokenizeJs(code)
}
