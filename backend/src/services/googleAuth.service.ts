import { google } from 'googleapis';
import UserCredentials from '../models/UserCredentials';

const SCOPES = [
  'https://www.googleapis.com/auth/gmail.readonly',
  'https://www.googleapis.com/auth/gmail.modify',
  'https://www.googleapis.com/auth/userinfo.email',
  'https://www.googleapis.com/auth/userinfo.profile',
];

export class GoogleAuthService {
  private oauth2Client;

  constructor() {
    // Initialize OAuth2 client with current environment variables
    const clientId = process.env.GOOGLE_CLIENT_ID;
    const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
    const redirectUri = process.env.GOOGLE_REDIRECT_URI;

    if (!clientId || !clientSecret || !redirectUri) {
      console.error('❌ Missing Google OAuth credentials:', {
        hasClientId: !!clientId,
        hasClientSecret: !!clientSecret,
        hasRedirectUri: !!redirectUri,
      });
      throw new Error('Google OAuth credentials not configured. Please check your .env file.');
    }

    this.oauth2Client = new google.auth.OAuth2(
      clientId,
      clientSecret,
      redirectUri
    );
  }

  /**
   * Generate authentication URL for OAuth2.0 flow
   */
  getAuthUrl(state?: string): string {
    return this.oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: SCOPES,
      prompt: 'consent', // Force consent to get refresh token
      state: state || '',
    });
  }

  /**
   * Exchange authorization code for tokens
   */
  async getTokensFromCode(code: string) {
    const { tokens } = await this.oauth2Client.getToken(code);
    return tokens;
  }

  /**
   * Get user info from Google
   */
  async getUserInfo(accessToken: string) {
    this.oauth2Client.setCredentials({ access_token: accessToken });
    const oauth2 = google.oauth2({ version: 'v2', auth: this.oauth2Client });
    const { data } = await oauth2.userinfo.get();
    return data;
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshAccessToken(refreshToken: string) {
    this.oauth2Client.setCredentials({ refresh_token: refreshToken });
    const { credentials } = await this.oauth2Client.refreshAccessToken();
    return credentials;
  }

  /**
   * Save or update user credentials in database
   */
  async saveUserCredentials(
    email: string,
    accessToken: string,
    refreshToken: string,
    expiryDate?: number,
    n8nGmailCredentialId?: string
  ) {
    const tokenExpiry = expiryDate ? new Date(expiryDate) : undefined;

    const updateData: any = {
      email,
      accessToken,
      refreshToken,
      tokenExpiry,
      scopes: SCOPES,
      isActive: true,
    };

    // Add n8n credential ID if provided
    if (n8nGmailCredentialId) {
      updateData['n8nCredentials.gmailCredentialId'] = n8nGmailCredentialId;
    }

    const userCredentials = await UserCredentials.findOneAndUpdate(
      { email },
      updateData,
      { upsert: true, new: true }
    );

    return userCredentials;
  }

  /**
   * Get valid access token for user (refresh if expired)
   */
  async getValidAccessToken(email: string): Promise<string> {
    const userCreds = await UserCredentials.findOne({ email, isActive: true });
    
    if (!userCreds) {
      throw new Error('User credentials not found');
    }

    // Check if token is expired or about to expire (5 minutes buffer)
    const now = new Date();
    const expiryThreshold = new Date(now.getTime() + 5 * 60 * 1000);

    if (userCreds.tokenExpiry && userCreds.tokenExpiry < expiryThreshold) {
      // Token expired or about to expire, refresh it
      const newTokens = await this.refreshAccessToken(userCreds.refreshToken);
      
      userCreds.accessToken = newTokens.access_token!;
      if (newTokens.refresh_token) {
        userCreds.refreshToken = newTokens.refresh_token;
      }
      if (newTokens.expiry_date) {
        userCreds.tokenExpiry = new Date(newTokens.expiry_date);
      }
      
      await userCreds.save();
      return newTokens.access_token!;
    }

    return userCreds.accessToken;
  }

  /**
   * Revoke user credentials
   */
  async revokeCredentials(email: string) {
    const userCreds = await UserCredentials.findOne({ email });
    
    if (userCreds) {
      // Revoke the token with Google
      try {
        await this.oauth2Client.revokeToken(userCreds.accessToken);
      } catch (error) {
        console.error('Error revoking token with Google:', error);
      }
      
      // Mark as inactive in database
      userCreds.isActive = false;
      await userCreds.save();
    }
  }
}

// Lazy initialization - create instance only when first accessed
let instance: GoogleAuthService | null = null;

export default {
  get instance(): GoogleAuthService {
    if (!instance) {
      instance = new GoogleAuthService();
    }
    return instance;
  },
};

