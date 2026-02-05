// Native fetch is available in Node 18+

const BASE_URL = 'http://localhost:3000/api';

async function testIsolation(username, expectedClient) {
    console.log(`\nTesting isolation for: ${username}`);

    // 1. Login
    const loginRes = await fetch(`${BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password: username.split('@')[0] }) // Assuming password is prefix for our tests
    });

    if (!loginRes.ok) {
        console.error(`Login failed for ${username}`);
        return;
    }

    const { token, client_name } = await loginRes.json();
    console.log(`Logged in as: ${username}. Client in token: ${client_name}`);

    // 2. Fetch Cases
    const casesRes = await fetch(`${BASE_URL}/cases`, {
        headers: { 'Authorization': `Bearer ${token}` }
    });

    const cases = await casesRes.json();
    console.log(`Fetched ${cases.length} cases.`);

    const mismatches = cases.filter(c => c.clientName !== expectedClient);
    if (mismatches.length > 0) {
        console.error(`❌ FAILURE: Found ${mismatches.length} cases not belonging to ${expectedClient}`);
        mismatches.forEach(m => console.log(`  - Unexpected case for: ${m.clientName}`));
    } else {
        console.log(`✅ SUCCESS: All ${cases.length} cases belong to ${expectedClient}`);
    }
}

async function runTests() {
    // Note: This assumes the passwords are 'audi', 'hannar', etc. based on my previous database audits.
    // Actually, I'll just check the DB for passwords if I need to, but I'll try the prefix first.
    // Hannar's password was 'hannar' in my check_db results.

    try {
        await testIsolation('hannar@cigna.com', 'Cigna Healthcare');
        await testIsolation('audi@scania.com', 'Scania CV AB');
        await testIsolation('mwaki@toyota.com', 'Toyota Motor Corporation');
    } catch (err) {
        console.error('Test script error:', err);
    }
}

runTests();
