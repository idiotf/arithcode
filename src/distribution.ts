import { gcd, toAbsDenFraction, toFraction } from './utils'

export interface Fraction {
  readonly num: number | bigint
  readonly den: number | bigint
}

export interface BigIntFraction {
  num: bigint
  den: bigint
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
  ? { [K in keyof I]: BigIntFraction }
  : T extends readonly []
    ? never
    : BigIntFraction[]

export function rangeFrom<const T extends Range>(probabilities: T) {
  if (probabilities.length === 0) {
    throw RangeError(
      'rangeFrom(): At least one item is required in the probabilities array',
    )
  }

  const fracProbabilities = probabilities.map(toFraction)

  let totalNum = 0n
  const commonDen = fracProbabilities.reduce(
    (acc, { den }) => (acc / gcd(acc, den)) * den,
    1n,
  )
  fracProbabilities.forEach((v) => {
    v.num = totalNum += v.num * (commonDen / v.den)
  })
  fracProbabilities.pop()

  if (totalNum < 0n) {
    totalNum = -totalNum
    fracProbabilities.forEach((v) => {
      v.num = -v.num
      v.den = totalNum
    })
  } else {
    fracProbabilities.forEach((v) => {
      v.den = totalNum
    })
  }

  return fracProbabilities as RangeFrom<T>
}

export function verifyRange<const T extends Range>(range: T) {
  if (!Array.isArray(range)) {
    throw TypeError(
      'verifyRange(): The range must be ' +
        'an array of numbers or Fraction instances',
    )
  }
  for (let i = 0; i < range.length; ++i) {
    if (!(i in range)) {
      throw TypeError(
        `verifyRange(): The range must not have empty item ` +
          `(received empty item at index ${i})`,
      )
    }
  }

  let prevNum = 0n
  let prevDen = 0n
  return range.map((v, i) => {
    const fraction = toAbsDenFraction(v)
    const { num, den } = fraction

    if (num < 0n || den < num) {
      throw RangeError(
        `verifyRange(): Invalid distribution edge at index ${i}: ` +
          `${range[i]!} is out of range 0 ~ 1 (provided ${range.join(', ')})`,
      )
    }

    if (prevNum * den > num * prevDen) {
      throw TypeError(
        `verifyRange(): Invalid distribution edges at index ${i - 1} / ${i}: ` +
          `${range[i - 1]!} > ${range[i]!} (provided ${range.join(', ')})`,
      )
    }

    prevNum = num
    prevDen = den

    return fraction
  }) as { [K in keyof T]: BigIntFraction }
}
