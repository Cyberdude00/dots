import 'dotenv/config';
import app from './app';
import { validateEnv } from './config/validateEnv';

const PORT = process.env['PORT'] ?? 3000;

app.listen(PORT, () => {
  console.log(`[dots] Server running on http://localhost:${PORT}`);
  console.log(`[dots] ENV: ${process.env['NODE_ENV'] ?? 'development'}`);
  validateEnv();
});
