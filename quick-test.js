// Test current database state
import fetch from 'node-fetch';

async function quickTest() {
  console.log('🔍 Quick Login Test...\n');

  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'ravi@example.com',
      password: 'password123'
    })
  });

  console.log('Status:', response.status);
  console.log('Response:', await response.json());
}

quickTest();
