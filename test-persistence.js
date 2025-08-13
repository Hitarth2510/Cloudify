// Test script to verify new user signup and login persistence
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function testUserPersistence() {
  console.log('🧪 Testing User Signup & Login Persistence...\n');

  // Test 1: Create a new user
  console.log('1️⃣ Creating new user...');
  const newUserEmail = `testuser${Date.now()}@example.com`;
  const newUserPassword = 'testpassword123';

  try {
    const signupResponse = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test User',
        email: newUserEmail,
        password: newUserPassword,
        company: 'Test Company',
        role: 'devops'
      })
    });

    const signupData = await signupResponse.json();
    console.log('Signup Status:', signupResponse.status);
    console.log('Signup Response:', JSON.stringify(signupData, null, 2));
    
    if (signupResponse.status !== 200) {
      console.error('❌ Signup failed!');
      return;
    }
    console.log('✅ User created successfully\n');

  } catch (error) {
    console.error('❌ Signup test failed:', error.message);
    return;
  }

  // Test 2: Try to login with the newly created user
  console.log('2️⃣ Attempting login with new user...');
  try {
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: newUserEmail,
        password: newUserPassword
      })
    });

    const loginData = await loginResponse.json();
    console.log('Login Status:', loginResponse.status);
    console.log('Login Response:', JSON.stringify(loginData, null, 2));
    
    if (loginResponse.status === 200) {
      console.log('✅ Login successful - User persistence working!');
    } else {
      console.log('❌ Login failed - User persistence NOT working!');
    }

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  }

  console.log('\n3️⃣ Testing existing mock user login...');
  try {
    const mockLoginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'ravi@example.com',
        password: 'password123'
      })
    });

    const mockLoginData = await mockLoginResponse.json();
    console.log('Mock User Login Status:', mockLoginResponse.status);
    console.log('Mock User Login Response:', JSON.stringify(mockLoginData, null, 2));
    
    if (mockLoginResponse.status === 200) {
      console.log('✅ Mock user login working');
    } else {
      console.log('❌ Mock user login failed');
    }

  } catch (error) {
    console.error('❌ Mock user login test failed:', error.message);
  }

  console.log('\n🎉 User persistence test completed!');
}

testUserPersistence().catch(console.error);
