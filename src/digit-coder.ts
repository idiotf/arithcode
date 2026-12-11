import type { DistributionCtx, Range, RangeIdx } from './distribution'

export class DigitEncoder implements DistributionCtx {
  constructor(
    public digits: string,
    public input?: number[],
  ) {}

  range<const T extends Range>(range: T): RangeIdx<T> {
    throw 'not implemented'
  }

  finalize(): string {
    throw 'not implemented'
  }
}

export class DigitDecoder implements DistributionCtx {
  constructor(
    public digits: string,
    public input?: string,
  ) {}

  range<const T extends Range>(range: T): RangeIdx<T> {
    throw 'not implemented'
  }

  finalize(): number[] {
    throw 'not implemented'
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
