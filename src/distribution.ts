import { convertDoubleToFraction, gcd } from './utils'

export interface Fraction {
  readonly num: number | bigint
  readonly den: number | bigint
}

export const frac = (num: number | bigint, den: number | bigint): Fraction => ({
  num,
  den,
})

export type Range = readonly (number | Fraction)[]

type _RangeIdxRecursive<
  T extends number,
  R extends unknown[],
> = T extends R['length']
  ? R[number] | T
  : _RangeIdxRecursive<T, [...R, R['length']]>

export type RangeIdx<T extends Range> = number extends T['length']
  ? number
  : T['length'] extends unknown
    ? _RangeIdxRecursive<T['length'], []>
    : never

export interface DistributionCtx {
  range<const T extends Range>(range: T): RangeIdx<T>
}

export type RangeFrom<T extends Range> = T extends readonly [
  ...infer I,
  unknown,
]
  ? { [K in keyof I]: Fraction }
  : never

export function rangeFrom<const T extends Range>(probabilities: T) {
  if (probabilities.length === 0) {
    throw RangeError(
      'rangeFrom(): At least one item is required in the probabilities array',
    )
  }

  const fracProbabilities = probabilities.map((v) =>
    typeof v === 'number'
      ? convertDoubleToFraction(v)
      : { num: BigInt(v.num), den: BigInt(v.den) },
  )

  let totalNum = 0n
  const commonDen = fracProbabilities.reduce(
    (acc, { den }) => (acc / gcd(acc, den)) * den,
    1n,
  )
  fracProbabilities.forEach((v) => {
    v.num = totalNum += v.num * (commonDen / v.den)
  })
  fracProbabilities.forEach((v) => {
    v.den = totalNum
  })

  return fracProbabilities.slice(0, -1) as RangeFrom<T>
}
