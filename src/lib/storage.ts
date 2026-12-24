import { exact } from './exact';
import type { Answer, Values } from './toolForm';
export const binarySource = [
  'NIST · Prefixes for binary multiples',
  'https://physics.nist.gov/cuu/Units/binary.html',
];
export const mb = 1000000n,
  mib = 1048576n;
export function byteCount(amount: string, unit = 'MB') {
  return exact(amount).times(unit === 'MiB' ? mib : mb);
}
export function capacity(bytes: bigint, limit: string) {
  const difference = byteCount(limit).minus(bytes);
  if (!difference.n) return 'Exactly at the limit';
  return difference.n > 0n
    ? difference.full() + ' B spare'
    : exact(bytes).minus(byteCount(limit)).full() + ' B over';
}
export function fromBytes({
  amount,
  places = '6',
  limit = '',
  unit = 'MB',
}: Values): Answer {
  const size = exact(amount);
  if (size.n % size.d || amount.includes('.'))
    throw Error('Enter a whole number of bytes.');
  const bytes = size.floor(),
    decimal = size.over(mb),
    binary = size.over(mib);
  const primary = unit === 'MiB' ? binary : decimal;
  const second =
    unit === 'MiB'
      ? decimal.show(+places) + ' MB'
      : binary.show(+places) + ' MiB';
  const check = limit.trim() ? '\n' + capacity(bytes, limit) : '';
  return {
    main: primary.show(+places) + ' ' + unit,
    detail: second + ' · ' + size.times(8).full() + ' bits' + check,
    copy: primary.full(false) + ' ' + unit,
    key: size.full(),
    swap: { amount: primary.full(false), direction: 'reverse' },
  };
}
export function toBytes({ amount, unit = 'MB' }: Values): Answer {
  const bytes = byteCount(amount, unit),
    whole = bytes.floor();
  const fractional = bytes.n % bytes.d !== 0n;
  const fits =
    whole.toLocaleString('en-GB') +
    (whole === 1n ? ' whole byte fits' : ' whole bytes fit');
  return {
    main: bytes.full() + ' B',
    detail: fractional
      ? fits + ' · Copy and Swap use whole bytes'
      : 'Copy gives digits only.',
    copy: String(whole),
    key: exact(amount).full(),
    swap: { amount: String(whole), direction: 'forward' },
  };
}
