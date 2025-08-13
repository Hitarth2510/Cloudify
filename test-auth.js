// Quick test script to verify authentication endpoints
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function testAuth() {
  console.log('🧪 Testing CloudPilot AI Authentication...\n');

  // Test 1: Login with existing mock user
  console.log('1️⃣ Testing login with mock user...');
  try {
    const loginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'ravi@example.com',
        password: 'password123'
      })
    });

    const loginData = await loginResponse.json();
    console.log('Login Status:', loginResponse.status);
    console.log('Login Response:', JSON.stringify(loginData, null, 2));
    console.log('✅ Login test completed\n');

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  }

  // Test 2: Try to signup a new user
  console.log('2️⃣ Testing signup with new user...');
  try {
    const signupResponse = await fetch(`${BASE_URL}/api/auth/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        password: 'testpassword123',
        company: 'Test Company',
        role: 'devops'
      })
    });

    const signupData = await signupResponse.json();
    console.log('Signup Status:', signupResponse.status);
    console.log('Signup Response:', JSON.stringify(signupData, null, 2));
    console.log('✅ Signup test completed\n');

  } catch (error) {
    console.error('❌ Signup test failed:', error.message);
  }

  // Test 3: Test invalid login
  console.log('3️⃣ Testing invalid login...');
  try {
    const invalidLoginResponse = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'invalid@example.com',
        password: 'wrongpassword'
      })
    });

    const invalidLoginData = await invalidLoginResponse.json();
    console.log('Invalid Login Status:', invalidLoginResponse.status);
    console.log('Invalid Login Response:', JSON.stringify(invalidLoginData, null, 2));
    console.log('✅ Invalid login test completed\n');

  } catch (error) {
    console.error('❌ Invalid login test failed:', error.message);
  }

  console.log('🎉 All authentication tests completed!');
}

testAuth().catch(console.error);
