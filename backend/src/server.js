import 'dotenv/config';

import { createApp } from './app.js';
import { claudeEnabled } from './providers/claude.js';

const port = Number(process.env.PORT) || 4000;

// 0.0.0.0 para que el celular pueda conectarse desde la misma red Wi-Fi.
createApp().listen(port, '0.0.0.0', () => {
  console.log(`Fluent Path API en http://localhost:${port}`);
  console.log(claudeEnabled() ? 'Motor: Claude (IA)' : 'Motor: corrector gratuito (agrega ANTHROPIC_API_KEY para usar la IA)');
});
