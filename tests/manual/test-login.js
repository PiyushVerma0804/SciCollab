import axios from 'axios';

const API_URL = 'http://localhost:5000/api';

async function testLogin() {
  console.log('🧪 Testing Login Functionality...\n');

  // Test 1: Register a test user
  console.log('1️⃣ Registering test user...');
  try {
    const registerResponse = await axios.post(`${API_URL}/auth/register`, {
      name: 'Test User',
      email: 'test@scicollab.com',
      password: 'Test123!'
    });
    console.log('✅ Registration successful:', registerResponse.data.message);
    console.log('   User:', registerResponse.data.data.user.email);
    console.log('   Token:', registerResponse.data.data.token.substring(0, 20) + '...\n');
  } catch (error) {
    if (error.response?.data?.message === 'User with this email already exists') {
      console.log('ℹ️  User already exists, continuing to login test...\n');
    } else {
      console.error('❌ Registration failed:', error.response?.data || error.message);
      return;
    }
  }

  // Test 2: Login with the test user
  console.log('2️⃣ Testing login...');
  try {
    const loginResponse = await axios.post(`${API_URL}/auth/login`, {
      email: 'test@scicollab.com',
      password: 'Test123!'
    });
    console.log('✅ Login successful:', loginResponse.data.message);
    console.log('   User:', loginResponse.data.data.user.email);
    console.log('   User ID:', loginResponse.data.data.user._id);
    console.log('   Token:', loginResponse.data.data.token.substring(0, 20) + '...\n');
  } catch (error) {
    console.error('❌ Login failed:', error.response?.data || error.message);
    console.log('\n📋 Troubleshooting steps:');
    console.log('   1. Check if backend is running (http://localhost:5000)');
    console.log('   2. Check MongoDB connection');
    console.log('   3. Verify user exists in database');
    console.log('   4. Check console for detailed error messages');
    return;
  }

  // Test 3: Try wrong password
  console.log('3️⃣ Testing wrong password...');
  try {
    await axios.post(`${API_URL}/auth/login`, {
      email: 'test@scicollab.com',
      password: 'WrongPassword123'
    });
    console.log('❌ Should have failed with wrong password!');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Correctly rejected wrong password\n');
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }

  // Test 4: Try non-existent user
  console.log('4️⃣ Testing non-existent user...');
  try {
    await axios.post(`${API_URL}/auth/login`, {
      email: 'nonexistent@test.com',
      password: 'Test123!'
    });
    console.log('❌ Should have failed with non-existent user!');
  } catch (error) {
    if (error.response?.status === 401) {
      console.log('✅ Correctly rejected non-existent user\n');
    } else {
      console.error('❌ Unexpected error:', error.response?.data || error.message);
    }
  }

  console.log('✅ All login tests completed!\n');
  console.log('📱 Try logging in to the app with:');
  console.log('   Email: test@scicollab.com');
  console.log('   Password: Test123!');
}

testLogin().catch(console.error);
