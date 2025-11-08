import { Request, Response, NextFunction } from 'express';
import AIPrompt from '../models/AIPrompt';

export class PromptController {
  /**
   * Create a new AI prompt
   */
  async createPrompt(req: Request, res: Response, next: NextFunction) {
    try {
      const { userEmail, name, prompt, description, isDefault } = req.body;
      
      if (!userEmail || !name || !prompt) {
        return res.status(400).json({
          success: false,
          message: 'userEmail, name, and prompt are required',
        });
      }

      // If setting as default, unset other defaults
      if (isDefault) {
        await AIPrompt.updateMany(
          { userEmail, isDefault: true },
          { isDefault: false }
        );
      }

      const aiPrompt = await AIPrompt.create({
        userEmail,
        name,
        prompt,
        description,
        isDefault: isDefault || false,
        isActive: true,
      });

      res.status(201).json({
        success: true,
        message: 'AI prompt created successfully',
        data: aiPrompt,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get all prompts for a user
   */
  async getPrompts(req: Request, res: Response, next: NextFunction) {
    try {
      const { userEmail } = req.query;
      
      if (!userEmail) {
        return res.status(400).json({
          success: false,
          message: 'userEmail parameter is required',
        });
      }

      // Find prompts where isActive is true OR not set (for backward compatibility)
      const prompts = await AIPrompt.find({ 
        userEmail, 
        $or: [
          { isActive: true },
          { isActive: { $exists: false } }
        ]
      })
        .sort({ isDefault: -1, createdAt: -1 })
        .lean();

      console.log(`Found ${prompts.length} prompts for user: ${userEmail}`);

      res.json({
        success: true,
        data: prompts,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single prompt by ID
   */
  async getPromptById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { userEmail } = req.query;
      
      if (!userEmail) {
        return res.status(400).json({
          success: false,
          message: 'userEmail parameter is required',
        });
      }

      const prompt = await AIPrompt.findOne({
        _id: id,
        userEmail,
      }).lean();

      if (!prompt) {
        return res.status(404).json({
          success: false,
          message: 'Prompt not found',
        });
      }

      res.json({
        success: true,
        data: prompt,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update prompt
   */
  async updatePrompt(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { userEmail, name, prompt, description, isDefault, isActive } = req.body;
      
      if (!userEmail) {
        return res.status(400).json({
          success: false,
          message: 'userEmail is required',
        });
      }

      // If setting as default, unset other defaults
      if (isDefault) {
        await AIPrompt.updateMany(
          { userEmail, isDefault: true, _id: { $ne: id } },
          { isDefault: false }
        );
      }

      const updatedPrompt = await AIPrompt.findOneAndUpdate(
        { _id: id, userEmail },
        { name, prompt, description, isDefault, isActive },
        { new: true, runValidators: true }
      );

      if (!updatedPrompt) {
        return res.status(404).json({
          success: false,
          message: 'Prompt not found',
        });
      }

      res.json({
        success: true,
        message: 'Prompt updated successfully',
        data: updatedPrompt,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Delete prompt
   */
  async deletePrompt(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { userEmail } = req.body;
      
      if (!userEmail) {
        return res.status(400).json({
          success: false,
          message: 'userEmail is required',
        });
      }

      const deletedPrompt = await AIPrompt.findOneAndUpdate(
        { _id: id, userEmail },
        { isActive: false },
        { new: true }
      );

      if (!deletedPrompt) {
        return res.status(404).json({
          success: false,
          message: 'Prompt not found',
        });
      }

      res.json({
        success: true,
        message: 'Prompt deleted successfully',
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new PromptController();

