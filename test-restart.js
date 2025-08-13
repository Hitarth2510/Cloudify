// Test login after fresh restart
import fetch from 'node-fetch';

async function testAfterRestart() {
  console.log('🔍 Testing login after fresh restart...\n');

  try {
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

    const data = await response.json();
    console.log('Status:', response.status);
    console.log('Response:', JSON.stringify(data, null, 2));
    
    if (response.status === 200) {
      console.log('✅ Login working correctly!');
    } else {
      console.log('❌ Login still failing');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testAfterRestart();
