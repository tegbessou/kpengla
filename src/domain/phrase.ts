export interface Term {
  readonly written: string
  readonly spoken: string
}

export type Phrase = readonly (string | Term)[]

export function phrase(texts: TemplateStringsArray, ...terms: readonly Term[]): Phrase {
  return texts.flatMap((text, index) => {
    const term = terms[index]

    return term ? [text, term] : [text]
  })
}

export function written(message: Phrase): string {
  return message.map((part) => (typeof part === 'string' ? part : part.written)).join('')
}

export function spoken(message: Phrase): string {
  return message.map((part) => (typeof part === 'string' ? part : part.spoken)).join('')
}
