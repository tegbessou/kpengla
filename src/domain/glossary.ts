export type Glossary = Readonly<Record<string, string>>

export interface TextPart {
  readonly text: string
  readonly meaning?: string
}

export function annotate(text: string, glossary: Glossary): TextPart[] {
  const longestFirst = Object.keys(glossary).sort((one, other) => other.length - one.length)
  const acronym = new RegExp(`(?<![\\p{L}\\d])(${longestFirst.join('|')})(?![\\p{L}\\d])`, 'gu')

  const alreadyExplained = new Set<string>()
  const parts: TextPart[] = []
  let position = 0

  for (const match of text.matchAll(acronym)) {
    const term = match[0]
    if (alreadyExplained.has(term)) continue

    alreadyExplained.add(term)
    if (match.index > position) parts.push({ text: text.slice(position, match.index) })
    parts.push({ text: term, meaning: glossary[term] })
    position = match.index + term.length
  }

  if (position < text.length) parts.push({ text: text.slice(position) })
  return parts
}
