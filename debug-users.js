// Debug script to check mock database state
import fetch from 'node-fetch';

const BASE_URL = 'http://localhost:3000';

async function debugUsers() {
  console.log('🔍 Debugging Mock Database Users...\n');

  // Test what happens when we try to login with Ravi
  console.log('1️⃣ Testing Ravi login...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'ravi@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  }

  // Test with wrong password to see error difference
  console.log('\n2️⃣ Testing with wrong password...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'ravi@example.com',
        password: 'wrongpassword'
      })
    });

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  }

  // Test with non-existent user
  console.log('\n3️⃣ Testing with non-existent user...');
  try {
    const response = await fetch(`${BASE_URL}/api/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: 'nonexistent@example.com',
        password: 'password123'
      })
    });

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));

  } catch (error) {
    console.error('❌ Login test failed:', error.message);
  }
}

debugUsers().catch(console.error);
