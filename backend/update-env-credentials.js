const fs = require('fs');
const path = require('path');

// Your MongoDB credentials
const username = 'nashar_ahmed_130';
const password = '3edcCDE#';

// URL encode the password (# becomes %23)
const encodedPassword = encodeURIComponent(password);

// New MongoDB URI with your credentials
const newMongoURI = `mongodb+srv://${username}:${encodedPassword}@cluster0.4rtimue.mongodb.net/email-parser?retryWrites=true&w=majority&appName=Cluster0`;

console.log('🔧 Updating .env file with your MongoDB credentials...\n');

const envPath = path.join(__dirname, '.env');
const envContent = `# Server Configuration
PORT=5000
NODE_ENV=development

# MongoDB Configuration
MONGODB_URI=${newMongoURI}

# Google OAuth2.0 Configuration
GOOGLE_CLIENT_ID=185335138497-tdgusj0khed1pk2i32okkptq6t9auv66.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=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
GOOGLE_REDIRECT_URI=http://localhost:3000/auth/google/callback

# n8n Configuration
N8N_API_URL=http://localhost:5678/api/v1
N8N_API_KEY=your_n8n_api_key_here
N8N_HOST=http://localhost:5678

# Frontend URL
FRONTEND_URL=http://localhost:3000
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:3001

# JWT Secret (for future use if needed)
JWT_SECRET=your_jwt_secret_here_change_in_production
`;

fs.writeFileSync(envPath, envContent);

console.log('✅ .env file updated successfully!\n');
console.log('MongoDB Credentials:');
console.log('  Username:', username);
console.log('  Password: ********');
console.log('  Connection: cluster0.4rtimue.mongodb.net');
console.log('\n📋 Run this command to test connection:');
console.log('  node test-mongodb.js\n');


