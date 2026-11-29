/** Exact rational arithmetic with BigInt, used by the equation balancer. */
export class Rational {
  readonly n: bigint;
  readonly d: bigint;

  constructor(n: bigint | number, d: bigint | number = 1n) {
    let nn = BigInt(n);
    let dd = BigInt(d);
    if (dd === 0n) throw new Error('Rational: division by zero');
    if (dd < 0n) {
      nn = -nn;
      dd = -dd;
    }
    const g = gcd(abs(nn), dd);
    this.n = g === 0n ? 0n : nn / g;
    this.d = g === 0n ? 1n : dd / g;
  }

  static zero = new Rational(0n);
  static one = new Rational(1n);

  add(o: Rational) { return new Rational(this.n * o.d + o.n * this.d, this.d * o.d); }
  sub(o: Rational) { return new Rational(this.n * o.d - o.n * this.d, this.d * o.d); }
  mul(o: Rational) { return new Rational(this.n * o.n, this.d * o.d); }
  div(o: Rational) { return new Rational(this.n * o.d, this.d * o.n); }
  neg() { return new Rational(-this.n, this.d); }
  isZero() { return this.n === 0n; }
  sign() { return this.n === 0n ? 0 : this.n > 0n ? 1 : -1; }
  toString() { return this.d === 1n ? `${this.n}` : `${this.n}/${this.d}`; }
}

export function abs(a: bigint) { return a < 0n ? -a : a; }
export function gcd(a: bigint, b: bigint): bigint {
  a = abs(a);
  b = abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export function lcm(a: bigint, b: bigint): bigint {
  if (a === 0n || b === 0n) return 0n;
  return abs(a * b) / gcd(a, b);
}
export function gcdInt(a: number, b: number): number {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b) [a, b] = [b, a % b];
  return a;
}
export function lcmInt(a: number, b: number): number {
  return (a / gcdInt(a, b)) * b;
}
