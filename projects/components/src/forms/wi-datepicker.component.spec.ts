import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { By } from '@angular/platform-browser';
import { provideNativeDateAdapter } from '@spartan-ng/brain/date-time';

import { provideWiIcons } from '../../icon/src/public-api';
import { calendarOutline } from '../../icon/heroicons/src/calendar';
import { WiDatepickerComponent } from '../../forms/src/datepicker/wi-datepicker.component';
import type { WiDatepickerSize } from '../../forms/src/datepicker/wi-datepicker.types';
import {
  provideWiCalendarI18n,
  type WiCalendarI18n,
} from '../../forms/src/datepicker/wi-datepicker.i18n';

/** Opciones que usaba 1.1.0 para el texto por defecto del trigger. */
const DATE_OPTIONS: Intl.DateTimeFormatOptions = {
  year: 'numeric',
  month: 'short',
  day: 'numeric',
};
const DATE_TIME_OPTIONS: Intl.DateTimeFormatOptions = {
  ...DATE_OPTIONS,
  hour: '2-digit',
  minute: '2-digit',
};

/**
 * Simula un navegador en `browserLocale`: las llamadas sin locale
 * (`toLocale*String(undefined, …)`) resuelven a ese idioma, sea cual sea el
 * locale por defecto del runtime de tests (CI incluida).
 */
function simulateBrowserLocale(browserLocale: string): void {
  const nativeToLocaleDateString = Date.prototype.toLocaleDateString;
  const nativeToLocaleString = Date.prototype.toLocaleString;
  vi.spyOn(Date.prototype, 'toLocaleDateString').mockImplementation(function (
    this: Date,
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions,
  ) {
    return nativeToLocaleDateString.call(this, locales ?? browserLocale, options);
  });
  vi.spyOn(Date.prototype, 'toLocaleString').mockImplementation(function (
    this: Date,
    locales?: Intl.LocalesArgument,
    options?: Intl.DateTimeFormatOptions,
  ) {
    return nativeToLocaleString.call(this, locales ?? browserLocale, options);
  });
}

class ResizeObserverStub {
  observe(): void {
    /* no-op for jsdom */
  }
  unobserve(): void {
    /* no-op for jsdom */
  }
  disconnect(): void {
    /* no-op for jsdom */
  }
}

beforeAll(() => {
  Object.defineProperty(globalThis, 'ResizeObserver', {
    writable: true,
    configurable: true,
    value: ResizeObserverStub,
  });

  Object.defineProperty(Element.prototype, 'scrollIntoView', {
    writable: true,
    configurable: true,
    value: () => undefined,
  });
});

@Component({
  imports: [WiDatepickerComponent, ReactiveFormsModule],
  template: `<wi-datepicker [formControl]="control" ariaLabel="Fecha" [clearable]="clearable" />`,
})
class ReactiveHostComponent {
  readonly control = new FormControl<Date | null>(null);
  clearable = false;
}

describe('WiDatepickerComponent', () => {
  let fixture: ComponentFixture<WiDatepickerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WiDatepickerComponent, ReactiveHostComponent],
      providers: [
        provideNativeDateAdapter(),
        provideWiIcons({ calendar: { outline: calendarOutline } }),
        provideWiCalendarI18n({ firstDayOfWeek: () => 1 }),
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(WiDatepickerComponent);
    fixture.componentRef.setInput('ariaLabel', 'Fecha');
    fixture.detectChanges();
    await fixture.whenStable();
  });

  function trigger(): HTMLButtonElement {
    return fixture.nativeElement.querySelector('.wi-datepicker__trigger');
  }

  it('renders host and default trigger classes', () => {
    expect(fixture.nativeElement.classList.contains('wi-datepicker')).toBe(true);
    const btn = trigger();
    expect(btn).toBeTruthy();
    expect(btn.className).toContain('border-outline-variant');
    expect(btn.className).toContain('h-control-md');
    expect(btn.className).toContain('cursor-pointer');
    expect(btn.getAttribute('aria-label')).toBe('Fecha');
    expect(btn.disabled).toBe(false);
  });

  it('exposes a stable id for label association', () => {
    const btn = trigger();
    expect(btn.id).toMatch(/^wi-datepicker-\d+$/);
  });

  it('applies size classes', () => {
    const sizes: WiDatepickerSize[] = ['sm', 'md', 'lg'];
    const expected = ['h-control-sm', 'h-control-md', 'h-control-lg'];

    sizes.forEach((size, index) => {
      fixture.componentRef.setInput('size', size);
      fixture.detectChanges();
      expect(trigger().className).toContain(expected[index]);
    });
  });

  it('marks invalid and required on the trigger', () => {
    fixture.componentRef.setInput('invalid', true);
    fixture.componentRef.setInput('required', true);
    fixture.detectChanges();

    const btn = trigger();
    expect(btn.getAttribute('aria-invalid')).toBe('true');
    expect(btn.getAttribute('aria-required')).toBe('true');
  });

  it('disables the trigger when disabled', () => {
    fixture.componentRef.setInput('disabled', true);
    fixture.detectChanges();
    expect(trigger().disabled).toBe(true);
  });

  it('shows placeholder when empty and formatted value when set', () => {
    fixture.componentRef.setInput('placeholder', 'Elegir…');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('Elegir…');

    const date = new Date(2026, 6, 15);
    fixture.componentRef.setInput('value', date);
    fixture.componentRef.setInput('formatDate', (d: Date) => `D:${d.getDate()}`);
    fixture.detectChanges();
    expect(trigger().textContent).toContain('D:15');
  });

  it('uses displayFormat when formatDate is not set', () => {
    fixture.componentRef.setInput('value', new Date(2026, 8, 9));
    fixture.componentRef.setInput('displayFormat', 'YYYY/MM/DD');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('2026/09/09');
  });

  it('prefers formatDate over displayFormat', () => {
    fixture.componentRef.setInput('value', new Date(2026, 8, 9));
    fixture.componentRef.setInput('displayFormat', 'YYYY/MM/DD');
    fixture.componentRef.setInput('formatDate', () => 'custom');
    fixture.detectChanges();
    expect(trigger().textContent).toContain('custom');
  });

  it('commits value through the model and clears when clearable', async () => {
    fixture.componentRef.setInput('clearable', true);
    fixture.componentRef.setInput('value', new Date(2026, 0, 5));
    fixture.detectChanges();
    await fixture.whenStable();

    const clearBtn = fixture.nativeElement.querySelector(
      '.wi-datepicker__clear',
    ) as HTMLButtonElement;
    expect(clearBtn).toBeTruthy();
    clearBtn.click();
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
  });

  it('merges time into the selected date when showTime is enabled', () => {
    fixture.componentRef.setInput('showTime', true);
    fixture.componentRef.setInput('value', new Date(2026, 6, 20, 10, 0, 0, 0));
    fixture.componentRef.setInput('autoCloseOnSelect', false);
    fixture.detectChanges();

    trigger().click();
    fixture.detectChanges();

    const hourInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[0] as HTMLInputElement;
    const minuteInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[1] as HTMLInputElement;
    expect(hourInput).toBeTruthy();
    expect(minuteInput).toBeTruthy();

    hourInput.value = '14';
    minuteInput.value = '45';
    fixture.componentInstance['commitTimeFromInputs']();
    fixture.detectChanges();

    const value = fixture.componentInstance.value();
    expect(value).toBeTruthy();
    expect(value!.getFullYear()).toBe(2026);
    expect(value!.getMonth()).toBe(6);
    expect(value!.getDate()).toBe(20);
    expect(value!.getHours()).toBe(14);
    expect(value!.getMinutes()).toBe(45);
  });

  it('defaults time format labels from provideWiCalendarI18n', () => {
    fixture.componentRef.setInput('showTime', true);
    fixture.componentRef.setInput('value', new Date(2026, 6, 20, 10, 0, 0, 0));
    fixture.detectChanges();

    trigger().click();
    fixture.detectChanges();

    const hourInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[0] as HTMLInputElement;
    const minuteInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[1] as HTMLInputElement;
    expect(hourInput.placeholder).toBe('HH');
    expect(minuteInput.placeholder).toBe('MM');
    expect(hourInput.getAttribute('aria-label')).toBe('Hour');
    expect(minuteInput.getAttribute('aria-label')).toBe('Minute');
  });

  it('applies localized time format labels from provideWiCalendarI18n', async () => {
    TestBed.resetTestingModule();
    await TestBed.configureTestingModule({
      imports: [WiDatepickerComponent],
      providers: [
        provideNativeDateAdapter(),
        provideWiIcons({ calendar: { outline: calendarOutline } }),
        provideWiCalendarI18n({
          firstDayOfWeek: () => 1,
          hourPlaceholder: () => 'hh',
          minutePlaceholder: () => 'mm',
          hourAriaLabel: () => 'Hora',
          minuteAriaLabel: () => 'Minuto',
        }),
      ],
    }).compileComponents();

    const localized = TestBed.createComponent(WiDatepickerComponent);
    localized.componentRef.setInput('ariaLabel', 'Fecha');
    localized.componentRef.setInput('showTime', true);
    localized.componentRef.setInput('value', new Date(2026, 6, 20, 10, 0, 0, 0));
    localized.detectChanges();
    await localized.whenStable();

    const localizedTrigger = localized.nativeElement.querySelector(
      '.wi-datepicker__trigger',
    ) as HTMLButtonElement;
    localizedTrigger.click();
    localized.detectChanges();

    const hourInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[0] as HTMLInputElement;
    const minuteInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[1] as HTMLInputElement;
    expect(hourInput.placeholder).toBe('hh');
    expect(minuteInput.placeholder).toBe('mm');
    expect(hourInput.getAttribute('aria-label')).toBe('Hora');
    expect(minuteInput.getAttribute('aria-label')).toBe('Minuto');
  });

  it('commits time on Enter and closes the popover', () => {
    fixture.componentRef.setInput('showTime', true);
    fixture.componentRef.setInput('value', new Date(2026, 6, 20, 10, 0, 0, 0));
    fixture.componentRef.setInput('autoCloseOnSelect', false);
    fixture.detectChanges();

    trigger().click();
    fixture.detectChanges();
    expect(trigger().getAttribute('aria-expanded')).toBe('true');

    const hourInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[0] as HTMLInputElement;
    const minuteInput = document.querySelectorAll(
      '.wi-datepicker__time-input',
    )[1] as HTMLInputElement;
    hourInput.value = '08';
    minuteInput.value = '15';

    const enter = new KeyboardEvent('keydown', { key: 'Enter', bubbles: true });
    fixture.componentInstance['onTimeEnter'](enter);
    fixture.detectChanges();

    expect(fixture.componentInstance.value()!.getHours()).toBe(8);
    expect(fixture.componentInstance.value()!.getMinutes()).toBe(15);
    expect(trigger().getAttribute('aria-expanded')).toBe('false');
  });

  it('preserves existing time when selecting a new day with showTime', () => {
    fixture.componentRef.setInput('showTime', true);
    fixture.componentRef.setInput('value', new Date(2026, 6, 20, 9, 30, 0, 0));
    fixture.detectChanges();

    fixture.componentInstance['onCalendarDateChange'](new Date(2026, 6, 25));
    fixture.detectChanges();

    const value = fixture.componentInstance.value();
    expect(value!.getDate()).toBe(25);
    expect(value!.getHours()).toBe(9);
    expect(value!.getMinutes()).toBe(30);
  });

  it('commits the selected calendar day into value', () => {
    fixture.componentInstance['onCalendarDateChange'](new Date(2026, 6, 8, 15, 45, 0));
    fixture.detectChanges();

    const value = fixture.componentInstance.value();
    expect(value).toBeTruthy();
    expect(value!.getFullYear()).toBe(2026);
    expect(value!.getMonth()).toBe(6);
    expect(value!.getDate()).toBe(8);
    expect(value!.getHours()).toBe(0);
    expect(value!.getMinutes()).toBe(0);
    expect(fixture.componentInstance['calendarDate']()?.getDate()).toBe(8);
  });

  it('keeps calendarDate in sync with value for panel reopen', () => {
    const selected = new Date(2026, 6, 8, 0, 0, 0, 0);
    fixture.componentRef.setInput('value', selected);
    fixture.detectChanges();

    const calendarDate = fixture.componentInstance['calendarDate']();
    expect(calendarDate).toBeTruthy();
    expect(calendarDate!.getFullYear()).toBe(2026);
    expect(calendarDate!.getMonth()).toBe(6);
    expect(calendarDate!.getDate()).toBe(8);

    const focused = fixture.componentInstance['focusedDate']();
    expect(focused.getDate()).toBe(8);
    expect(focused.getMonth()).toBe(6);
  });

  it('does not clear value when Brain toggles off and clearable is false', () => {
    fixture.componentRef.setInput('value', new Date(2026, 6, 8));
    fixture.componentRef.setInput('clearable', false);
    fixture.detectChanges();

    fixture.componentInstance['onCalendarDateChange'](undefined);
    fixture.detectChanges();

    expect(fixture.componentInstance.value()?.getDate()).toBe(8);
    expect(fixture.componentInstance['calendarDate']()?.getDate()).toBe(8);
  });

  it('clears value when Brain toggles off and clearable is true', () => {
    fixture.componentRef.setInput('value', new Date(2026, 6, 8));
    fixture.componentRef.setInput('clearable', true);
    fixture.detectChanges();

    fixture.componentInstance['onCalendarDateChange'](undefined);
    fixture.detectChanges();

    expect(fixture.componentInstance.value()).toBeNull();
    expect(fixture.componentInstance['calendarDate']()).toBeUndefined();
  });

  it('applies selected-day Tailwind variants with data-[selected-single=true]', () => {
    expect(fixture.componentInstance['dayButtonClasses']).toContain(
      'data-[selected-single=true]:bg-primary',
    );
  });

  it('marks the selected day when the popover opens', async () => {
    fixture.componentRef.setInput('value', new Date(2026, 6, 9));
    fixture.componentRef.setInput('autoCloseOnSelect', false);
    fixture.detectChanges();
    await fixture.whenStable();

    trigger().click();
    fixture.detectChanges();
    await fixture.whenStable();
    // Overlay content may need a second turn for the sync effect.
    fixture.detectChanges();
    await fixture.whenStable();

    const selected = document.querySelector(
      '.wi-datepicker__day[data-selected-single="true"]',
    ) as HTMLButtonElement | null;
    expect(selected).toBeTruthy();
    expect(selected!.textContent?.trim()).toBe('9');
  });

  it('works with Reactive Forms ControlValueAccessor', async () => {
    const hostFixture = TestBed.createComponent(ReactiveHostComponent);
    hostFixture.detectChanges();
    await hostFixture.whenStable();

    const date = new Date(2026, 2, 3);
    hostFixture.componentInstance.control.setValue(date);
    hostFixture.detectChanges();

    const dp = hostFixture.debugElement.query(By.directive(WiDatepickerComponent))
      .componentInstance as WiDatepickerComponent;
    expect(dp.value()?.getTime()).toBe(date.getTime());

    hostFixture.componentInstance.clearable = true;
    hostFixture.detectChanges();
    dp.value.set(null);
    dp['onChange'](null);
    hostFixture.detectChanges();
    expect(hostFixture.componentInstance.control.value).toBeNull();
  });

  it('is SSR-safe on init (detectChanges without browser APIs)', () => {
    const local = TestBed.createComponent(WiDatepickerComponent);
    expect(() => local.detectChanges()).not.toThrow();
  });
});

describe('WiDatepickerComponent display locale (provideWiCalendarI18n.locale)', () => {
  const dec17 = new Date(2026, 11, 17);
  const dec17AtNineThirty = new Date(2026, 11, 17, 9, 30);

  beforeEach(() => {
    simulateBrowserLocale('es-ES');
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  async function createDatepicker(
    i18n: Partial<WiCalendarI18n>,
    inputs: Record<string, unknown>,
  ): Promise<ComponentFixture<WiDatepickerComponent>> {
    await TestBed.configureTestingModule({
      imports: [WiDatepickerComponent],
      providers: [
        provideNativeDateAdapter(),
        provideWiIcons({ calendar: { outline: calendarOutline } }),
        provideWiCalendarI18n({ firstDayOfWeek: () => 1, ...i18n }),
      ],
    }).compileComponents();

    const created = TestBed.createComponent(WiDatepickerComponent);
    created.componentRef.setInput('ariaLabel', 'Fecha');
    for (const [name, value] of Object.entries(inputs)) {
      created.componentRef.setInput(name, value);
    }
    created.detectChanges();
    await created.whenStable();
    return created;
  }

  function triggerText(target: ComponentFixture<WiDatepickerComponent>): string {
    const label = target.nativeElement.querySelector('.wi-datepicker__trigger > span');
    return (label?.textContent ?? '').trim();
  }

  it('writes the trigger text in the configured locale, not the browser one', async () => {
    const created = await createDatepicker({ locale: () => 'en-GB' }, { value: dec17 });
    expect(triggerText(created)).toBe('17 Dec 2026');
  });

  it('keeps the time with showTime and writes the month in the configured locale', async () => {
    const created = await createDatepicker(
      { locale: () => 'en-GB' },
      { showTime: true, value: dec17AtNineThirty },
    );
    expect(triggerText(created)).toBe('17 Dec 2026, 09:30');
  });

  it('without locale keeps the 1.1.0 output (browser language)', async () => {
    const created = await createDatepicker({}, { value: dec17 });
    expect(triggerText(created)).toBe(dec17.toLocaleDateString(undefined, DATE_OPTIONS));
    expect(triggerText(created)).toMatch(/^17 dic\.? 2026$/);

    created.componentRef.setInput('showTime', true);
    created.componentRef.setInput('value', dec17AtNineThirty);
    created.detectChanges();
    expect(triggerText(created)).toBe(
      dec17AtNineThirty.toLocaleString(undefined, DATE_TIME_OPTIONS),
    );
    expect(triggerText(created)).toContain('09:30');
  });

  it('gives displayFormat and formatDate precedence over locale', async () => {
    const created = await createDatepicker(
      { locale: () => 'en-GB' },
      { value: dec17, displayFormat: 'DD/MM/YYYY' },
    );
    expect(triggerText(created)).toBe('17/12/2026');

    created.componentRef.setInput('formatDate', (d: Date) => `custom ${d.getDate()}`);
    created.detectChanges();
    expect(triggerText(created)).toBe('custom 17');
  });

  it('switches language when the app locale signal changes, without recreating', async () => {
    const appLocale = signal('en-GB');
    const created = await createDatepicker({ locale: () => appLocale() }, { value: dec17 });
    expect(triggerText(created)).toBe('17 Dec 2026');

    appLocale.set('es-ES');
    created.detectChanges();
    expect(triggerText(created)).toMatch(/^17 dic\.? 2026$/);
  });

  it('falls back to the browser language when locale is not a valid BCP 47 tag', async () => {
    const created = await createDatepicker({ locale: () => 'es_ES' }, { value: dec17 });
    expect(triggerText(created)).toBe(dec17.toLocaleDateString(undefined, DATE_OPTIONS));
  });
});
