// Node.js test script for timeline logic
const calculateDueDate = (startDate, timelineDays) => {
    const start = new Date(startDate);
    const timeline = parseInt(timelineDays) || 5;

    let workingDaysAdded = 0;
    let targetDate = new Date(start);

    while (workingDaysAdded < timeline) {
        targetDate.setDate(targetDate.getDate() + 1);
        if (targetDate.getDay() !== 0 && targetDate.getDay() !== 6) {
            workingDaysAdded++;
        }
    }

    return targetDate;
};

const testCases = [
    {
        name: 'Friday to next week (4 days)',
        start: '2026-02-06T10:00:00Z', // Friday
        days: 4,
        expected: '2026-02-12T10:00:00Z' // Thursday
    },
    {
        name: 'Saturday start (4 days)',
        start: '2026-02-07T10:00:00Z', // Saturday
        days: 4,
        expected: '2026-02-12T10:00:00Z' // Thursday
    },
    {
        name: 'Sunday start (4 days)',
        start: '2026-02-08T10:00:00Z', // Sunday
        days: 4,
        expected: '2026-02-12T10:00:00Z' // Thursday
    },
    {
        name: 'Monday start (4 days)',
        start: '2026-02-09T10:00:00Z', // Monday
        days: 4,
        expected: '2026-02-13T10:00:00Z' // Friday
    },
    {
        name: 'Long period (10 days)',
        start: '2026-02-06T10:00:00Z', // Friday Feb 6
        days: 10,
        expected: '2026-02-20T10:00:00Z' // Friday Feb 20 (exactly 2 weeks)
    }
];

console.log('--- Timeline Logic Verification ---');
testCases.forEach(tc => {
    const result = calculateDueDate(tc.start, tc.days);
    const resultStr = result.toISOString();
    const passed = resultStr.substring(0, 19) === tc.expected.substring(0, 19);
    console.log(`[${passed ? 'PASS' : 'FAIL'}] ${tc.name}`);
    if (!passed) {
        console.log(`   Start:    ${tc.start}`);
        console.log(`   Expected: ${tc.expected}`);
        console.log(`   Actual:   ${resultStr}`);
    }
});
