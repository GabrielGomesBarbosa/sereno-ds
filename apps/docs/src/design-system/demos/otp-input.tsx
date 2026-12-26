'use client';

import { OtpInput } from '@sereno-ds/ui';
import * as React from 'react';
import { col } from './_shared';

const digitLabel = (index: number, total: number) => `Digit ${index} of ${total}`;

function OtpInputConfirm() {
  const [code, setCode] = React.useState('');
  const [error, setError] = React.useState<string>();
  const [done, setDone] = React.useState(false);
  return (
    <OtpInput
      label="Verification code"
      digitLabel={digitLabel}
      value={code}
      onChange={(next) => {
        setCode(next);
        setDone(false);
        if (next) setError(undefined);
      }}
      onComplete={(typed) => {
        if (typed === '123456') {
          setDone(true);
          return;
        }
        setCode('');
        setError('That code is not right.');
      }}
      error={error}
      hint={done ? 'Code confirmed.' : 'Try 123456.'}
      preserveHelperSpace
    />
  );
}

function OtpInputGrouped() {
  return <OtpInput label="Code" digitLabel={digitLabel} groupSize={3} hideLabel containerStyle={{ alignItems: 'center' }} />;
}

function OtpInputSizes() {
  return (
    <div style={col}>
      <OtpInput label="Small" digitLabel={digitLabel} size="sm" defaultValue="481516" />
      <OtpInput label="Medium" digitLabel={digitLabel} size="md" defaultValue="481516" />
      <OtpInput label="Large" digitLabel={digitLabel} size="lg" defaultValue="481516" />
      <OtpInput label="Extra large (default)" digitLabel={digitLabel} defaultValue="481516" />
    </div>
  );
}

function OtpInputStates() {
  return (
    <div style={col}>
      <OtpInput label="PIN from your app" digitLabel={digitLabel} required length={4} />
      <OtpInput label="Code" digitLabel={digitLabel} defaultValue="481516" error="That code expired." />
      <OtpInput label="Code" digitLabel={digitLabel} defaultValue="481516" disabled />
    </div>
  );
}

export const otpInputDemos = {
  confirm: OtpInputConfirm,
  grouped: OtpInputGrouped,
  sizes: OtpInputSizes,
  states: OtpInputStates,
};
