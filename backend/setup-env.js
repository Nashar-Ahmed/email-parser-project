const fs = require('fs');
const path = require('path');

const envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=mongodb+srv://n8n_connection:KRfESdSxujtTrZsL@cluster0.4rtimue.mongodb.net/email-parser?retryWrites=true&w=majority&appName=Cluster0

# Google OAuth2.0 Configuration
GOOGLE_CLIENT_ID=185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_API_URL=http://localhost:5678/api/v1
N8N_API_KEY=your_n8n_api_key_here
N8N_HOST=http://localhost:5678
N8N_USERNAME=mostafizur.rahman@selisegroup.com
N8N_PASSWORD=3edcCDE#
N8N_AUTO_CREATE_GMAIL_CREDENTIALS=false

# Frontend URL
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# JWT Secret (for future use if needed)
JWT_SECRET=your_jwt_secret_here_change_in_production
`;

const envPath = path.join(__dirname, '.env');

fs.writeFileSync(envPath, envContent);
console.log('✅ .env file created successfully at:', envPath);
console.log('\n⚠️  IMPORTANT: Please update the following values in your .env file:');
console.log('   - N8N_API_KEY: Get this from your n8n instance settings');
console.log('   - JWT_SECRET: Generate a secure random string for production\n');

