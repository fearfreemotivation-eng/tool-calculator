// Only canonical forward pairs travel in the fragment. Keep route checks independent of search.
const routes = {
  'kn mph': '/speed-pressure/knots-to-mph/',
  'kg lb': '/weight-mass/kg-to-lb/',
  'st kg': '/weight-mass/stones-to-kg/',
  'lb st': '/weight-mass/pounds-to-stone/',
  'ml cup': '/kitchen-cooking/ml-to-cups/',
  'm yd': '/length-height/metres-to-yards/',
  'ton kg': '/weight-mass/tons-to-kg/',
  'uk ton kg': '/weight-mass/tons-to-kg/',
  'us ton kg': '/weight-mass/tons-to-kg/',
  'deg rad': '/maths-geometry/degrees-to-radians/',
  'f k': '/temperature/fahrenheit-to-kelvin/',
  'hr day': '/date-time/hours-to-days/',
  'day week': '/date-time/days-to-weeks/',
};

export function validate(path: string, pair: string, amount: string) {
  if (
    !Object.hasOwn(routes, pair) ||
    routes[pair as keyof typeof routes] !== path
  )
    return;
  if (!/^\d{1,12}(?:\.\d{1,10})?$/.test(amount)) return;
  // The hours tool also calculates a future calendar date.
  if (pair === 'hr day' && Number(amount) * 3_600_000 > 8e15) return;
  return { pair, amount };
}

export function consume() {
  const parts = /^#ps=([a-z]+(?:-[a-z]+){1,2}):(\d+(?:\.\d+)?)$/.exec(
    location.hash,
  );
  if (!parts) return;
  const fill = validate(
    location.pathname,
    parts[1].replaceAll('-', ' '),
    parts[2],
  );
  if (!fill) return;
  history.replaceState(history.state, '', location.pathname + location.search);
  const navigation = performance.getEntriesByType(
    'navigation',
  )[0] as PerformanceNavigationTiming;
  const input = document.querySelector<HTMLInputElement>('#calculator #amount');
  if (
    navigation?.type !== 'navigate' ||
    !input ||
    input.value !== input.defaultValue
  )
    return;
  return fill;
}

export function applyAmount() {
  const fill = consume();
  if (!fill) return;
  const box = document.querySelector<HTMLInputElement>('#calculator #amount')!;
  box.value = fill.amount;
  box.dispatchEvent(new Event('input', { bubbles: true }));
}
