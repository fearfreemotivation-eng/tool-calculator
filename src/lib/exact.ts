/** Keep typed decimal amounts as ratios until the final display or whole-unit decision. */
type Scalar = Exact | string | number | bigint;
export function exact(raw: Scalar) {
  if (raw instanceof Exact) return raw;
  const value = String(raw).trim();
  if (!/^(?:(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d*)?|\.\d+)$/.test(value))
    throw Error('Enter a number of zero or more.');
  const [integer, fraction = ''] = value.replaceAll(',', '').split('.');
  return new Exact(BigInt(integer + fraction), 10n ** BigInt(fraction.length));
}
export class Exact {
  constructor(
    readonly n: bigint,
    readonly d: bigint,
  ) {}
  plus(value: Scalar) {
    const b = exact(value);
    return new Exact(this.n * b.d + b.n * this.d, this.d * b.d);
  }
  minus(value: Scalar) {
    const b = exact(value);
    return new Exact(this.n * b.d - b.n * this.d, this.d * b.d);
  }
  times(value: Scalar) {
    const b = exact(value);
    return new Exact(this.n * b.n, this.d * b.d);
  }
  over(value: Scalar) {
    const b = exact(value);
    if (!b.n) throw Error('Enter a value above zero.');
    return new Exact(this.n * b.d, this.d * b.n);
  }
  floor() {
    return this.n / this.d;
  }
  ceil() {
    return (this.n + this.d - 1n) / this.d;
  }
  // All displayed quantities are non-negative. Retain significant digits below the rounding threshold.
  show(places = 12, group = true) {
    if (this.n < 0n) throw Error('Enter a number of zero or more.');
    let digits = places;
    let scale = 10n ** BigInt(digits);
    if (this.n && 2n * this.n * scale < this.d) {
      digits = this.d.toString().length - this.n.toString().length + 4;
      scale = 10n ** BigInt(digits);
    }
    const scaled = (2n * this.n * scale + this.d) / (2n * this.d);
    const whole = scaled / scale;
    const part = (scaled % scale)
      .toString()
      .padStart(digits, '0')
      .replace(/0+$/, '');
    return (
      (group ? whole.toLocaleString('en-GB') : String(whole)) +
      (part ? '.' + part : '')
    );
  }
  // Finite decimal or an exact fraction for a non-terminating reverse conversion.
  full(group = true) {
    let a = this.n,
      b = this.d;
    while (b) [a, b] = [b, a % b];
    const den = this.d / a;
    let rest = den,
      twos = 0,
      fives = 0;
    while (rest % 2n === 0n) {
      twos++;
      rest /= 2n;
    }
    while (rest % 5n === 0n) {
      fives++;
      rest /= 5n;
    }
    if (rest === 1n) return this.show(Math.max(twos, fives), group);

    return this.n / a + '/' + den;
  }
}
export const picks = (sizes: number[]) =>
  Object.fromEntries(
    sizes.map((n) => [n === 0.5 ? '½' : String(n), String(n)]),
  );
