// Test login with detailed debugging
import fetch from 'node-fetch';

async function testLoginDetailed() {
  console.log('🧪 Testing Ravi login with debugging...\n');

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
    
    console.log('📊 Response Status:', response.status);
    console.log('📊 Response Data:');
    console.log(JSON.stringify(data, null, 2));
    
    if (response.status === 200) {
      console.log('\n✅ LOGIN SUCCESSFUL!');
    } else {
      console.log('\n❌ LOGIN FAILED!');
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

testLoginDetailed();
