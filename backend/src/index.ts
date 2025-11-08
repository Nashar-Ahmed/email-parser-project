import dotenv from 'dotenv';
import path from 'path';
import app from './app';
import connectDatabase from './config/database';

// Load environment variables
const envPath = path.resolve(__dirname, '..', '.env');
const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Error loading .env file:', result.error);
}

const PORT = process.env.PORT || 3000;

// Connect to MongoDB
connectDatabase()
  .then(() => {
    // Start server
    app.listen(PORT, () => {
      console.log(`
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   🚀 Gmail + n8n Automation Backend Server               ║
║                                                           ║
║   Server running on: http://localhost:${PORT}             ║
║   Environment: ${process.env.NODE_ENV || 'development'}                   ║
║   MongoDB: Connected ✅                                   ║
║   n8n Host: ${process.env.N8N_HOST || 'http://localhost:5678'}           ║
║                                                           ║
║   API Endpoints:                                          ║
║   - GET  /health                 - Health check          ║
║   - GET  /auth/google            - Start OAuth flow      ║
║   - GET  /auth/google/callback   - OAuth callback        ║
║   - POST /workflow/start         - Start workflow        ║
║   - POST /workflow/stop          - Stop workflow         ║
║   - GET  /workflow/status        - Get workflow status   ║
║   - GET  /emails                 - Get processed emails  ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
      `);
    });
  })
  .catch((error) => {
    console.error('Failed to start server:', error);
    process.exit(1);
  });

// Handle unhandled promise rejections
process.on('unhandledRejection', (reason: Error) => {
  console.error('Unhandled Rejection:', reason);
  process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (error: Error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});

