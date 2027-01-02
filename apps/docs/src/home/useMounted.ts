import * as React from 'react';

const never = () => () => {};

/** `true` in the browser only: for what reads the date, which the built page cannot know. */
export const useMounted = () => React.useSyncExternalStore(never, () => true, () => false);
