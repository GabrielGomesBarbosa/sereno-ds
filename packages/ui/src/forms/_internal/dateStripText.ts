/** Every string the DateStrip says, per locale. The month names are the calendar's (`calendarText.ts`). */
export const DATE_STRIP_TEXT = {
  'pt-BR': {
    label: 'Escolha o dia',
    month: 'Ver o mês',
    wholeMonth: 'Mês inteiro',
    days: 'Voltar para os dias',
    previous: 'Dias anteriores',
    next: 'Próximos dias',
    today: 'Hoje',
    closed: 'Fechado',
    many: 'Vários horários',
    few: 'Poucos horários',
    none: 'sem horários',
    and: 'e',
    weekdays: ['Domingo', 'Segunda-feira', 'Terça-feira', 'Quarta-feira', 'Quinta-feira', 'Sexta-feira', 'Sábado'],
    weekdaysShort: ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'],
    date: (weekday: string, day: number, month: string) => `${weekday}, ${day} de ${month}`,
  },
  en: {
    label: 'Pick a day',
    month: 'See the month',
    wholeMonth: 'Whole month',
    days: 'Back to the days',
    previous: 'Previous days',
    next: 'Next days',
    today: 'Today',
    closed: 'Closed',
    many: 'Many times free',
    few: 'Few times free',
    none: 'no times free',
    and: 'and',
    weekdays: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    weekdaysShort: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    date: (weekday: string, day: number, month: string) => `${weekday}, ${day} ${month}`,
  },
} as const;

export type DateStripText = (typeof DATE_STRIP_TEXT)[keyof typeof DATE_STRIP_TEXT];
