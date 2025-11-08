import { Router } from 'express';
import promptController from '../controllers/prompt.controller';

const router = Router();

/**
 * @route   POST /prompts
 * @desc    Create a new AI prompt
 * @access  Public
 * @body    userEmail, name, prompt, description, isDefault
 */
router.post('/', promptController.createPrompt);

/**
 * @route   GET /prompts
 * @desc    Get all prompts for a user
 * @access  Public
 * @query   userEmail
 */
router.get('/', promptController.getPrompts);

/**
 * @route   GET /prompts/:id
 * @desc    Get single prompt by ID
 * @access  Public
 * @query   userEmail
 */
router.get('/:id', promptController.getPromptById);

/**
 * @route   PUT /prompts/:id
 * @desc    Update prompt
 * @access  Public
 * @body    userEmail, name, prompt, description, isDefault, isActive
 */
router.put('/:id', promptController.updatePrompt);

/**
 * @route   DELETE /prompts/:id
 * @desc    Delete prompt (soft delete)
 * @access  Public
 * @body    userEmail
 */
router.delete('/:id', promptController.deletePrompt);

export default router;

