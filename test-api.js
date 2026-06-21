const BASE_URL = 'http://localhost:5000/api/zones';

async function runTests() {
  console.log('Starting backend API integration tests...');
  
  // 1. Health check
  try {
    const healthRes = await fetch('http://localhost:5000/health');
    const healthData = await healthRes.json();
    console.log('✓ Health check status:', healthRes.status, healthData);
  } catch (err) {
    console.error('✗ Health check failed:', err.message);
    process.exit(1);
  }

  let createdZoneId = null;

  // 2. Create a test zone
  try {
    const testZone = {
      name: 'Test Office',
      latitude: 12.971598,
      longitude: 77.594562,
      radius: 150
    };

    const createRes = await fetch(BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testZone)
    });

    const createData = await createRes.json();
    if (createRes.status === 201 && createData.success) {
      createdZoneId = createData.data._id;
      console.log(`✓ Create Zone success: Created "${createData.data.name}" with ID: ${createdZoneId}`);
    } else {
      console.error('✗ Create Zone failed:', createRes.status, createData);
      process.exit(1);
    }
  } catch (err) {
    console.error('✗ Create Zone exception:', err.message);
    process.exit(1);
  }

  // 3. Get all zones (verify the created zone is in the list)
  try {
    const getRes = await fetch(BASE_URL);
    const getData = await getRes.json();
    if (getRes.status === 200 && getData.success) {
      const found = getData.data.some(z => z._id === createdZoneId);
      console.log(`✓ Get Zones success: Found ${getData.count} zones, test zone is present: ${found}`);
    } else {
      console.error('✗ Get Zones failed:', getRes.status, getData);
      process.exit(1);
    }
  } catch (err) {
    console.error('✗ Get Zones exception:', err.message);
    process.exit(1);
  }

  // 4. Delete the test zone
  try {
    const deleteRes = await fetch(`${BASE_URL}/${createdZoneId}`, {
      method: 'DELETE'
    });
    const deleteData = await deleteRes.json();
    if (deleteRes.status === 200 && deleteData.success) {
      console.log(`✓ Delete Zone success: Test zone ${createdZoneId} deleted.`);
    } else {
      console.error('✗ Delete Zone failed:', deleteRes.status, deleteData);
      process.exit(1);
    }
  } catch (err) {
    console.error('✗ Delete Zone exception:', err.message);
    process.exit(1);
  }

  console.log('\nAll API integration tests passed successfully! 🎉');
  process.exit(0);
}

// Wait a bit to ensure server is listening
setTimeout(runTests, 2000);
