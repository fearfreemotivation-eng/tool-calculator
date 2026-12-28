import { exact } from './exact';
import type { Answer, Values } from './toolForm';
export const binarySource = [
  'NIST · Prefixes for binary multiples',
  'https://physics.nist.gov/cuu/Units/binary.html',
];
export const kb = 1000n,
  mb = 1000000n,
  gb = 1000000000n,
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
export function formatStorageDelta(rawBytes: bigint) {
  if (rawBytes === 0n) return '0 bytes';
  if (rawBytes === 1n) return '1 byte';
  if (rawBytes < kb) return rawBytes.toLocaleString('en-GB') + ' bytes';
  if (rawBytes < mb) {
    const exactKb = exact(rawBytes).over(kb);
    return rawBytes % kb === 0n
      ? exactKb.show(2) + ' KB'
      : exactKb.show(2) + ' KB (' + rawBytes.toLocaleString('en-GB') + ' B)';
  }
  return exact(rawBytes).over(mb).show(2) + ' MB';
}
export function formatLimitPercent(bytes: bigint, limitBytes: bigint) {
  const pct = exact(bytes).times(100).over(limitBytes);
  if (bytes === 0n) return '0%';
  if (bytes === limitBytes) return '100%';
  let shown = pct.show(2);
  if (shown === '100') {
    for (const digits of [3, 4, 5, 6, 8, 10, 12]) {
      shown = pct.show(digits);
      if (shown !== '100') break;
    }
  }
  return shown + '%';
}
export interface LimitSummary {
  state: 'fit' | 'exact' | 'over';
  percent: string;
  fill: number;
  headline: string;
  subline: string;
}
export function limitSummary(bytes: bigint, limit: string): LimitSummary {
  const limitValue = byteCount(limit);
  if (!limitValue.n) throw Error('Enter an upload limit above zero.');
  const limitBytesExact = limitValue;
  const diff = limitBytesExact.minus(bytes);
  const ratio = exact(bytes).times(100).over(limitBytesExact);
  const rawFill = Number(ratio.show(4, false));
  const fill = Number.isFinite(rawFill) ? Math.min(100, Math.max(0, rawFill)) : 100;
  const percent = formatLimitPercent(bytes, exact(limitBytesExact.floor()).floor());
  if (!diff.n) {
    return {
      state: 'exact',
      percent: '100%',
      fill: 100,
      headline: 'Your file fits the upload limit exactly.',
      subline: '100% used · 0 bytes remaining',
    };
  }
  if (diff.n > 0n) {
    const remaining = diff.n % diff.d === 0n
      ? formatStorageDelta(diff.floor())
      : diff.full() + ' B';
    return {
      state: 'fit',
      percent,
      fill,
      headline: 'Your file fits the upload limit.',
      subline: percent + ' used · ' + remaining + ' remaining',
    };
  }
  const over = exact(bytes).minus(limitBytesExact);
  const excess = over.n % over.d === 0n
    ? formatStorageDelta(over.floor())
    : over.full() + ' B';
  return {
    state: 'over',
    percent,
    fill: 100,
    headline: 'Your file is ' + excess + ' too large.',
    subline: percent + ' used · Reduce the file size by at least ' + excess + '.',
  };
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
