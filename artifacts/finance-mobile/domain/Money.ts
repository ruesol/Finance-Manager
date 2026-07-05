/**
 * Money holds amounts as integer cents internally, never as a float in
 * major currency units. This avoids classic floating-point rounding bugs
 * (e.g. 0.1 + 0.2 !== 0.3) when adding/subtracting monetary values.
 *
 * Construct from user-facing (major-unit) input with `Money.fromMajor`,
 * from a raw integer cent count with `Money.fromCents`, and read back a
 * display-ready string with `.format()`.
 */
export class Money {
  private constructor(
    public readonly cents: number,
    public readonly currency: string = 'EUR',
  ) {
    if (!Number.isInteger(cents)) {
      throw new Error(`Money cents must be an integer, got ${cents}`);
    }
  }

  static fromCents(cents: number, currency = 'EUR'): Money {
    return new Money(Math.round(cents), currency);
  }

  /** Build from a major-unit amount (e.g. 10.99 EUR) supplied by user input. */
  static fromMajor(amountMajor: number, currency = 'EUR'): Money {
    return new Money(Math.round(amountMajor * 100), currency);
  }

  static zero(currency = 'EUR'): Money {
    return new Money(0, currency);
  }

  private assertSameCurrency(other: Money) {
    if (other.currency !== this.currency) {
      throw new Error(`Cannot combine Money in different currencies: ${this.currency} vs ${other.currency}`);
    }
  }

  add(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents + other.cents, this.currency);
  }

  subtract(other: Money): Money {
    this.assertSameCurrency(other);
    return new Money(this.cents - other.cents, this.currency);
  }

  negate(): Money {
    return new Money(-this.cents, this.currency);
  }

  /** Raw integer cent count — safe to sum/compare without float drift. */
  getAmountInCents(): number {
    return this.cents;
  }

  /**
   * Major-unit numeric value (e.g. 10.99). Only for display or one-off
   * calculations — never sum multiple `.getAmount()` results, sum cents
   * via `getAmountInCents()` instead and convert once at the end.
   */
  getAmount(): number {
    return this.cents / 100;
  }

  getCurrency(): string {
    return this.currency;
  }

  format(locale = 'it-IT'): string {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: this.currency,
    }).format(this.cents / 100);
  }

  toJSON() {
    return { cents: this.cents, currency: this.currency };
  }

  static fromJSON(data: { cents?: number; amount?: number; currency: string }): Money {
    if (typeof data.cents === 'number') {
      return new Money(data.cents, data.currency);
    }
    // Backward compat with legacy major-unit storage format.
    return Money.fromMajor(data.amount ?? 0, data.currency);
  }
}

/** Format a raw cent amount for display without allocating a Money instance. */
export function formatCents(cents: number, currency = 'EUR', locale = 'it-IT'): string {
  return new Intl.NumberFormat(locale, { style: 'currency', currency }).format(cents / 100);
}
