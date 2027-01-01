/** Where a photo sits: its share of the row's width, and how many photos share that row. */
export interface Place {
  share: number
  count: number
}

/**
 * Splits photos into full rows of similar height, keeping their order. Each ratio is width / height,
 * and a row's ratios add up to about `target`: a higher target makes shorter rows.
 */
export function rows(ratios: readonly number[], target: number): { places: Place[]; tallest: number } {
  // best[i] is the cheapest way to lay out the first i photos.
  const best = [{ cost: 0, from: 0 }]
  for (let end = 1; end <= ratios.length; end++) {
    let sum = 0
    let cheapest = { cost: Infinity, from: 0 }
    for (let from = end - 1; from >= 0; from--) {
      sum += ratios[from] ?? 1
      // Height is what shows, and it goes with 1 / sum.
      const cost = (best[from]?.cost ?? 0) + (target / sum - 1) ** 2
      if (cost < cheapest.cost) cheapest = { cost, from }
    }
    best.push(cheapest)
  }

  const places: Place[] = []
  let tallest = Infinity
  for (let end = ratios.length; end > 0;) {
    const from = best[end]?.from ?? 0
    const row = ratios.slice(from, end)
    const sum = row.reduce((total, ratio) => total + ratio, 0)
    places.unshift(...row.map((ratio) => ({ share: ratio / sum, count: row.length })))
    tallest = Math.min(tallest, sum)
    end = from
  }
  return { places, tallest }
}
