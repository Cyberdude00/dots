import 'dotenv/config';
import app from './app';

const PORT = process.env['PORT'] ?? 3000;

app.listen(PORT, () => {
  console.log(`[visual-git] Server running on http://localhost:${PORT}`);
  console.log(`[visual-git] ENV: ${process.env['NODE_ENV'] ?? 'development'}`);
});
