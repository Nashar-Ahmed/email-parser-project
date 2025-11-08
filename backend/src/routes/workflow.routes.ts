import { Router } from 'express';
import workflowController from '../controllers/workflow.controller';

const router = Router();

/**
 * @route   POST /workflow/start
 * @desc    Start workflow for a user
 * @access  Public
 * @body    email - User email, aiPromptId (optional)
 */
router.post('/start', workflowController.startWorkflow);

/**
 * @route   POST /workflow/stop
 * @desc    Stop and delete workflow for a user
 * @access  Public
 * @body    email - User email
 */
router.post('/stop', workflowController.stopWorkflow);

/**
 * @route   GET /workflow/status
 * @desc    Get workflow status
 * @access  Public
 * @query   email - User email
 */
router.get('/status', workflowController.getWorkflowStatus);

/**
 * @route   GET /workflow/executions
 * @desc    Get workflow execution history
 * @access  Public
 * @query   email - User email, limit (optional)
 */
router.get('/executions', workflowController.getWorkflowExecutions);

/**
 * @route   POST /workflow/restart
 * @desc    Restart workflow (stop and start)
 * @access  Public
 * @body    email - User email, aiPromptId (optional)
 */
router.post('/restart', workflowController.restartWorkflow);

export default router;

