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

const encoder = new DigitEncoder(BASE94)
const decoder = new DigitDecoder(BASE94)

function encode(input: number[]) {
  myDistribution(encoder.start(input))
  return encoder.finalize()
}

function decode(input: string) {
  myDistribution(decoder.start(input))
  return decoder.finalize()
}

const dataList = [
  [0, 1, 2],
  [0, 2, 1],
  [1, 0, 2],
  [1, 2, 0],
  [2, 0, 1],
  [2, 1, 0],
]

for (const data of dataList) {
  const encoded = encode(data)
  const decoded = decode(encoded)

  console.log(data.join(','), '=>', encoded)
  assert.deepStrictEqual(data, decoded)
}
