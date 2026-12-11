export function abs(v: bigint) {
  return v < 0n ? -v : v
}

export function gcd(a: bigint, b: bigint) {
  a = abs(a)
  b = abs(b)
  if (a < b) {
    const t = a
    a = b
    b = t
  }

  while (b) {
    const r = a % b
    a = b
    b = r
  }
  return a
}

export function ceilFraction(num: bigint, den: bigint) {
  return ((num > 0n && den > 0n) || (num < 0n && den < 0n)) && num % den
    ? num / den + 1n
    : num / den
}

export function isValidArithmeticRange(den: bigint, low: bigint, high: bigint) {
  return den >= 0n
    ? 0n <= low && low < high && high <= den
    : 0n >= low && low > high && high >= den
}
