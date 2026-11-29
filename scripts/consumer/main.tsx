import '@sereno-ds/tokens/tokens.css';
import '@sereno-ds/ui/styles.css';
import { createRoot } from 'react-dom/client';
import { Button, Card, Input, ThemeProvider } from '@sereno-ds/ui';

// A tiny app, only to be bundled by `vite build` in `scripts/consumer-smoke.mjs`: the entry points, the two stylesheets and the
// ESM files of the package must all be found and bundled by a real bundler.
createRoot(document.getElementById('root')!).render(
  <ThemeProvider>
    <Card>
      <Input label="Name" />
      <Button>Save</Button>
    </Card>
  </ThemeProvider>,
);
