import { inject, InjectionToken, type Provider } from '@angular/core';
import { provideBrnCalendarI18n } from '@spartan-ng/brain/calendar';

import type { WiWeekday } from './wi-datepicker.types';

/** Etiquetas de los 12 meses (índice 0 = enero). */
export type WiMonthLabels = [
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
  string,
];

/**
 * Formato i18n de los campos de hora del datepicker (Wi; no se pasa a Spartan).
 */
export interface WiDatepickerTimeI18n {
  hourPlaceholder: () => string;
  minutePlaceholder: () => string;
  hourAriaLabel: () => string;
  minuteAriaLabel: () => string;
}

/**
 * Configuración de locale del calendario (inyectable desde la app).
 * No hardcodear copy de producto en la librería.
 *
 * Incluye formato de hora/minuto (`showTime`) e idioma del texto del trigger
 * (`locale`); la parte de calendario se reenvía a Spartan Brain y el resto
 * queda en tokens Wi.
 */
export interface WiCalendarI18n extends WiDatepickerTimeI18n {
  formatWeekdayName: (index: number) => string;
  formatHeader: (month: number, year: number) => string;
  formatYear: (year: number) => string;
  formatMonth: (month: number) => string;
  labelPrevious: () => string;
  labelNext: () => string;
  labelWeekday: (index: number) => string;
  months: () => WiMonthLabels;
  years: (startYear?: number, endYear?: number) => number[];
  firstDayOfWeek: () => WiWeekday;
  /**
   * Etiqueta BCP 47 (`'es-ES'`, `'en-GB'`, …) con la que `wi-datepicker` y
   * `wi-date-range` escriben la fecha en el trigger cuando no hay `formatDate`
   * ni `displayFormat`.
   *
   * - Sin `locale` (o con cadena vacía) se usa el idioma del navegador, como en 1.1.0.
   * - Una etiqueta que `Intl` no acepta (p. ej. `'es_ES'`) también cae al idioma del navegador.
   * - Se lee en cada render: si la función lee una señal, el texto cambia de
   *   idioma al cambiar esa señal, sin recargar. Si lee un valor que no es
   *   señal, el texto no se actualiza hasta el siguiente cambio de valor.
   */
  locale?: () => string;
}

const defaultTimeI18n: WiDatepickerTimeI18n = {
  hourPlaceholder: () => 'HH',
  minutePlaceholder: () => 'MM',
  hourAriaLabel: () => 'Hour',
  minuteAriaLabel: () => 'Minute',
};

/** Sin locale de app: `Intl` usa el idioma del navegador. */
const browserDisplayLocale = (): string | undefined => undefined;

const WI_DATEPICKER_TIME_I18N = new InjectionToken<WiDatepickerTimeI18n>('WI_DATEPICKER_TIME_I18N');

const WI_DATEPICKER_DISPLAY_LOCALE = new InjectionToken<() => string | undefined>(
  'WI_DATEPICKER_DISPLAY_LOCALE',
);

/**
 * Provee i18n del calendario, formato de hora e idioma del texto del trigger
 * para `wi-datepicker` / `wi-date-range` (y cualquier calendario Brain hijo).
 *
 * @example
 * ```ts
 * const lang = signal<'es' | 'en'>('es');
 *
 * provideWiCalendarI18n({
 *   firstDayOfWeek: () => 1,
 *   labelPrevious: () => 'Mes anterior',
 *   labelNext: () => 'Mes siguiente',
 *   hourPlaceholder: () => 'HH',
 *   minutePlaceholder: () => 'MM',
 *   hourAriaLabel: () => 'Hora',
 *   minuteAriaLabel: () => 'Minuto',
 *   // Texto del trigger: "17 dic 2026" / "17 Dec 2026". Lee una señal → cambia en caliente.
 *   locale: () => (lang() === 'es' ? 'es-ES' : 'en-GB'),
 * })
 * ```
 */
export function provideWiCalendarI18n(configuration?: Partial<WiCalendarI18n>): Provider[] {
  const {
    hourPlaceholder,
    minutePlaceholder,
    hourAriaLabel,
    minuteAriaLabel,
    locale,
    ...calendarConfig
  } = configuration ?? {};

  return [
    provideBrnCalendarI18n(calendarConfig),
    {
      provide: WI_DATEPICKER_TIME_I18N,
      useValue: {
        hourPlaceholder: hourPlaceholder ?? defaultTimeI18n.hourPlaceholder,
        minutePlaceholder: minutePlaceholder ?? defaultTimeI18n.minutePlaceholder,
        hourAriaLabel: hourAriaLabel ?? defaultTimeI18n.hourAriaLabel,
        minuteAriaLabel: minuteAriaLabel ?? defaultTimeI18n.minuteAriaLabel,
      } satisfies WiDatepickerTimeI18n,
    },
    {
      provide: WI_DATEPICKER_DISPLAY_LOCALE,
      useValue: locale ?? browserDisplayLocale,
    },
  ];
}

/** @internal */
export function injectWiDatepickerTimeI18n(): WiDatepickerTimeI18n {
  return inject(WI_DATEPICKER_TIME_I18N, { optional: true }) ?? defaultTimeI18n;
}

/**
 * @internal Idioma del texto del trigger (`locale` de `provideWiCalendarI18n`).
 * Devuelve `undefined` si la app no lo configura: `Intl` usa el del navegador.
 */
export function injectWiDatepickerDisplayLocale(): () => string | undefined {
  return inject(WI_DATEPICKER_DISPLAY_LOCALE, { optional: true }) ?? browserDisplayLocale;
}
