import { Router } from 'express';
import emailController from '../controllers/email.controller';

const router = Router();

/**
 * @route   GET /emails
 * @desc    Get processed emails for a user
 * @access  Public
 * @query   email, page, limit, status, senderEmail
 */
router.get('/', emailController.getEmails);

/**
 * @route   GET /emails/:id
 * @desc    Get single email by ID
 * @access  Public
 * @query   email
 */
router.get('/:id', emailController.getEmailById);

/**
 * @route   GET /emails/stats
 * @desc    Get email statistics
 * @access  Public
 * @query   email
 */
router.get('/stats/summary', emailController.getEmailStats);

/**
 * @route   GET /emails/search
 * @desc    Search emails
 * @access  Public
 * @query   email, query, page, limit
 */
router.get('/search/query', emailController.searchEmails);

export default router;

