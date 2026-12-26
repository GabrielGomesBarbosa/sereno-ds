/** The built-in texts of `ColorPicker`. */

export interface ColorText {
  pick: string;
  panel: string;
  color: string;
  close: string;
  fillType: string;
  solid: string;
  gradient: string;
  area: string;
  areaValue: (s: number, v: number) => string;
  hue: string;
  opacity: string;
  eyeDropper: string;
  format: string;
  value: { hex: string; rgb: string; hsl: string };
  swatches: string;
  saved: string;
  add: string;
  addSwatch: string;
  gradientType: string;
  linear: string;
  radial: string;
  conic: string;
  angle: string;
  reverse: string;
  cssValue: string;
  stops: string;
  addStop: string;
  back: string;
  stop: (n: number) => string;
  stopPosition: (n: number) => string;
  stopColor: (n: number) => string;
  stopOpacity: (n: number) => string;
  editStop: (n: number) => string;
  removeStop: (n: number) => string;
  invalid: string;
  invalidAlpha: string;
  invalidGradient: string;
}

export const COLOR_TEXT: Record<'pt-BR' | 'en', ColorText> = {
  'pt-BR': {
    pick: 'Escolher cor',
    panel: 'Seletor de cor',
    color: 'Cor',
    close: 'Fechar',
    fillType: 'Tipo de preenchimento',
    solid: 'Sólido',
    gradient: 'Gradiente',
    area: 'Saturação e brilho',
    areaValue: (s, v) => `Saturação ${s}%, brilho ${v}%`,
    hue: 'Matiz',
    opacity: 'Opacidade',
    eyeDropper: 'Capturar uma cor da tela',
    format: 'Formato',
    value: { hex: 'Código HEX', rgb: 'Valor RGB', hsl: 'Valor HSL' },
    swatches: 'Cores prontas',
    saved: 'Salvas',
    add: 'Adicionar',
    addSwatch: 'Adicionar a cor atual',
    gradientType: 'Tipo de gradiente',
    linear: 'Linear',
    radial: 'Radial',
    conic: 'Angular',
    angle: 'Ângulo',
    reverse: 'Inverter as paradas',
    cssValue: 'Valor CSS',
    stops: 'Paradas',
    addStop: 'Adicionar parada',
    back: 'Voltar ao gradiente',
    stop: (n) => `Parada ${n}`,
    stopPosition: (n) => `Posição da parada ${n}`,
    stopColor: (n) => `Cor da parada ${n}`,
    stopOpacity: (n) => `Opacidade da parada ${n}`,
    editStop: (n) => `Editar a cor da parada ${n}`,
    removeStop: (n) => `Remover a parada ${n}`,
    invalid: 'Use 6 dígitos hexadecimais, como #0d9488',
    invalidAlpha: 'Use 6 ou 8 dígitos hexadecimais, como #0d9488',
    invalidGradient: 'Use uma cor hexadecimal ou um gradiente CSS',
  },
  en: {
    pick: 'Pick a color',
    panel: 'Color picker',
    color: 'Color',
    close: 'Close',
    fillType: 'Fill type',
    solid: 'Solid',
    gradient: 'Gradient',
    area: 'Saturation and brightness',
    areaValue: (s, v) => `Saturation ${s}%, brightness ${v}%`,
    hue: 'Hue',
    opacity: 'Opacity',
    eyeDropper: 'Pick a color from the screen',
    format: 'Format',
    value: { hex: 'Hex value', rgb: 'RGB value', hsl: 'HSL value' },
    swatches: 'Swatches',
    saved: 'Saved',
    add: 'Add',
    addSwatch: 'Add the current color',
    gradientType: 'Gradient type',
    linear: 'Linear',
    radial: 'Radial',
    conic: 'Angular',
    angle: 'Angle',
    reverse: 'Reverse the stops',
    cssValue: 'CSS value',
    stops: 'Stops',
    addStop: 'Add a stop',
    back: 'Back to the gradient',
    stop: (n) => `Stop ${n}`,
    stopPosition: (n) => `Position of stop ${n}`,
    stopColor: (n) => `Color of stop ${n}`,
    stopOpacity: (n) => `Opacity of stop ${n}`,
    editStop: (n) => `Edit the color of stop ${n}`,
    removeStop: (n) => `Remove stop ${n}`,
    invalid: 'Use 6 hex digits, such as #0d9488',
    invalidAlpha: 'Use 6 or 8 hex digits, such as #0d9488',
    invalidGradient: 'Use a hex color or a CSS gradient',
  },
};
