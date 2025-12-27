import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

const createDemoAccount = async () => {
  try {
    // Connect to MongoDB
    const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/vizdb';
    console.log('Connecting to MongoDB...');
    
    await mongoose.connect(mongoUri, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✓ Connected to MongoDB');

    // Check if demo user already exists
    const existingUser = await User.findOne({ email: 'demo@scicollab.com' });
    
    if (existingUser) {
      console.log('Demo account already exists!');
      console.log('\n=== DEMO ACCOUNT CREDENTIALS ===');
      console.log('Email: demo@scicollab.com');
      console.log('Password: Demo123!');
      console.log('================================\n');
      await mongoose.connection.close();
      return;
    }

    // Create demo user
    const demoUser = new User({
      name: 'Demo User',
      email: 'demo@scicollab.com',
      passwordHash: 'Demo123!' // Will be hashed by pre-save hook
    });

    await demoUser.save();

    console.log('✓ Demo account created successfully!\n');
    console.log('=== DEMO ACCOUNT CREDENTIALS ===');
    console.log('Email: demo@scicollab.com');
    console.log('Password: Demo123!');
    console.log('================================\n');
    console.log('You can now use these credentials to login!');

    await mongoose.connection.close();
    console.log('\n✓ Database connection closed');
    
  } catch (error) {
    console.error('Error creating demo account:', error.message);
    process.exit(1);
  }
};

createDemoAccount();
