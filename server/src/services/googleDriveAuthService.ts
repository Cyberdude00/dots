import { google } from 'googleapis';

type DriveConnection = {
  tokens: Record<string, unknown>;
  email: string | null;
  connectedAt: string;
};

type DriveStatus = {
  configured: boolean;
  connected: boolean;
  userId: string;
  email: string | null;
  connectedAt: string | null;
};

const SCOPES = [
  'https://www.googleapis.com/auth/drive.file',
  'https://www.googleapis.com/auth/userinfo.email',
];

const connections = new Map<string, DriveConnection>();

function getConfig() {
  const clientId = process.env['GOOGLE_CLIENT_ID'];
  const clientSecret = process.env['GOOGLE_CLIENT_SECRET'];
  const redirectUri = process.env['GOOGLE_REDIRECT_URI'];
  return { clientId, clientSecret, redirectUri };
}

function createOauthClient() {
  const { clientId, clientSecret, redirectUri } = getConfig();
  if (!clientId || !clientSecret || !redirectUri) return null;
  return new google.auth.OAuth2(clientId, clientSecret, redirectUri);
}

function decodeState(rawState: string | undefined): { userId: string } {
  if (!rawState) return { userId: 'local-dev' };
  try {
    const decoded = Buffer.from(rawState, 'base64url').toString('utf8');
    const parsed = JSON.parse(decoded) as { userId?: string };
    return { userId: parsed.userId?.trim() || 'local-dev' };
  } catch {
    return { userId: 'local-dev' };
  }
}

export const googleDriveAuthService = {
  getStatus(userId: string): DriveStatus {
    const connection = connections.get(userId);
    const configured = Boolean(
      process.env['GOOGLE_CLIENT_ID'] &&
      process.env['GOOGLE_CLIENT_SECRET'] &&
      process.env['GOOGLE_REDIRECT_URI']
    );

    return {
      configured,
      connected: Boolean(connection),
      userId,
      email: connection?.email ?? null,
      connectedAt: connection?.connectedAt ?? null,
    };
  },

  createAuthUrl(userId: string): string {
    const oauth2 = createOauthClient();
    if (!oauth2) {
      throw new Error('Google Drive OAuth is not configured. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_REDIRECT_URI.');
    }

    const state = Buffer.from(JSON.stringify({ userId }), 'utf8').toString('base64url');

    return oauth2.generateAuthUrl({
      access_type: 'offline',
      prompt: 'consent',
      scope: SCOPES,
      state,
    });
  },

  async completeAuth(code: string, rawState: string | undefined): Promise<DriveStatus> {
    const oauth2 = createOauthClient();
    if (!oauth2) {
      throw new Error('Google Drive OAuth is not configured on the server.');
    }

    const { userId } = decodeState(rawState);
    const tokenResponse = await oauth2.getToken(code);
    oauth2.setCredentials(tokenResponse.tokens);

    let email: string | null = null;
    try {
      const oauth2Api = google.oauth2({ auth: oauth2, version: 'v2' });
      const profile = await oauth2Api.userinfo.get();
      email = profile.data.email ?? null;
    } catch {
      email = null;
    }

    connections.set(userId, {
      tokens: tokenResponse.tokens as Record<string, unknown>,
      email,
      connectedAt: new Date().toISOString(),
    });

    return this.getStatus(userId);
  },

  disconnect(userId: string): DriveStatus {
    connections.delete(userId);
    return this.getStatus(userId);
  },

  getTokens(userId: string): Record<string, unknown> | null {
    return connections.get(userId)?.tokens ?? null;
  },
};
