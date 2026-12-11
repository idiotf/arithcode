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

const view = new DataView(new ArrayBuffer(8))

export function convertDoubleToFraction(value: number) {
  if (value === Infinity) {
    return { num: 1n, den: 0n }
  }
  if (value === -Infinity) {
    return { num: -1n, den: 0n }
  }
  if (value !== value) {
    return { num: 0n, den: 0n }
  }
  if (Number.isInteger(value)) {
    return { num: BigInt(value), den: 1n }
  }

  view.setFloat64(0, value)

  const bits = view.getBigUint64(0)
  const exponent = (bits >> 52n) & 0x7ffn
  const fraction = bits & 0xfffffffffffffn

  const numAbs = exponent ? 0x10000000000000n | fraction : fraction
  let num = bits >> 63n ? -numAbs : numAbs
  let log2den = exponent ? 1075n - exponent : 1074n

  if (log2den < 0n) {
    return {
      num: num << -log2den,
      den: 1n,
    }
  } else {
    while (log2den && !(num & 1n)) {
      num >>= 1n
      log2den -= 1n
    }

    return {
      num,
      den: 1n << log2den,
    }
  }
}
