import { Request, Response, NextFunction } from 'express';
import EmailData from '../models/EmailData';

export class EmailController {
  /**
   * Get processed emails for a user
   */
  async getEmails(req: Request, res: Response, next: NextFunction) {
    try {
      const { 
        email, 
        page = 1, 
        limit = 20,
        status,
        senderEmail,
      } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter is required',
        });
      }

      const query: any = { userEmail: email };
      
      if (status) {
        query.status = status;
      }
      
      if (senderEmail) {
        query.senderEmail = senderEmail;
      }

      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

      const [emailsRaw, total] = await Promise.all([
        EmailData.find(query)
          .sort({ receivedAt: -1 })
          .skip(skip)
          .limit(parseInt(limit as string))
          .lean(),
        EmailData.countDocuments(query),
      ]);

      // Map senderEmail to senderAddress for frontend compatibility
      const emails = emailsRaw.map((email: any) => ({
        ...email,
        senderAddress: email.senderEmail || email.senderAddress || email.sender,
      }));

      res.json({
        success: true,
        data: {
          emails,
          pagination: {
            page: parseInt(page as string),
            limit: parseInt(limit as string),
            total,
            totalPages: Math.ceil(total / parseInt(limit as string)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get single email by ID
   */
  async getEmailById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const { email } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter is required',
        });
      }

      const emailData = await EmailData.findOne({
        _id: id,
        userEmail: email,
      }).lean();

      if (!emailData) {
        return res.status(404).json({
          success: false,
          message: 'Email not found',
        });
      }

      res.json({
        success: true,
        data: emailData,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get email statistics
   */
  async getEmailStats(req: Request, res: Response, next: NextFunction) {
    try {
      const { email } = req.query;
      
      if (!email) {
        return res.status(400).json({
          success: false,
          message: 'Email parameter is required',
        });
      }

      const stats = await EmailData.aggregate([
        { $match: { userEmail: email } },
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 },
          },
        },
      ]);

      const total = await EmailData.countDocuments({ userEmail: email });
      const lastProcessed = await EmailData.findOne({ userEmail: email })
        .sort({ processedAt: -1 })
        .select('processedAt subject')
        .lean();

      res.json({
        success: true,
        data: {
          total,
          byStatus: stats.reduce((acc, curr) => {
            acc[curr._id] = curr.count;
            return acc;
          }, {} as Record<string, number>),
          lastProcessed,
        },
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Search emails
   */
  async searchEmails(req: Request, res: Response, next: NextFunction) {
    try {
      const { email, query, page = 1, limit = 20 } = req.query;
      
      if (!email || !query) {
        return res.status(400).json({
          success: false,
          message: 'Email and query parameters are required',
        });
      }

      const searchQuery = {
        userEmail: email,
        $or: [
          { subject: { $regex: query, $options: 'i' } },
          { body: { $regex: query, $options: 'i' } },
          { sender: { $regex: query, $options: 'i' } },
          { senderEmail: { $regex: query, $options: 'i' } },
        ],
      };

      const skip = (parseInt(page as string) - 1) * parseInt(limit as string);

      const [emailsRaw, total] = await Promise.all([
        EmailData.find(searchQuery)
          .sort({ receivedAt: -1 })
          .skip(skip)
          .limit(parseInt(limit as string))
          .lean(),
        EmailData.countDocuments(searchQuery),
      ]);

      // Map senderEmail to senderAddress for frontend compatibility
      const emails = emailsRaw.map((email: any) => ({
        ...email,
        senderAddress: email.senderEmail || email.senderAddress || email.sender,
      }));

      res.json({
        success: true,
        data: {
          emails,
          pagination: {
            page: parseInt(page as string),
            limit: parseInt(limit as string),
            total,
            totalPages: Math.ceil(total / parseInt(limit as string)),
          },
        },
      });
    } catch (error) {
      next(error);
    }
  }
}

export default new EmailController();

