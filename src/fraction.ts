export interface Fraction {
  readonly num: number | bigint
  readonly den: number | bigint
}

export const frac = (num: number | bigint, den: number | bigint): Fraction => ({
  num,
  den,
})
