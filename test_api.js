
const login = async () => {
    const res = await fetch('http://localhost:3000/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: 'admin@pmlafrica.com', password: 'admin123' })
    });
    if (res.ok) {
        return await res.json();
    }
    throw new Error('Login failed');
};

const fetchCases = async (token) => {
    const res = await fetch('http://localhost:3000/api/cases', {
        headers: { 'Authorization': `Bearer ${token}` }
    });
    if (res.ok) {
        return await res.json();
    }
    throw new Error('Fetch cases failed');
};

const run = async () => {
    try {
        const { token } = await login();
        console.log('Logged in, token received.');
        const cases = await fetchCases(token);
        console.log(`Fetched ${cases.length} cases.`);
        if (cases.length > 0) {
            console.log('First case structure:');
            console.log(JSON.stringify(cases[0], null, 2));

            const types = [...new Set(cases.map(c => c.type))];
            const caseTypes = [...new Set(cases.map(c => c.case_type))];
            console.log('\nUnique "type" values:');
            types.forEach(t => console.log(' - ' + t));
            console.log('Unique "case_type" values:');
            caseTypes.forEach(t => console.log(' - ' + t));
        }
    } catch (err) {
        console.error(err);
    }
};

run();
