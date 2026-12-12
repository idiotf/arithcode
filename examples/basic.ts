import assert from 'node:assert'
import {
  BASE94,
  DigitEncoder,
  DigitDecoder,
  frac,
  type DistributionCtx,
} from 'arithcode'

function myDistribution(ctx: DistributionCtx) {
  ctx.range([frac(1, 3), frac(2, 3)])
  ctx.range([frac(1, 3), frac(2, 3)])
  ctx.range([frac(1, 3), frac(2, 3)])
}

const data = [0, 1, 2]

const encoder = new DigitEncoder(BASE94).start(data)
myDistribution(encoder)
const encoded = encoder.finalize()

const decoder = new DigitDecoder(BASE94).start(encoded)
myDistribution(decoder)
const decoded = decoder.finalize()

console.log('encoded:', encoded)
assert.deepStrictEqual(data, decoded)
