/** Every string the calendar says, per locale. */
export const CALENDAR_TEXT = {
  'pt-BR': {
    dow: ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'],
    months: ['janeiro', 'fevereiro', 'março', 'abril', 'maio', 'junho', 'julho', 'agosto', 'setembro', 'outubro', 'novembro', 'dezembro'],
    monthsShort: ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'],
    prevMonth: 'Mês anterior',
    nextMonth: 'Próximo mês',
    prevYear: 'Ano anterior',
    prevYears: 'Anos anteriores',
    nextYear: 'Próximo ano',
    nextYears: 'Próximos anos',
    pickerLabel: 'Escolher mês e ano',
    marked: 'com marcador',
    rangeStart: 'início do período',
    rangeEnd: 'fim do período',
    inRange: 'no período',
  },
  en: {
    dow: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    months: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    monthsShort: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    prevMonth: 'Previous month',
    nextMonth: 'Next month',
    prevYear: 'Previous year',
    prevYears: 'Previous years',
    nextYear: 'Next year',
    nextYears: 'Next years',
    pickerLabel: 'Choose month and year',
    marked: 'marked',
    rangeStart: 'start of the range',
    rangeEnd: 'end of the range',
    inRange: 'in the range',
  },
} as const;

export type CalendarText = (typeof CALENDAR_TEXT)[keyof typeof CALENDAR_TEXT];
