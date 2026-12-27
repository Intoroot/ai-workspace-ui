export type TokenKind = 'plain' | 'comment' | 'string' | 'keyword' | 'number' | 'function'

const words = (list: string) => new Set(list.split(' '))

const keywords: Record<string, Set<string>> = {
  js: words(
    'as async await break case catch class const continue default delete do else export extends false finally for from function if import in instanceof interface let new null of return switch this throw true try type typeof undefined var void while yield',
  ),
  python: words(
    'and as assert async await break class continue def del elif else except False finally for from if import in is lambda None not or pass raise return True try while with yield',
  ),
  sql: words(
    'add alter analyze and as asc between buffers by case concurrently count create date delete desc distinct drop else end exists explain from group having in index insert into is join left limit not null on or order round select set sum table then update values when where',
  ),
  shell: words('cd echo export if then else fi for do done npm npx git'),
}

const aliases: Record<string, string> = {
  ts: 'js', tsx: 'js', jsx: 'js', javascript: 'js', typescript: 'js', json: 'js',
  py: 'python', bash: 'shell', sh: 'shell',
}

/**
 * A small highlighter for the languages people paste most. For full grammar
 * support, swap this for a library such as Shiki.
 */
export function highlight(code: string, language: string): { kind: TokenKind; text: string }[] {
  // Object.hasOwn: the language comes from the reply and could be "__proto__".
  const lang = Object.hasOwn(aliases, language) ? aliases[language] : language
  const known = Object.hasOwn(keywords, lang) ? keywords[lang] : undefined
  if (!known) return [{ kind: 'plain', text: code }]

  const comment = lang === 'js' ? '\\/\\/[^\\n]*|\\/\\*[\\s\\S]*?\\*\\/' : lang === 'sql' ? '--[^\\n]*' : '#[^\\n]*'
  const pattern = new RegExp(
    `(${comment})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|\\b(0x[\\da-f]+|\\d[\\d_.]*)\\b|([A-Za-z_$][\\w$]*)(?=(\\s*\\()?)`,
    'gi',
  )

  const tokens: { kind: TokenKind; text: string }[] = []
  let last = 0
  for (const match of code.matchAll(pattern)) {
    const [text, isComment, isString, isNumber, word, call] = match
    if (match.index > last) tokens.push({ kind: 'plain', text: code.slice(last, match.index) })
    const isKeyword = word && known.has(lang === 'sql' ? word.toLowerCase() : word)
    tokens.push({
      text,
      kind: isComment ? 'comment' : isString ? 'string' : isNumber ? 'number' : isKeyword ? 'keyword' : call ? 'function' : 'plain',
    })
    last = match.index + text.length
  }
  tokens.push({ kind: 'plain', text: code.slice(last) })
  return tokens
}
