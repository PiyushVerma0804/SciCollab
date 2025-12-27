import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from './src/models/User.js';

dotenv.config();

const checkDemoUser = async () => {
  try {
    console.log('Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true
    });
    
    console.log('✓ Connected to MongoDB');
    
    // Check for demo user
    const demoUser = await User.findOne({ email: 'demo@scicollab.com' });
    
    if (!demoUser) {
      console.log('❌ Demo user not found');
      console.log('\nTo create a demo user, run: npm run seed-demo');
    } else {
      console.log('\n✅ Demo user found:');
      console.log(`Email: ${demoUser.email}`);
      console.log(`Name: ${demoUser.name}`);
      console.log(`Created At: ${demoUser.createdAt}`);
      console.log('\nTo reset the demo user, run: npm run seed-demo');
    }
    
    await mongoose.connection.close();
    console.log('\n✓ Database connection closed');
  } catch (error) {
    console.error('Error:', error);
    process.exit(1);
  }
};

checkDemoUser();
