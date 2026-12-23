export function randomShuffle<T>(items: readonly T[]): T[] {
  const shuffled = [...items]

  for (let last = shuffled.length - 1; last > 0; last--) {
    const picked = Math.floor(Math.random() * (last + 1))
    const moved = shuffled[last]!
    shuffled[last] = shuffled[picked]!
    shuffled[picked] = moved
  }

  return shuffled
}
