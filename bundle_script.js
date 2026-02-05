import fs from 'fs';
import path from 'path';

const files = [
    "eslint.config.js",
    "index.html",
    "package.json",
    "postcss.config.js",
    "src/App.css",
    "src/App.jsx",
    "src/components/LandingPage.jsx",
    "src/components/admin/AddCaseModal.jsx",
    "src/components/admin/AdminDashboard.jsx",
    "src/components/admin/BCCaseCard.jsx",
    "src/components/admin/BCCaseDetails.jsx",
    "src/components/admin/BCDashboard.jsx",
    "src/components/admin/BPCaseCard.jsx",
    "src/components/admin/BPCaseDetails.jsx",
    "src/components/admin/BPDashboard.jsx",
    "src/components/admin/CaseSummaryCards.jsx",
    "src/components/admin/ClientCards.jsx",
    "src/components/admin/DDCaseCard.jsx",
    "src/components/admin/DDCaseDetails.jsx",
    "src/components/admin/DDDashboard.jsx",
    "src/components/admin/StatsGraphs.jsx",
    "src/components/client/ClientDashboard.jsx",
    "src/context/CMSContext.jsx",
    "src/index.css",
    "src/main.jsx",
    "src/utils/simulation.js",
    "vite.config.js"
];

const outputFile = 'project_source_code.txt';
let content = '';

files.forEach(file => {
    try {
        const fileContent = fs.readFileSync(file, 'utf8');
        content += `================================================================================\n`;
        content += `FILE: ${file}\n`;
        content += `================================================================================\n`;
        content += fileContent + '\n\n';
        console.log(`Processed ${file}`);
    } catch (err) {
        console.error(`Error reading ${file}: ${err.message}`);
        content += `ERROR READING FILE: ${file}\n\n`;
    }
});

fs.writeFileSync(outputFile, content);
console.log(`Successfully bundled source code into ${outputFile}`);
