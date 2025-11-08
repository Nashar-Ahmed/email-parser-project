import { Router } from 'express';
import authController from '../controllers/auth.controller';
import { preventDuplicateOAuthCode } from '../middleware/deduplication.middleware';

const router = Router();

/**
 * @route   GET /auth/google
 * @desc    Start Google OAuth2.0 flow
 * @access  Public
 */
router.get('/google', authController.startOAuth);

/**
 * @route   GET /auth/google/callback
 * @desc    Handle Google OAuth2.0 callback
 * @access  Public
 */
router.get(
  '/google/callback',
  preventDuplicateOAuthCode,
  authController.handleCallback
);

/**
 * @route   GET /auth/status
 * @desc    Get user credentials status
 * @access  Public
 * @query   email - User email
 */
router.get('/status', authController.getCredentialsStatus);

/**
 * @route   POST /auth/revoke
 * @desc    Revoke user credentials
 * @access  Public
 * @body    email - User email
 */
router.post('/revoke', authController.revokeCredentials);

/**
 * @route   POST /auth/refresh
 * @desc    Refresh access token
 * @access  Public
 * @body    email - User email
 */
router.post('/refresh', authController.refreshToken);

/**
 * @route   GET /auth/connected-accounts
 * @desc    Get all connected Google accounts
 * @access  Public
 */
router.get('/connected-accounts', authController.getConnectedAccounts);

export default router;

