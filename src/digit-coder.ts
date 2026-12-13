import { ceilFraction, commonDenominator, toAbsDenFraction } from './utils'
import type { DistributionCtx, Range, RangeIdx } from './distribution'

function startDuringEncodingError() {
  return RangeError('Cannot call start() during encoding')
}

function startDuringDecodingError() {
  return RangeError('Cannot call start() during decoding')
}

function finalizeDuringIdleStateError() {
  return TypeError('Cannot call finalize() during idle state')
}

function invalidInputError(currentIdx: number, rangeLength: number, i: number) {
  return RangeError(
    `Invalid encoding input data at index ${currentIdx}: ` +
      `expected integer between 0 ~ ${rangeLength}, received ${i}`,
  )
}

function zeroRangeError(currentIdx: number, i: number) {
  return RangeError(
    `Invalid encoding input data at index ${currentIdx}: ` +
      `the distribution range of ${i} has zero size`,
  )
}

abstract class PreciseEncoder implements DistributionCtx {
  private currentInput: number[] | null = null
  private currentIdx = 0
  protected currentLow = 0n
  protected currentHigh = 1n
  protected currentDen = 1n

  start(input: number[]) {
    if (this.currentInput !== null) {
      throw startDuringEncodingError()
    }

    this.currentInput = input
    this.currentIdx = 0
    this.currentLow = 0n
    this.currentHigh = 1n
    this.currentDen = 1n

    return this
  }

  range<const T extends Range>(range: T) {
    const rangeLength = range.length

    const currentIdx = this.currentIdx
    const i = this.currentInput![currentIdx]!
    if (!Number.isInteger(i) || i < 0 || rangeLength < i) {
      throw invalidInputError(currentIdx, rangeLength, i)
    }

    const { currentLow, currentHigh } = this
    const width = currentHigh - currentLow

    if (i === 0) {
      if (i !== rangeLength) {
        const { num, den } = toAbsDenFraction(range[i]!)
        if (num === 0n) throw zeroRangeError(currentIdx, i)

        this.currentLow *= den
        this.currentHigh = currentLow * den + width * num
        this.currentDen *= den
      }
    } else if (i === rangeLength) {
      const { num, den } = toAbsDenFraction(range[i - 1]!)
      if (num === den) throw zeroRangeError(currentIdx, i)

      this.currentLow = currentLow * den + width * num
      this.currentHigh *= den
      this.currentDen *= den
    } else {
      const symLow = toAbsDenFraction(range[i - 1]!)
      const symHigh = toAbsDenFraction(range[i]!)
      const {
        den,
        a: low,
        b: high,
      } = commonDenominator(symLow.num, symLow.den, symHigh.num, symHigh.den)
      if (low === high) throw zeroRangeError(currentIdx, i)

      const multLow = currentLow * den
      this.currentLow = multLow + width * low
      this.currentHigh = multLow + width * high
      this.currentDen *= den
    }

    this.currentIdx = currentIdx + 1
    return i as RangeIdx<T>
  }

  finalize() {
    if (this.currentInput === null) {
      throw finalizeDuringIdleStateError()
    }

    this.currentInput = null
  }
}

abstract class PreciseDecoder<TInput> implements DistributionCtx {
  private currentOutput: number[] = []
  protected currentInput: TInput | null = null
  protected currentLow = 0n
  protected currentHigh = 1n
  protected currentDen = 1n

  start(input: TInput) {
    if (this.currentInput !== null) {
      throw startDuringDecodingError()
    }

    this.currentInput = input
    this.currentOutput = []
    this.currentLow = 0n
    this.currentHigh = 1n
    this.currentDen = 1n

    return this
  }

  range<const T extends Range>(range: T): RangeIdx<T> {
    const rangeLength = range.length
    if (rangeLength === 0) {
      this.currentOutput.push(0)
      return 0 as RangeIdx<T>
    }

    let matchedIdx = range.length
    let { num: matchedPrevNum, den: matchedPrevDen } = toAbsDenFraction(
      range[matchedIdx - 1]!,
    )
    let matchedCurrentNum = 1n
    let matchedCurrentDen = 1n

    let prevNum = 0n
    let prevDen = 1n
    let { currentLow, currentHigh, currentDen } = this

    out: for (let i = 0; i < range.length; ++i) {
      const { num, den } = toAbsDenFraction(range[i]!)

      for (;;) {
        const multNum = num * currentDen

        if (currentLow * den >= multNum) {
          prevNum = num
          prevDen = den
          continue out
        }

        if (currentHigh * den < multNum) break
        this.parseInputMore()
        ;({ currentLow, currentHigh, currentDen } = this)
      }

      matchedIdx = i
      matchedPrevNum = prevNum
      matchedPrevDen = prevDen
      matchedCurrentNum = num
      matchedCurrentDen = den
      break
    }

    const { den, a, b } = commonDenominator(
      matchedPrevNum,
      matchedPrevDen,
      matchedCurrentNum,
      matchedCurrentDen,
    )

    this.currentLow = currentLow * den - a * currentDen
    this.currentHigh = currentHigh * den - a * currentDen
    this.currentDen *= b - a

    this.currentOutput.push(matchedIdx)
    return matchedIdx as RangeIdx<T>
  }

  finalize() {
    if (this.currentInput === null) {
      throw finalizeDuringIdleStateError()
    }

    this.currentInput = null
    return this.currentOutput
  }

  protected abstract parseInputMore(): void
}

export class DigitEncoder extends PreciseEncoder {
  constructor(public digits: string) {
    super()
  }

  override finalize(): string {
    try {
      let low = this.currentLow
      let high = this.currentHigh
      const den = this.currentDen

      if (low * 2n <= den && den < high * 2n) {
        return ''
      }

      const charMap = this.digits
      const digits = BigInt(charMap.length)

      let code = ''

      const den2 = den * 2n
      const den3 = den * 3n

      for (;;) {
        const lowNum = low * digits
        const highNum = high * digits

        const lowCeil = ceilFraction(lowNum * 2n - den, den2)
        const highCeil = ceilFraction(highNum * 2n - den3, den2)

        if (lowCeil <= highCeil) {
          code += charMap[Number(highCeil)]!
          break
        }

        const divNum = den * lowCeil
        const lowDelta = divNum - lowNum
        const highDelta = highNum - divNum
        const preferredCeil = lowDelta <= highDelta ? lowCeil : highCeil

        code += charMap[Number(preferredCeil)]!
        low = lowNum - preferredCeil * den
        high = highNum - preferredCeil * den

        if (low < 0n) low = 0n
        if (high > den) high = den
      }

      return code
    } finally {
      super.finalize()
    }
  }
}

export class DigitDecoder extends PreciseDecoder<string> {
  private currentIdx = 0

  constructor(public digits: string) {
    super()
  }

  override start(input: string) {
    super.start(input)
    this.currentIdx = 0

    return this
  }

  protected parseInputMore() {
    const { currentInput, currentIdx, currentLow, currentHigh } = this
    const width = currentHigh - currentLow

    if (currentIdx >= currentInput!.length) {
      this.currentLow = currentLow * 2n + width
      this.currentHigh = currentHigh * 2n - width
      this.currentDen *= 2n
      return
    }

    const charMap = this.digits
    const digits = BigInt(charMap.length)

    const char = currentInput![currentIdx]!
    const charIdx = charMap.indexOf(char)
    if (charIdx === -1) {
      throw TypeError('Invalid char received: ' + char)
    }

    const low = currentLow * digits + BigInt(charIdx) * width
    this.currentLow = low
    this.currentHigh = low + width
    this.currentDen *= digits

    this.currentIdx = currentIdx + 1
  }
}

export const BASE64 =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
export const BASE64URL =
  'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_'
export const Z85 =
  '0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ.-:+=^!/*?&<>()[]{}@%$#'
export const BASE94 =
  '!"#$%&\'()*+,-./0123456789:;<=>?@ABCDEFGHIJKLMNOPQRSTUVWXYZ[\\]^_`abcdefghijklmnopqrstuvwxyz{|}~'
