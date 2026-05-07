import type { Request, Response } from 'express';
import { googleDriveAuthService } from '../services/googleDriveAuthService';
import { evictStorageCache } from '../storage/storageFactory';

function getUserId(req: Request): string {
  const fromQuery = req.query['userId'];
  if (typeof fromQuery === 'string' && fromQuery.trim()) return fromQuery.trim();
  return 'local-dev';
}

function callbackHtml(message: string, success: boolean): string {
  const accent = success ? '#1f8b4c' : '#b42318';
  return `<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Dots Drive Connection</title>
    <style>
      body { font-family: Segoe UI, Arial, sans-serif; background: #0f172a; color: #e2e8f0; margin: 0; }
      .wrap { min-height: 100vh; display: grid; place-items: center; padding: 24px; }
      .card { width: min(560px, 92vw); background: #111827; border: 1px solid #334155; border-radius: 12px; padding: 20px; }
      h1 { margin: 0 0 8px; font-size: 20px; color: ${accent}; }
      p { margin: 0 0 12px; line-height: 1.5; }
      button { background: ${accent}; color: white; border: none; border-radius: 8px; padding: 10px 14px; cursor: pointer; }
    </style>
  </head>
  <body>
    <div class="wrap">
      <div class="card">
        <h1>${success ? 'Drive connected' : 'Drive connection failed'}</h1>
        <p>${message}</p>
        <button onclick="window.close()">Close</button>
      </div>
    </div>
  </body>
</html>`;
}

export const integrationController = {
  driveStatus: (req: Request, res: Response): void => {
    const userId = getUserId(req);
    res.json(googleDriveAuthService.getStatus(userId));
  },

  driveAuthUrl: (req: Request, res: Response): void => {
    const userId = getUserId(req);
    try {
      const url = googleDriveAuthService.createAuthUrl(userId);
      res.json({ url });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to build Google auth URL.';
      res.status(500).json({ error: message });
    }
  },

  driveCallback: async (req: Request, res: Response): Promise<void> => {
    const code = req.query['code'];
    const state = req.query['state'];

    if (typeof code !== 'string' || !code) {
      res.status(400).send(callbackHtml('Missing OAuth code. Try connecting again from the extension popup.', false));
      return;
    }

    try {
      const status = await googleDriveAuthService.completeAuth(
        code,
        typeof state === 'string' ? state : undefined
      );
      const accountText = status.email ? `Connected as ${status.email}.` : 'Connected successfully.';
      res.send(callbackHtml(`${accountText} Return to the extension popup and save your snapshot.`, true));
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unable to complete Google OAuth flow.';
      res.status(500).send(callbackHtml(message, false));
    }
  },

  driveDisconnect: (req: Request, res: Response): void => {
    const userId = getUserId(req);
    evictStorageCache(userId);
    res.json(googleDriveAuthService.disconnect(userId));
  },
};
