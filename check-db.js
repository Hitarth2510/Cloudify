// Test database status
import fetch from 'node-fetch';

async function checkDatabase() {
  try {
    const response = await fetch('http://localhost:3000/api/debug/database');
    const data = await response.json();
    
    console.log('📊 Database Status:');
    console.log(JSON.stringify(data, null, 2));
    
  } catch (error) {
    console.error('❌ Failed to check database:', error.message);
  }
}

checkDatabase();
