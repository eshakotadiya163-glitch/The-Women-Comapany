const fetch = require('node-fetch') || global.fetch;

async function testFilterApi() {
  try {
    console.log('1. Testing GET /api/products?hairType=Dry Hair');
    const hairRes = await fetch('http://localhost:5000/api/products?hairType=Dry Hair');
    const hairData = await hairRes.json();
    console.log(`Found ${hairData.length} products for 'Dry Hair'`);

    console.log('\n2. Testing GET /api/products?skinType=Sensitive Skin');
    const skinRes = await fetch('http://localhost:5000/api/products?skinType=Sensitive Skin');
    const skinData = await skinRes.json();
    console.log(`Found ${skinData.length} products for 'Sensitive Skin'`);
    
    if (skinData.length > 0) {
      console.log('\nExample product JSON with compatibility fields:');
      const example = skinData[0];
      console.log(JSON.stringify({
        _id: example._id,
        name: example.name,
        category: example.category,
        hairCompatibility: example.hairCompatibility,
        skinCompatibility: example.skinCompatibility
      }, null, 2));
    }
  } catch (err) {
    console.error('Test failed:', err.message);
  }
}

testFilterApi();
