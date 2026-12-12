import assert from 'assert'
import {
  BASE94,
  DigitEncoder,
  DigitDecoder,
  frac,
  type DistributionCtx,
} from 'arithcode'

function varUintSerialize(input: number) {
  const arr = Array<number>(input + 1).fill(1)
  arr[input] = 0
  return arr
}

function varUintDistribution(
  ctx: DistributionCtx,
  breakingUnit = frac(1, 500),
) {
  let int = 0
  for (;;) {
    const v = ctx.range([breakingUnit])
    if (!v) break
    ++int
  }
  return int
}

interface Position {
  x: number
  y: number
}

function positionSerialize(input: Position): number[] {
  return [...varUintSerialize(input.x), ...varUintSerialize(input.y)]
}

function positionDistribution(ctx: DistributionCtx): Position {
  return {
    x: varUintDistribution(ctx),
    y: varUintDistribution(ctx),
  }
}

function encodePosition(input: Position) {
  const ctx = new DigitEncoder(BASE94).start(positionSerialize(input))
  positionDistribution(ctx)
  return ctx.finalize()
}

function decodePosition(input: string) {
  const ctx = new DigitDecoder(BASE94).start(input)
  return positionDistribution(ctx)
}

function gaussianRandom(): Position {
  const r = Math.sqrt(-2 * Math.log(1 - Math.random()))
  const theta = 2 * Math.PI * Math.random()

  return {
    x: r * Math.cos(theta),
    y: r * Math.sin(theta),
  }
}

const posFloat = gaussianRandom()
const pos = {
  x: Math.floor(Math.abs(posFloat.x) * 500),
  y: Math.floor(Math.abs(posFloat.y) * 500),
}
console.log(`Position: (${pos.x}, ${pos.y})`)

const encoded = encodePosition(pos)
console.log(`Encoded: ${encoded}`)

const decoded = decodePosition(encoded)
assert.deepStrictEqual(decoded, pos)
