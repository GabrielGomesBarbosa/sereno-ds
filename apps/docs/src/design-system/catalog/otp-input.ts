import type { ComponentMeta } from '../catalog';
import { R } from './_shared';

export const otpInputMeta: ComponentMeta = {
  slug: 'otp-input',
  name: 'OtpInput',
  category: 'forms',
  summary: 'A one-time code, one box per digit, for a code sent by e-mail or SMS or shown by an authenticator app.',
  props: [
    R('label', 'string', 'Name of the whole field: the visible label and the name of the group.'),
    R('digitLabel', '(index: number, total: number) => string', 'Name of one box for screen readers, such as `Digit 3 of 6`. The component has no language of its own.'),
    R('value / defaultValue', 'string', 'Controlled / uncontrolled: the digits typed so far, left to right with no gaps. Anything else in it is ignored.'),
    R('onChange', '(value: string) => void', 'Fires with the digits on every change.'),
    R('onComplete', '(code: string) => void', 'Fires with the code when the person enters the last digit (typed, pasted or autofilled), so a form can confirm by itself. Not for a value set from outside, nor for a keystroke that leaves the code as it was.'),
    R('length', 'number', 'How many digits.', '6'),
    R('size', "'sm' | 'md' | 'lg' | 'xl'", 'The height and width of each box. `sm`, `md` and `lg` are the control heights of the other fields: `md` lines up with an `Input` and a `Button`.', "'xl'"),
    R('groupSize', 'number', 'Draws the boxes in groups of this many, with a dash between them. `0`, or the length or more, is one group.', '0'),
    R('hideLabel', 'boolean', 'Does not draw the label; it still names the group. For a screen whose title already says what to type.', 'false'),
    R('hint', 'string', 'Helper text. Replaced by `error` when present. A screen reader reads it with each box.'),
    R('error', 'string', 'Error message; also turns the borders red, marks every box invalid and describes it by the message.'),
    R('required', 'boolean', 'Adds the asterisk to the label and `aria-required` to the boxes. It does not switch on the browser\'s own validation.', 'false'),
    R('disabled', 'boolean', 'Every box.', 'false'),
    R('autoFocus', 'boolean', 'Focuses the first empty box when the field appears, also inside a `Dialog`.', 'false'),
    R('name', 'string', 'Submits the code under this name in a plain form.'),
    R('id', 'string', 'Of the first box; the `ref` is that box too.'),
    R('onBlur', 'React.FocusEventHandler', 'Fires when the focus leaves the field, not when it moves between its boxes.'),
    R('preserveHelperSpace', 'boolean', 'Reserve the hint/error row\'s height even with neither set.', 'false'),
    R('containerStyle', 'React.CSSProperties', 'Style of the outer wrapper. `{ alignItems: \'center\' }` centres the boxes.'),
  ],
  code: `<OtpInput
  label="Verification code"
  digitLabel={(i, n) => \`Digit \${i} of \${n}\`}
  value={code}
  onChange={setCode}
  onComplete={confirm}
/>`,
  examples: [
    {
      id: 'confirm',
      title: 'Confirm a code',
      description:
        'Type, or paste a whole code: the right one here is `123456`. With `onComplete` the form confirms by itself. A wrong code is emptied with an `error`, and the focus goes back to the first box.',
      code: `<OtpInput
  label="Verification code"
  digitLabel={digitLabel}
  value={code}
  onChange={setCode}
  onComplete={(typed) => {
    if (!isRight(typed)) {
      setCode('');
      setError('That code is not right.');
    }
  }}
  error={error}
  hint="Try 123456."
/>`,
    },
    {
      id: 'grouped',
      title: 'Groups, without a visible label',
      description: '`groupSize` reads a six-digit code as 123 456. `hideLabel` for a screen whose title already says what to type, and `containerStyle` to centre it there.',
      code: `<OtpInput
  label="Code"
  digitLabel={digitLabel}
  groupSize={3}
  hideLabel
  containerStyle={{ alignItems: 'center' }}
/>`,
    },
    {
      id: 'sizes',
      title: 'Sizes',
      description: '`xl` is the default. `sm`, `md` and `lg` are as tall as the other fields of the same size, for a form where the code is one field among others.',
      code: `<OtpInput label="Small" digitLabel={digitLabel} size="sm" />
<OtpInput label="Medium" digitLabel={digitLabel} size="md" />
<OtpInput label="Large" digitLabel={digitLabel} size="lg" />
<OtpInput label="Extra large" digitLabel={digitLabel} />`,
    },
    {
      id: 'states',
      title: 'Required, error and disabled',
      description: 'The same label, hint and error as the other fields. `length` sets how many boxes.',
      code: `<OtpInput label="Code" digitLabel={digitLabel} required length={4} />
<OtpInput label="Code" digitLabel={digitLabel} defaultValue="481516" error="That code expired." />
<OtpInput label="Code" digitLabel={digitLabel} defaultValue="481516" disabled />`,
    },
  ],
  guidelines: {
    do: [
      'Say where the code was sent, and offer to send it again, next to the field.',
      'Use `onComplete` to confirm without a button press, and keep the button for who reaches it another way.',
      'On a wrong code, empty the value and set `error`: the person starts again from the first box.',
    ],
    dont: ['A password: this shows what is typed.', 'A code with letters in it: the boxes take digits only.'],
  },
};
