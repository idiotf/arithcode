import assert from 'assert'
import {
  BASE94,
  DigitEncoder,
  DigitDecoder,
  rangeFrom,
  type DistributionCtx,
} from 'arithcode'

type Os = keyof typeof osDistData
const osDistData = {
  Android: 44.56,
  Windows: 29.08,
  iOS: 17.45,
  macOS: 5.94,
  Linux: 2.15,
  '(unknown)': 0.82,
}
const osDistKeys = Object.keys(osDistData)
const osDistValues = Object.values(osDistData)

function osSerialize(os: Os) {
  return [osDistKeys.indexOf(os)]
}

function osDistribution(ctx: DistributionCtx) {
  return osDistKeys[ctx.range(rangeFrom(osDistValues))] as Os
}

const os = osDistKeys[Math.floor(Math.random() * osDistKeys.length)] as Os
const encoder = new DigitEncoder(BASE94).start(osSerialize(os))
osDistribution(encoder)
const encoded = encoder.finalize()

const decoder = new DigitDecoder(BASE94).start(encoded)
const decoded = osDistribution(decoder)
decoder.finalize()

console.log('OS:', os)
console.log('Encoded:', encoded)
assert.strictEqual(decoded, os)
