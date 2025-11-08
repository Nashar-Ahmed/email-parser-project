import { Request, Response, NextFunction } from 'express';

const processedCodes = new Set<string>();
const CODE_EXPIRY_MS = 15 * 60 * 1000; // 15 minutes

/**
 * Middleware to prevent duplicate OAuth code processing
 * Each OAuth authorization code can only be used once
 */
export function preventDuplicateOAuthCode(req: Request, res: Response, next: NextFunction) {
  const code = req.query.code as string;
  
  if (!code) {
    return next();
  }

  // Check if this code was already processed
  if (processedCodes.has(code)) {
    console.warn(`⚠️  Duplicate OAuth code detected: ${code.substring(0, 10)}...`);
    return res.status(400).json({
      success: false,
      message: 'This authorization code has already been processed',
      errorCode: 'DUPLICATE_CODE',
    });
  }

  // Mark code as processed
  processedCodes.add(code);
  console.log(`✅ OAuth code marked as processed: ${code.substring(0, 10)}...`);
  
  // Remove from set after expiry time
  setTimeout(() => {
    processedCodes.delete(code);
    console.log(`🗑️  OAuth code expired and removed: ${code.substring(0, 10)}...`);
  }, CODE_EXPIRY_MS);

  next();
}


