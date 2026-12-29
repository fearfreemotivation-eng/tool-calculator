import { consume } from './prefill';
import { pintChart, pintInput, pintTitle } from './pints';
import { ounceAmount, ounceReading } from './fluidOz';
import { renderOunces } from './ounceClient';
import { bindBytesEvents, formatLoadedFileStatus, renderBytes, resetBytesUI, setBytesFileStatus } from './bytesClient';
import { renderMegabytes } from './megabytesClient';
import { bindTerabytesDisclosures, renderTerabytes, resetTerabytesDisclosures } from './terabytesClient';
import { bindTbToGbDisclosures, renderTbToGb, resetTbToGbUI } from './tbToGbClient';
import { bindPowerUI, renderPower, resetPowerUI } from './powerClient';
import { bindLinearUI, convertPrimaryLinearUnit, readLinearDynamicRows, renderLinear, resetLinearUI } from './linearClient';
import { bindKnotsUI, renderKnots, resetKnotsUI } from './knotsClient';
import { knotsReading } from './knots';
import { bindMpgUI, renderMpg, resetMpgUI } from './mpgClient';
import { mpgReading } from './mpg';
import { bindHebrewUI, renderHebrew, resetHebrewTable } from './hebrewClient';
import { bindFreezingUI, renderFreezing, resetFreezingUI } from './freezingClient';
import { bindExamUI, renderExam, resetExamUI } from './examClient';
import { bindPatioUI, renderPatio, resetPatioUI } from './patioClient';
import { bindHoursToDaysUI, renderHoursToDays, resetHoursToDaysUI } from './hoursToDaysClient';
import { bindWeeksBetweenUI, renderWeeksBetween, resetWeeksBetweenUI } from './weeksBetweenClient';
import { bindDaysToWeeksUI, renderDaysToWeeks, resetDaysToWeeksUI } from './daysToWeeksClient';
import { bindGraduationUI, readGraduationOpts, renderGraduation, resetGraduationUI } from './graduationClient';
import { computeGraduation } from './graduation';
import { shift } from './civil';
import { batch6Fields, bindTabs, calendarMonths } from './batch6Client';
import { ukDate } from './calendar';
import {gramReading} from './gramCups';
import {renderGramCups} from './gramCupClient';
import { mlReading } from './cupMeasures';
import { renderCups } from './cupClient';
import { updateFields } from './batch5Client';
import { setupRows } from './runRows';
import './tableOverflow';
import { forms } from './forms';
import { initial, type Answer, type Values } from './toolForm';
import { calendarFile } from './birthday';
import { dateUI } from './dateClient';
import { targetDate,instants } from './until';
import {duration} from './civil';
import { today } from './calendar';
import { quantities, spaced } from './display';
import { kilosReading } from './kilos';
import { setupKilosChart } from './kilosChart';
import { poundsReading, poundsTable } from './pounds';
import { updateMassChart } from './massChart';
const get = (id: string) => document.getElementById(id)!;
const input = (name: string) => get(name) as HTMLInputElement;
const root = get('calculator') as HTMLFieldSetElement;
const id = root.dataset.id as keyof typeof forms;
const kilosChart=id==='kilos'?setupKilosChart():undefined;
const form = forms[id],
  fields = form.rows.flat();
const swap = input('swap'),
  copy = input('copy'),
  error = get('error');
let values: Values, previous: Values | undefined, answer: Answer | undefined;
let feedback = 0,
  announce = 0,
  lastDay = '';
let remembered='',generated=false;
const date=['birthday','until','birthDate','birthYear'].includes(id)?dateUI(id,data=>{
 Object.assign(values,data);
 previous=undefined;
 sync();
}):undefined;
const buttons = root.querySelectorAll<HTMLButtonElement>('[data-preset]');
const more = get('more-units');
function showUnits(open: boolean) {
  more.setAttribute('aria-expanded', String(open));
  more.textContent = open ? 'Hide units' : 'More units';
  if (id === 'fluidOz' || id === 'bytes' || id === 'megabytes' || id === 'terabytes' || id === 'tbToGb') more.textContent += open ? ' ↑' : ' ↓';
  get('breakdown').hidden = !open;
}
if (more) more.onclick = () => showUnits(more.getAttribute('aria-expanded') !== 'true');
function clear() {
  clearTimeout(feedback);
  if (id === 'fluidOz') {
    get('us-copy').classList.remove('copied');
    get('us-status').textContent = '';
  }
  copy.classList.remove('copied');
  get('status').textContent = get('fallback').textContent = '';
}
function render(tick = false,followRange=true) {
  let ounces: ReturnType<typeof ounceReading> | undefined;
  let gramsAnswer:ReturnType<typeof gramReading>|undefined;
  let cupAnswer:ReturnType<typeof mlReading>|undefined;
  let stoneResult:ReturnType<typeof kilosReading>|undefined;
  const now = Date.now();
  const sameDay=date && lastDay===today(now);
  if(tick&&sameDay&&id==='birthDate'){
    if(answer?.event&&answer.event>lastDay){
      const left=instants(answer.event)[0]-now;
      get('live-time').textContent='Exact time left · '+duration(Math.ceil(left/1000));
    }
    return;
  }
  if (id === 'linear') {
    readLinearDynamicRows(root, values);
    input('extraWaste').closest('label')!.hidden = values.waste !== 'custom';
    get('stock-row').hidden = values.stock !== 'custom';
  }
  if (id === 'bytes') values.limit = input('limit').value;
  if (id === 'hebrew') calendarMonths(values);
  if (!tick || !sameDay) clear();
  const reverse = values.direction === 'reverse';
  let message = '';
  try {
    date?.prepare(values);
    if (id === 'exam' && input('start').validity.badInput)
      throw Error('Complete the start time or clear it.');
    if (id === 'until' && input('time').validity.badInput)
      throw Error('Complete the time or clear it.');
    if (id === 'pints') {
      if (generated) input('amount').value = pintInput(values.amount, +values.places);
      answer = form.calculate(values, now);
    } else if (id === 'fluidOz') {
      if (generated) input('amount').value = ounceAmount(values.amount).show(+values.places, false);
      answer = ounces = ounceReading(values);
    } else if (id==='gramCups') {
      if(previous) values.amount=input('amount').value=gramReading(previous).generated;
      answer=gramsAnswer=gramReading(values,previous);
    } else if (id==='mlCups') {
      if(previous) values.amount=input('amount').value=mlReading(previous).generated;
      answer=cupAnswer=mlReading(values,previous);
    } else if (id==='kilos'){
      const source=previous && kilosReading(previous);
      if(source){
        Object.assign(values,source.swap);
        input('amount').value=values.amount;
        input('lb').value=values.lb;
      }
      answer=stoneResult=kilosReading(values,source?.mass);
    } else if (id === 'pounds' && previous) {
      const reading = poundsReading(values, previous.amount);
      values.amount = input('amount').value = reading.generated;
      answer = reading;
    } else if (id === 'knots' && previous) {
      const reading = knotsReading(values, previous.amount);
      values.amount = input('amount').value = reading.generated;
      answer = reading;
    } else if (id === 'mpg' && previous) {
      const reading = mpgReading(values, previous.amount);
      values.amount = input('amount').value = reading.generated;
      answer = reading;
    } else if (id === 'bytes') {
      answer = form.calculate({ ...values, limit: '' }, now);
    } else if (id === 'graduation') {
      const opts = readGraduationOpts(values.mode);
      const g = computeGraduation(values, now, opts);
      answer = {
        main: g.endLabel,
        copy: `${g.endLabel} (${g.courseBadge} starting ${g.startLabel})`,
        detail: `${g.courseBadge} · ${g.remainingText}`,
        key: g.extraMonths === 0 && g.adjustMonths === 0 ? `${g.years} ${g.years === 1 ? 'year' : 'years'}` : undefined,
      };
    } else answer = form.calculate(values, now);
  } catch (e) {
    const partial=id==='birthDate'&&(!values.amount||!values.month||/^\d{1,3}$/.test(values.year));
    message = partial?'':(e as Error).message;
    answer = undefined;
  }
  if (id === 'birthYear' || id === 'patio') values.direction ??= 'forward';
  batch6Fields(id, values, answer);
  updateFields(id, values, form, !!answer);
  if(date)
    lastDay = today(now);
  if (
    tick && sameDay &&
    message === error.textContent &&
    get('result').dataset.value === (answer?.main ?? '')
  ) {
    date?.render(values,now,answer,true);
    get('detail').textContent = answer?.detail ?? '';
    return;
  }
  values.repeated = answer?.repeated ? 'yes' : 'no';
  for (const f of fields) {
    input(f.id).removeAttribute('aria-invalid');
    if (f.when)
      input(f.id).closest('label')!.hidden = !Object.entries(f.when).every(
        ([key, v]) => v.split(' ').includes(values[key]),
      );
  }
  if (id === 'kilos')
    get('amount-label').textContent =
      values.mode === 'kg'
        ? 'Kilograms (kg)'
        : values.mode === 'mixed'
          ? 'Stone (st)'
          : 'Decimal stone';
  if (id === 'power') {
    get('volts-label').textContent =
      values.mode === 'three' ? 'Line volts (V)' : 'Volts (V)';
    get('amount-label').textContent = reverse
      ? 'Watts (W)'
      : values.mode === 'three'
        ? 'Line amps (A)'
        : 'Amps (A)';
  }
  if (id === 'knots') {
    get('amount-label').textContent = reverse ? 'Miles per hour (mph)' : 'Knots (kn)';
  }
  if (id === 'pints') {
    get('amount-label').textContent = reverse
      ? 'Litres'
      : values.standard + ' pints';
    const title = pintTitle(reverse);
    if (get('caption-0').textContent !== title) {
      get('caption-0').textContent = title;
      get('chart-link').textContent = title + ' ↓';
      const table = document.querySelector<HTMLTableElement>('table[aria-labelledby="caption-0"]')!;
      const grid = reverse ? pintChart(true) : form.table;
      [grid.headers, ...grid.rows].forEach((row, i) =>
        row.forEach((cell, j) => table.rows[i].cells[j].textContent = cell));
    }
    get('presets').hidden = reverse;
  }
  if (['bytes', 'megabytes', 'fluidOz', 'pounds'].includes(id)) {
    const binary = values.unit === 'MiB';
    const weight = values.mode === 'weight';
    const labels: Record<string, string> = {
      bytes: reverse ? 'Megabytes (MB)' : 'Bytes (B)',
      megabytes: reverse
        ? 'Bytes (B)'
        : binary
          ? 'Mebibytes (MiB)'
          : 'Megabytes (MB)',
      fluidOz: reverse
        ? 'Millilitres (ml)'
        : weight
          ? 'Weight ounces (oz)'
          : 'Fluid ounces (fl oz)',
      pounds: reverse ? 'Pounds (lb)' : 'Kilograms (kg)',
    };
    get('amount-label').textContent = labels[id];
    input('amount').inputMode =
      labels[id] === 'Bytes (B)' ? 'numeric' : 'decimal';
    if (id === 'bytes') {
      get('amount-help').textContent = reverse
        ? 'Copy takes the largest whole byte count that fits.'
        : form.helper;
    }
    if (id === 'megabytes') input('amount').setAttribute('aria-describedby', 'error');
    if (id === 'fluidOz') {
      input('amount').inputMode = 'text';
      get('amount-help').textContent = weight
        ? 'Ingredient conversions are estimates. Density and packing affect the result.'
        : reverse
          ? 'Swap uses the UK fluid ounces as the new input.'
          : form.helper;
    }
    if (buttons.length && id !== 'megabytes') {
      get('presets').hidden = reverse;
      for (const button of buttons) {
        const key = button.dataset.preset!;
        button.setAttribute(
          'aria-pressed',
          String(!!answer && !reverse && (id === 'pounds' || id === 'fluidOz' ? answer.key === key : Number(values.amount.replaceAll(',', '')) === Number(key))),
        );
        button.setAttribute(
          'aria-label',
          id === 'bytes'
            ? button.textContent + ' (' + Number(key).toLocaleString('en-GB') + ' bytes)'
            : key +
              ' ' +
              (id === 'pounds'
                ? 'kg'
                : weight
                  ? 'oz'
                  : 'fl oz'),
        );
      }
    }
  }
  error.hidden = !message;
  if (error.textContent !== message) error.textContent = message;
  if(date)root.querySelectorAll('[aria-invalid]').forEach(n=>n.removeAttribute('aria-invalid'));
  if (message) {
    const field = id === 'fluidOz' && message.startsWith('Enter the ingredient density') ? 'density'
      : message.startsWith('Voltage')
      ? 'volts'
      : message.startsWith('Power factor') ||
          message.startsWith('Enter a power factor')
        ? 'factor'
        : id === 'until' && values.amount && values.preset!=='personal'
          ? 'time'
          : document.activeElement instanceof HTMLInputElement
            ? document.activeElement.id
            : 'amount';
    input(field).setAttribute('aria-invalid', 'true');
  }
  copy.disabled = !answer;
  if (swap) swap.disabled = !answer?.swap && !reverse;

  date?.render(values,now,answer);
  const result = get('result');
  result.dataset.value = answer?.main ?? '';
  result.setAttribute('for', fields.map((f) => f.id).join(' '));
  result.replaceChildren();
  if (answer) {
    if (
      id === 'fluidOz' ||
      id === 'exam' ||
      id === 'hebrew' ||
      id === 'hoursToDays' ||
      id === 'weeksBetween' ||
      id === 'daysToWeeks' ||
      id === 'graduation' ||
      date ||
      (id === 'patio' && reverse)
    )
      result.textContent = answer.main;
    else
      quantities(answer.main).forEach(({ digits, unit }, i) => {
        const span = document.createElement('span'),
          small = document.createElement('small');
        small.textContent = '\u00a0' + unit;
        span.append(digits, small);
        result.append(i ? ' ' : '', span);
      });
  }
  if (id === 'terabytes' || id === 'tbToGb' || id === 'linear' || id === 'knots') input('amount').setAttribute('aria-describedby', 'error');
  if (id === 'fluidOz') renderOunces(values, ounces);
  else if (id === 'bytes') renderBytes(values, answer);
  else if (id === 'megabytes') renderMegabytes(values, answer);
  else if (id === 'terabytes') renderTerabytes(values, answer);
  else if (id === 'tbToGb') renderTbToGb(values, answer);
  else if (id === 'power') {
    get('detail').textContent = spaced(answer?.detail ?? '');
    renderPower(values, answer);
  } else if (id === 'linear') {
    get('detail').textContent = spaced(answer?.detail ?? '');
    renderLinear(values, answer);
  } else if (id === 'knots') {
    get('detail').textContent = spaced(answer?.detail ?? '');
    renderKnots(values, answer);
  } else if (id === 'mpg') {
    get('detail').textContent = spaced(answer?.detail ?? '');
    renderMpg(values, answer);
  } else if (id === 'hebrew') {
    get('detail').textContent = answer?.detail ?? '';
    renderHebrew(values, answer);
  } else if (id === 'freezing') {
    get('detail').textContent = answer?.detail ?? '';
    renderFreezing(values, answer);
  } else if (id === 'exam') {
    get('detail').textContent = answer?.detail ?? '';
    renderExam(values, answer);
  } else if (id === 'patio') {
    get('detail').textContent = answer?.detail ?? '';
    renderPatio(values, answer);
  } else if (id === 'hoursToDays') {
    get('detail').textContent = answer?.detail ?? '';
    renderHoursToDays(values, answer);
  } else if (id === 'weeksBetween') {
    get('detail').textContent = answer?.detail ?? '';
    renderWeeksBetween(values, answer);
  } else if (id === 'daysToWeeks') {
    get('detail').textContent = answer?.detail ?? '';
    renderDaysToWeeks(values, answer);
  } else if (id === 'graduation') {
    renderGraduation(values, answer);
  }
  else if (id === 'pounds') {
    const [support, ...extra] = (answer?.detail ?? '').split('\n');
    get('detail').textContent = spaced(support);
    get('breakdown').textContent = spaced(extra.join('\n'));
    get('units').hidden = !extra.length;
    const grid = reverse ? poundsTable(true) : form.table;
    updateMassChart(reverse ? 'Pounds to KG Conversion Chart' : 'KG to Pounds Conversion Chart',
      grid, grid.rows.findIndex(([key]) => key === answer?.key));
  } else get('detail').textContent = date?(answer?.detail??''):spaced(answer?.detail ?? '');
  clearTimeout(announce);
  if(!tick || !sameDay) announce = window.setTimeout(
    () =>
      (get('announcement').textContent = answer
        ? ounces ? [get('uk-label').textContent, ounces.main, ounces.american && 'US fluid ounce ' + ounces.american, ounces.note].join(' ')
        : id === 'bytes' ? [answer.main, get('detail').textContent, !get('limit-status').hidden ? get('limit-headline').textContent + ' ' + get('limit-subline').textContent : ''].filter(Boolean).join(' ')
        : id === 'megabytes' ? [get('result').dataset.value || answer.main, get('detail').textContent].filter(Boolean).join(' ')
        : answer.main + ' ' + (more && get('breakdown').hidden ? answer.detail.split('\n')[0] : answer.detail)
        : ''),
    300,
  );
  if(id==='gramCups')renderGramCups(values,gramsAnswer);
  else if(id==='mlCups')renderCups(values,cupAnswer);
  else if(kilosChart)kilosChart.render(values,stoneResult,followRange);
  else if (!date && id !== 'pounds' && id !== 'fluidOz' && id !== 'bytes' && id !== 'megabytes' && id !== 'terabytes' && id !== 'tbToGb' && id !== 'power' && id !== 'linear' && id !== 'knots' && id !== 'mpg' && id !== 'hebrew' && id !== 'freezing' && id !== 'exam' && id !== 'patio' && id !== 'hoursToDays' && id !== 'weeksBetween' && id !== 'daysToWeeks' && id !== 'graduation') document.querySelectorAll<HTMLTableRowElement>('tbody tr').forEach((row, i) => {
    if (
      answer?.key === (id === 'pints' ? row.cells[0].textContent : form.table.rows[i][0])
    )
      row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
  });
  if (id === 'pints')
    for (const b of buttons) {
      b.setAttribute(
        'aria-pressed',
        String(!!answer && !reverse && answer.key === b.textContent),
      );
      b.setAttribute(
        'aria-label',
        b.textContent + ' ' + values.standard + ' pints',
      );
    }
}
function sync() {
  if(id==='birthYear')input('asOf').value=values.asOf||'';
  if(id==='until')for(const key of ['birth-day','birth-month'])input(key).value=values[key]||'';
  for (const f of fields) input(f.id).value = values[f.id];
  render();
}
function reset() {
  date?.reset();
  if(id==='mlCups'||id==='gramCups'||id==='megabytes') root.querySelectorAll('details').forEach(d=>d.open=false);
  kilosChart?.reset();
  remembered='';generated=false;
  previous = undefined;
  if (more) showUnits(false);
  values = initial(form);
  if (id === 'terabytes') resetTerabytesDisclosures();
  if (id === 'tbToGb') resetTbToGbUI();
  if (id === 'power') resetPowerUI();
  if (id === 'knots') resetKnotsUI();
  if (id === 'mpg') resetMpgUI();
  if (id === 'freezing') resetFreezingUI();
  if (id === 'exam') resetExamUI();
  if (id === 'patio') resetPatioUI();
  if (id === 'hoursToDays') resetHoursToDaysUI();
  if (id === 'weeksBetween') {
    resetWeeksBetweenUI();
    lastDay = today(Date.now());
    values.amount = ukDate(lastDay);
    values.endDate = ukDate(shift(lastDay, 30));
    values.inclusive = 'no';
  }
  if (id === 'daysToWeeks') resetDaysToWeeksUI();
  if (id === 'graduation') resetGraduationUI();
  if (id === 'bytes') resetBytesUI();
  if (id === 'linear') {
    resetLinearUI();
    get('pieces').replaceChildren();
    for (const field of root.querySelectorAll<
      HTMLInputElement | HTMLSelectElement
    >('.runs input,.runs select')) {
      if (field instanceof HTMLSelectElement)
        field.selectedIndex = field.id === 'stockUnit' ? 1 : 0;
      else field.value = '';
    }
  }
  if (id === 'hebrew') {
    lastDay = today(Date.now());
    values.amount = ukDate(lastDay);
    resetHebrewTable();
  }
  if (id === 'until') {values.preset='midnight';values.amount = targetDate('midnight', Date.now());}
  sync();
}
bindTabs((mode) => {
  if (mode === values.mode) return;
  previous = undefined;
  if (id === 'hebrew' && answer?.swap) {
    if (mode === 'range' && answer.swap.year) values.year = answer.swap.year;
    if (mode === answer.swap.mode) Object.assign(values, answer.swap);
  }
  values.mode = mode;
  sync();
});
if (id === 'linear') setupRows(root);
if (get('negative'))
  get('negative').onclick = () => {
    const field = input(id === 'patio' ? 'amount' : 'freezer');
    field.value = /^[-−]/.test(field.value)
      ? field.value.slice(1)
      : '-' + field.value;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  };

if(id==='gramCups'||id==='fluidOz') for(const button of root.querySelectorAll<HTMLButtonElement>('[data-ingredient]')){
  button.onclick=()=>{
    input('ingredient').value=button.dataset.ingredient!;
    input('ingredient').dispatchEvent(new Event('input',{bubbles:true}));
  };
}
if (id === 'terabytes') bindTerabytesDisclosures();
if (id === 'tbToGb') bindTbToGbDisclosures();
if (id === 'power') bindPowerUI();
if (id === 'linear') bindLinearUI();
if (id === 'knots') bindKnotsUI();
if (id === 'mpg') bindMpgUI();
if (id === 'hebrew') bindHebrewUI((d) => {
  values.amount = input('amount').value = d;
  previous = undefined;
  render();
});
if (id === 'freezing') bindFreezingUI();
if (id === 'exam') bindExamUI();
if (id === 'patio') bindPatioUI();
if (id === 'hoursToDays') bindHoursToDaysUI();
if (id === 'weeksBetween') bindWeeksBetweenUI(
  (startUk, endUk, inclusive) => {
    if (startUk !== undefined) values.amount = input('amount').value = startUk;
    if (endUk !== undefined) values.endDate = input('endDate').value = endUk;
    if (inclusive !== undefined) values.inclusive = inclusive;
    previous = undefined;
    render();
  },
  () => swap?.click(),
);
if (id === 'daysToWeeks') bindDaysToWeeksUI(() => render());
if (id === 'graduation') bindGraduationUI(() => render());
if (id === 'bytes') bindBytesEvents((size, multiple) => {
  values.amount = input('amount').value = size.toLocaleString('en-GB');
  input('file').value = '';
  setBytesFileStatus(formatLoadedFileStatus(size, multiple));
  previous = undefined;
  render();
});
root.oninput = (e) => {
  const field = e.target as HTMLInputElement;
  if (id === 'bytes' && field.id === 'file') {
    const file = field.files?.[0];
    if (file) {
      values.amount = input('amount').value = file.size.toLocaleString('en-GB');
      setBytesFileStatus(formatLoadedFileStatus(file.size, field.files!.length > 1));
    }
    previous = undefined;
    render();
    return;
  }
  if (id === 'bytes' && field.id === 'amount') {
    input('file').value = '';
    setBytesFileStatus('');
  }
  if (id === 'bytes' && field.id === 'limit' && previous)
    previous.limit = field.value;
  else if (field.id === 'places' && previous) previous.places = field.value;
  else previous = undefined;
  if ((id === 'fluidOz' || id === 'pints') && field.id === 'amount') generated = false;
  if (id === 'linear' && field.id === 'unit') {
    convertPrimaryLinearUnit(values, field.value);
    values.unit = field.value;
    render();
    return;
  }
  values[field.id] = field.value;
  if(id==='birthYear'&&field.id==='amount'&&values.direction==='reverse'){
    generated=false;date?.example(false);remembered=field.value;
  }
  if (id === 'until' && field.id !== 'fold'){
    values.fold = input('fold').value = 'BST';
    if(field.id.startsWith('birth-'))values.amount=input('amount').value='';
    else values.preset='';
  }
  render(false,field.id!=='places');
};
get('reset').onclick = reset;
if (swap)
  swap.onclick = () => {
    if (id === 'fluidOz' || id === 'pints' || id === 'hoursToDays' || id === 'daysToWeeks') {
      if (answer?.swap) {
        generated = id === 'fluidOz' || id === 'pints';
        Object.assign(values, answer.swap);
        sync();
        return;
      }
    }
    if(id==='birthYear'){
      const reverse=values.direction==='reverse';
      if(reverse&&!generated)remembered=values.amount;
      const next={...values,...(answer?.swap??{direction:'forward',amount:''})};
      if(!reverse){
        generated=true;
        if(remembered){
          try{
            const test=form.calculate({...next,amount:remembered},Date.now());
            if(test.key===answer?.key && (!answer?.born||test.born===answer.born)){
              next.amount=remembered;generated=false;
            }
          }catch{ /* The reference date can precede the previous birth date. */ }
        }
      }
      date?.example(generated);
      const restore=reverse&&generated&&previous;
      previous=reverse?undefined:values;
      values=restore||next;
      sync();return;
    }
    if (id === 'bytes') {
      input('file').value = '';
      setBytesFileStatus('');
    }
    const old = values;
    values = previous ?? {
      ...values,
      ...(answer?.swap ?? { direction: 'forward', amount: '' }),
    };
    previous = previous ? undefined : old;
    sync();
  };
for (const b of buttons)
  b.onclick = () => {
    previous = undefined;
    if (id === 'fluidOz' || id === 'pints') generated = false;
    const key = b.dataset.preset!;
    if(id==='birthYear')date?.followAge();
    if(id==='until'){date!.selectEvent(key);return;}
    else if (id === 'exam') values.rate = key;
    else if (id === 'hoursToDays') { values.amount = key; values.extraHours = ''; }
    else if (id === 'daysToWeeks') { values.amount = key; values.extraDays = ''; }
    else if (id === 'graduation') { values.years = key; values.extraMonths = '0'; }
    else if (id === 'megabytes') {
      values.amount = values.direction === 'reverse' ? Number(key).toLocaleString('en-GB') : key;
    } else if (id === 'bytes') {
      input('file').value = '';
      setBytesFileStatus('');
      values.amount = Number(key).toLocaleString('en-GB');
    } else values.amount = key;
    sync();
  };
if(id==='birthDate'){
  for(const key of ['amount','month','year'])input(key).onblur=()=>{
    if(!answer&&(values.amount||values.month||values.year)&&!error.textContent && (key==='year'||(values.amount&&values.month))){
      error.hidden=false;error.textContent='Complete the day and month and use four digits for the optional year.';
    }
  };
}
if (id === 'birthday'||id==='birthDate')
  get('calendar').onclick = () => {
    if(lastDay!==today(Date.now()))render();
    if (!answer?.event) return;
    const link = document.createElement('a');
    link.href = URL.createObjectURL(
      new Blob([calendarFile(answer.event, Date.now(),id==='birthday'?'Half birthday':'Birthday')], {
        type: 'text/calendar',
      }),
    );
    link.download = id==='birthday'?'half-birthday.ics':'birthday.ics';
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 1000);
  };
async function copyResult(american = false) {
  if(date && (id==='until'||lastDay!==today(Date.now())))render(true);
  if (!answer) return;
  clear();
  const current = answer.main;
  const button = american ? get('us-copy') : copy;
  const value = american ? get('us-result').textContent! :
    answer.copy ?? (id === 'until' ? current + ' · ' + answer.detail : current);
  try {
    await navigator.clipboard.writeText(value);
    if (answer?.main !== current || (date && answer?.copy !== value)) return;
    button.classList.add('copied');
    get(american ? 'us-status' : 'status').textContent = id === 'megabytes' || id === 'tbToGb' ? 'Copied!' : 'Copied';
    feedback = window.setTimeout(clear, 2000);
  } catch {
    if(date && answer?.copy !== value)return;
    get('fallback').textContent = 'Select the result to copy it manually.';
  }
}
copy.onclick = () => copyResult();
if (id === 'fluidOz') get('us-copy').onclick = () => copyResult(true);
function initialise() {
  const fill = consume();
  reset();
  if (!fill) return;
  if (id === 'kilos') {
    values.mode = fill.amount.includes('.') ? 'decimal' : 'mixed';
    values.lb = '0';
  }
  values.amount = fill.amount;
  sync();
}
initialise();
root.disabled = false;
if(date){
 const tick=()=>{if(id==='until'||id==='birthDate'||lastDay!==today(Date.now()))render(true)};
 let interval=0;
 function resume(){
   clearInterval(interval);
   if(!document.hidden){tick();interval=window.setInterval(tick,1000)}
 }
 document.addEventListener('visibilitychange',resume);
 window.addEventListener('pageshow',resume);
 window.addEventListener('pagehide',()=>clearInterval(interval));
 resume();
}
if (id === 'hebrew')
  window.setInterval(() => {
    const current = today(Date.now());
    if (current === lastDay) return;
    if (values.mode === 'civil' && values.amount === ukDate(lastDay)) {
      values.amount = ukDate(current);
      previous = undefined;
      sync();
    }
    lastDay = current;
  }, 1000);
