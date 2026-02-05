// Quick test script to verify API endpoints
const API_BASE = 'http://localhost:5000/api';

async function testAPI() {
  try {
    console.log('Testing API endpoints...\n');

    // Test menu endpoint
    console.log('1. Testing menu endpoint:');
    const menuResponse = await fetch(`${API_BASE}/menu`);
    const menuData = await menuResponse.json();
    console.log(`   Found ${menuData.length} menu items`);
    console.log('   Sample item:', menuData[0]?.name || 'No items found');

    // Test contact endpoint
    console.log('\n2. Testing contact endpoint:');
    const contactResponse = await fetch(`${API_BASE}/contact`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Test User',
        email: 'test@example.com',
        message: 'This is a test message'
      })
    });
    const contactResult = await contactResponse.json();
    console.log('   Contact response:', contactResult.message);

    console.log('\n✅ API tests completed successfully!');

  } catch (error) {
    console.error('❌ API test failed:', error.message);
  }
}

// Run test if this script is executed directly
if (require.main === module) {
  testAPI();
}

module.exports = { testAPI };