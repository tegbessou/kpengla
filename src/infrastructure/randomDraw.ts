export function randomDraw<T>(options: readonly T[]): T {
  return options[Math.floor(Math.random() * options.length)]!
}
