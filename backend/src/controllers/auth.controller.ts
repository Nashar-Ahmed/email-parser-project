import { Request, Response, NextFunction } from 'express';
import googleAuthService from '../services/googleAuth.service';
import n8nService from '../services/n8n.service';
import UserCredentials from '../models/UserCredentials';

export class AuthController {
  /**
   * Initiate Google OAuth2.0 flow
   */
  async startOAuth(req: Request, res: Response, next: NextFunction) {
    try {
      const state = req.query.state as string;
      const authUrl = googleAuthService.instance.getAuthUrl(state);
      
      res.json({
        success: true,
        authUrl,
        message: 'Please visit the URL to authorize the application',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Handle OAuth callback
   */
  async handleCallback(req: Request, res: Response, next: NextFunction) {
    try {
      const code = req.query.code as string;
      
      if (!code) {
        return res.status(400).json({
          success: false,
          message: 'Authorization code not provided',
        });
      }

      // Log the code attempt (first 10 chars only for security)
      console.log(`🔐 Processing OAuth code: ${code.substring(0, 10)}...`);

      // Exchange code for tokens
      let tokens;
      try {
        tokens = await googleAuthService.instance.getTokensFromCode(code);
      } catch (tokenError: any) {
        // Handle invalid_grant specifically
        if (tokenError.message?.includes('invalid_grant') || tokenError.toString().includes('invalid_grant')) {
          console.error('❌ Invalid authorization code - already used or expired');
          return res.status(400).json({
            success: false,
            message: 'Authorization code expired or already used. Please try connecting again.',
            errorCode: 'INVALID_GRANT',
            details: 'Each authorization code can only be used once and expires after 10 minutes.',
          });
        }
        // Re-throw other errors
        throw tokenError;
      }
      
      if (!tokens.access_token || !tokens.refresh_token) {
        return res.status(400).json({
          success: false,
          message: 'Failed to obtain tokens',
        });
      }

      // Get user info
      const userInfo = await googleAuthService.instance.getUserInfo(tokens.access_token);
      
      if (!userInfo.email) {
        return res.status(400).json({
          success: false,
          message: 'Failed to obtain user email',
        });
      }

      // Try to create Gmail credential in n8n (non-blocking, can be disabled)
      let n8nCredentialId: string | undefined;
      let n8nCredentialCreated = false;
      
      const autoCreateCredentials = process.env.N8N_AUTO_CREATE_GMAIL_CREDENTIALS !== 'false';
      
      if (autoCreateCredentials) {
        console.log(`🔐 Attempting to create n8n Gmail credential for ${userInfo.email}...`);
        try {
          const n8nCredentialResult = await n8nService.createGmailCredentialAndStore(
            userInfo.email,
            tokens.access_token,
            tokens.refresh_token,
            tokens.expiry_date || undefined
          );
          n8nCredentialId = n8nCredentialResult.credentialId;
          n8nCredentialCreated = !n8nCredentialResult.wasReused;
          console.log(`✅ N8n credential ${n8nCredentialResult.wasReused ? 'reused' : 'created'}: ${n8nCredentialId}`);
        } catch (n8nError: any) {
          // N8n credential creation failed - continue with OAuth flow but log the error
          console.warn('⚠️  Failed to create n8n credential (non-blocking)');
          console.warn('    OAuth tokens will be saved. Manual Gmail credential will be used for workflows.');
        }
      } else {
        console.log(`ℹ️  Auto-create Gmail credentials disabled. Using manual credential for workflows.`);
      }

      // Save credentials (with or without n8n credential ID)
      const credentials = await googleAuthService.instance.saveUserCredentials(
        userInfo.email,
        tokens.access_token,
        tokens.refresh_token,
        tokens.expiry_date || undefined,
        n8nCredentialId
      );

      // Return success
      const responseData: any = {
        email: credentials.email,
        scopes: credentials.scopes,
        isActive: credentials.isActive,
      };

      // Add n8n credential info if available
      if (n8nCredentialId) {
        responseData.n8nCredentialId = n8nCredentialId;
        responseData.n8nCredentialCreated = n8nCredentialCreated;
      }

      res.json({
        success: true,
        message: 'Authentication successful',
        data: responseData,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user credentials status
   */
  async getCredentialsStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter required',
        });
      }

      const credentials = await UserCredentials.findOne({ 
        email: email as string,
        isActive: true,
      });

      if (!credentials) {
        return res.status(404).json({
          success: false,
          message: 'Credentials not found',
        });
      }

      res.json({
        success: true,
        data: {
          email: credentials.email,
          isActive: credentials.isActive,
          hasRefreshToken: !!credentials.refreshToken,
          workflowId: credentials.workflowId,
          createdAt: credentials.createdAt,
          updatedAt: credentials.updatedAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Revoke user credentials
   */
  async revokeCredentials(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      await googleAuthService.instance.revokeCredentials(email);

      res.json({
        success: true,
        message: 'Credentials revoked successfully',
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Refresh access token
   */
  async refreshToken(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.body;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email is required',
        });
      }

      const accessToken = await googleAuthService.instance.getValidAccessToken(email);

      res.json({
        success: true,
        message: 'Token refreshed successfully',
        data: {
          accessToken,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all connected Google accounts
   */
  async getConnectedAccounts(req: Request, res: Response, next: NextFunction) {
    try {
      const accounts = await UserCredentials.find({ isActive: true }, 'email isActive createdAt');

      res.json({
        success: true,
        data: accounts.map(acc => ({
          email: acc.email,
          isActive: acc.isActive,
          createdAt: acc.createdAt,
        })),
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new AuthController();

