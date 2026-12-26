import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const colorPickerMeta: ComponentMeta = {
  slug: 'color-picker',
  name: 'ColorPicker',
  category: 'forms',
  summary: 'A colour, with opacity and gradients when you ask for them. A text box with a swatch button that opens a saturation and brightness area, a hue slider, the value in HEX, RGB or HSL, saved colours and the eye dropper.',
  props: [
    R('label / hint / error / required', 'string / boolean', 'Same label contract as Input, including the `aria-invalid` / `aria-describedby` / `aria-required` wiring on the text box.'),
    R('value / defaultValue', 'string', 'Controlled / uncontrolled: `"#rrggbb"` (`#rgb` is read too), `"#rrggbbaa"` with `alpha`, a CSS gradient with `gradient`. `""` is nothing yet.'),
    R('onChange', '(value: string) => void', 'Fires in lower case as the colour is dragged, picked or typed, and with `""` when the text is emptied and left. A half typed colour fires nothing.'),
    R('alpha', 'boolean', 'Adds the opacity slider and box. A colour that is not opaque is `#rrggbbaa`; an opaque one stays `#rrggbb`.', 'false'),
    R('gradient', 'boolean', 'Adds the Gradient tab: linear, radial and angular, with stops and an angle. The value is then CSS, such as `linear-gradient(135deg, #7f56d9 0%, #432e73 100%)`, ready for `background`.', 'false'),
    R('swatches', '(string | { value, label })[]', 'Preset values under the picker: colours on the Solid tab, gradients on the Gradient one. Give a `label` so a screen reader says a name and not the code.'),
    R('onAddSwatch', '(value: string) => void', 'Turns the swatches into "Saved", with a button that hands the current value to the app. Storing it is up to the app: add it to `swatches`.'),
    R('inline', 'boolean', 'Draws the picker in the page, under the label, with no popover. The text box goes below it.', 'false'),
    R('size', "'sm' | 'md' | 'lg'", 'The height of the field. An inline picker does not use it.', "'md'"),
    R('disabled', 'boolean', '', 'false'),
    R('name', 'string', 'The `name` of the text box, for a plain form.'),
    R('onBlur', '(event) => void', "The text box lost the focus, after what was typed is applied: react-hook-form's `field.onBlur`."),
    R('locale', "'pt-BR' | 'en'", "The language of the built-in texts: the names of the controls and the message for text that is not a colour.", "'pt-BR'"),
    R('preserveHelperSpace', 'boolean', "Reserve the hint/error row's height even with neither set, see Input.", 'false'),
    R('id', 'string', 'The id of the text box, so an external `<label htmlFor>` can point at it. Generated when omitted.'),
    R('containerStyle', 'React.CSSProperties', 'Style of the outer wrapper that holds the label, the field and the hint or error line: use it for layout (a width, a margin, a grid cell).'),
  ],
  code: `<ColorPicker
  label="Brand colour"
  value={colour}
  onChange={setColour}
/>`,
  examples: [
    {
      id: 'complete',
      title: 'Gradients, opacity and saved colours',
      description:
        'On the Gradient tab: drag the two points anywhere on the preview (the one you leave alone stays put) or type the angle, press the bar to add a stop, drag it to move it or type its position, and press the square of a stop to edit its colour. The value is CSS, painted in the box next to the field. "Add" saves the current one in this page.',
      code: `<ColorPicker
  label="Cover"
  value={value}
  onChange={setValue}
  alpha
  gradient
  swatches={saved}
  onAddSwatch={(added) => setSaved((list) => [...list, added])}
  locale="en"
/>

<div style={{ background: value }} />`,
    },
    {
      id: 'basic',
      title: 'Basic',
      description:
        'Type the six digits or open the picker from the swatch. In the picker the arrows move the thumb of the area (ten times as far with Shift), Escape closes it, and the eye dropper shows in the browsers that have one. Shown with `locale="en"`: the default is pt-BR.',
      code: `<ColorPicker label="Brand colour" value={colour} onChange={setColour} locale="en" />`,
    },
    {
      id: 'swatches',
      title: 'Preset swatches',
      description: 'The colours an app already uses, one press away. They do not limit the value: the area and the text box stay.',
      code: `<ColorPicker
  label="Calendar colour"
  value={colour}
  onChange={setColour}
  swatches={[
    { value: '#4a55b4', label: 'Indigo' },
    { value: '#0d9488', label: 'Teal' },
  ]}
  locale="en"
/>`,
    },
    {
      id: 'inline',
      title: 'Inline',
      description: 'For a panel that is all about the colour, where opening a popover would be one press too many.',
      code: `<ColorPicker inline alpha gradient label="Accent" value={colour} onChange={setColour} locale="en" />`,
    },
    {
      id: 'states',
      title: 'Sizes and states',
      description: 'The three field heights, an error from the form, and a disabled field.',
      code: `<ColorPicker size="sm" label="Small" defaultValue="#0d9488" locale="en" />
<ColorPicker size="lg" label="Large" defaultValue="#7c3aed" locale="en" />
<ColorPicker label="Required" required error="Choose a colour." locale="en" />
<ColorPicker label="Disabled" disabled defaultValue="#475569" locale="en" />`,
    },
  ],
  guidelines: {
    do: [
      'Ask for `alpha` and `gradient` only where the app can use them: a brand colour of a theme has to be one opaque colour.',
      'Name the swatches: "Teal" says more than "#0d9488".',
      'Check the contrast of what you paint with the chosen colour: any colour can be picked. `fitTheme` of `@sereno-ds/tokens/theme` does it for a theme.',
      'Keep the text box: it is how an exact brand colour is pasted in.',
    ],
    dont: [
      'Don’t use it to choose among a few fixed categories: that is a group of radios, with a name on each.',
      'Don’t tell things apart by colour alone: say it with a word or an icon too.',
    ],
  },
};
