import mongoose from 'mongoose';
import dotenv from 'dotenv';

dotenv.config();

const MONGODB_URI = process.env.MONGODB_URI || '';

export const connectDatabase = async (): Promise<void> => {
  if (!MONGODB_URI) {
    console.error('❌ MONGODB_URI is not defined in environment variables!');
    console.error('Please check your .env file');
    process.exit(1);
  }

  console.log('🔄 Attempting to connect to MongoDB...');
  console.log('Connection string format:', MONGODB_URI.substring(0, 20) + '...');

  try {
    await mongoose.connect(MONGODB_URI, {
      maxPoolSize: 50,
      minPoolSize: 5,
      serverSelectionTimeoutMS: 30000, // 30 seconds
      socketTimeoutMS: 75000,
      connectTimeoutMS: 30000,
      maxIdleTimeMS: 60000,
      retryWrites: true,
      retryReads: true,
    });
    
    console.log('✅ MongoDB connected successfully');
    console.log('Database:', mongoose.connection.db.databaseName);
    console.log('Host:', mongoose.connection.host);
    
    mongoose.connection.on('error', (error) => {
      console.error('❌ MongoDB connection error:', error.message);
      if (error.message.includes('Could not connect to any servers')) {
        console.error('\n⚠️  IP WHITELIST ISSUE:');
        console.error('1. Go to https://cloud.mongodb.com/');
        console.error('2. Select your project');
        console.error('3. Click "Network Access"');
        console.error('4. Add your current IP address');
        console.error('5. Wait 1-2 minutes and restart backend\n');
      }
      if (error.message.includes('bad auth')) {
        console.error('\n⚠️  AUTHENTICATION ISSUE:');
        console.error('1. Check username and password in MONGODB_URI');
        console.error('2. Make sure password is URL-encoded');
        console.error('3. Verify user has read/write permissions\n');
      }
    });
    
    mongoose.connection.on('disconnected', () => {
      console.warn('⚠️  MongoDB disconnected - will attempt to reconnect');
    });
    
    mongoose.connection.on('reconnected', () => {
      console.log('✅ MongoDB reconnected successfully');
    });
    
    process.on('SIGINT', async () => {
      await mongoose.connection.close();
      console.log('MongoDB connection closed due to app termination');
      process.exit(0);
    });
  } catch (error: any) {
    console.error('\n❌ Failed to connect to MongoDB:');
    console.error('Error:', error.message);
    
    if (error.message.includes('Could not connect to any servers')) {
      console.error('\n🔧 SOLUTION:');
      console.error('Your IP address is not whitelisted in MongoDB Atlas.');
      console.error('\nSteps to fix:');
      console.error('1. Go to: https://cloud.mongodb.com/');
      console.error('2. Select your project');
      console.error('3. Click "Network Access" in the left menu');
      console.error('4. Click "Add IP Address"');
      console.error('5. Click "Add Current IP Address" button');
      console.error('6. Click "Confirm"');
      console.error('7. Wait 1-2 minutes');
      console.error('8. Restart this backend server\n');
    } else if (error.message.includes('bad auth')) {
      console.error('\n🔧 SOLUTION:');
      console.error('Username or password is incorrect.');
      console.error('\nSteps to fix:');
      console.error('1. Check MONGODB_URI in backend/.env file');
      console.error('2. Verify username and password are correct');
      console.error('3. If password has special characters, URL-encode them');
      console.error('4. Example: password "p@ss!" should be "p%40ss%21"\n');
    } else {
      console.error('\n🔧 Check:');
      console.error('1. MONGODB_URI in backend/.env file');
      console.error('2. Internet connection');
      console.error('3. MongoDB Atlas cluster is running\n');
    }
    
    process.exit(1);
  }
};

export default connectDatabase;

