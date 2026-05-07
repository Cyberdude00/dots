/**
 * validateEnv.ts
 *
 * Runs at server startup. Warns about missing Google Drive credentials
 * so the developer knows exactly what needs to be set up.
 * Does NOT crash the server — Drive features are optional until Phase 2.
 */

type EnvVar = { key: string; description: string };

const REQUIRED_FOR_DRIVE: EnvVar[] = [
  { key: 'GOOGLE_CLIENT_ID',     description: 'Google OAuth client ID' },
  { key: 'GOOGLE_CLIENT_SECRET', description: 'Google OAuth client secret' },
  { key: 'GOOGLE_REDIRECT_URI',  description: 'OAuth redirect URI (must match Google Cloud Console)' },
];

export function validateEnv(): void {
  const missing = REQUIRED_FOR_DRIVE.filter(({ key }) => !process.env[key]);

  if (missing.length === 0) {
    console.log('[dots] ✓ Google Drive OAuth configured');
    return;
  }

  console.warn('[dots] ⚠  Google Drive OAuth NOT configured. Missing env vars:');
  missing.forEach(({ key, description }) => {
    console.warn(`       ${key.padEnd(26)} ← ${description}`);
  });
  console.warn('[dots]    See docs/GOOGLE_OAUTH_SETUP.md to set these up.');
}
