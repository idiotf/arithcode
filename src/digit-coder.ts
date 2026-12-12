import type { DistributionCtx, Range, RangeIdx } from './distribution'

abstract class PreciseEncoder implements DistributionCtx {
  private currentIdx = 0
  protected currentLow = 0n
  protected currentHigh = 1n
  protected currentDen = 1n

  constructor(public input?: number[]) {}

  range<const T extends Range>(range: T) {
    const rangeLength = range.length

    const i = this.input![this.currentIdx]!
    if (!Number.isInteger(i) || i < 0 || rangeLength < i) {
      throw RangeError('TODO')
    }

    if (i === 0) {
      if (i !== rangeLength) {
        const symHigh = range[i]!
        // TODO
      }
    } else if (i === rangeLength) {
      const symLow = range[i - 1]!
      // TODO
    } else {
      const symLow = range[i - 1]!
      const symHigh = range[i]!
      // TODO
    }

    ++this.currentIdx
    return i as RangeIdx<T>
  }

  abstract finalize(): unknown
}

abstract class PreciseDecoder implements DistributionCtx {
  private currentIdx = 0

  range<const T extends Range>(range: T): RangeIdx<T> {
    throw Error('not implemented')
  }

  abstract finalize(): number[]
}

export class DigitEncoder extends PreciseEncoder {
  constructor(
    public digits: string,
    input?: number[],
  ) {
    super(input)
  }

  finalize(): string {
    throw Error('not implemented')
  }
}

export class DigitDecoder extends PreciseDecoder {
  constructor(
    public digits: string,
    public input?: string,
  ) {
    super()
  }

  finalize(): number[] {
    throw Error('not implemented')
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
