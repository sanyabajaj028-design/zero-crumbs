const fs = require('fs');
const path = require('path');
const fileContent = fs.readFileSync('c:/PIEMR/zero crumbs/frontend/src/App.jsx', 'utf-8');
const imports = [...fileContent.matchAll(/import\s+(?:{[^}]+}|[a-zA-Z0-9_]+)(?:\s+from)?\s+['"](.+)['"]/g)];

let missing = [];
imports.forEach(imp => {
  let relPath = imp[1];
  if (relPath && relPath.startsWith('.')) {
    let fullPath = path.join('c:/PIEMR/zero crumbs/frontend/src', relPath);
    // Check various React extensions natively
    if (!fs.existsSync(fullPath) && 
        !fs.existsSync(fullPath + '.jsx') && 
        !fs.existsSync(fullPath + '.js') && 
        !fs.existsSync(path.join(fullPath, 'index.jsx')) && 
        !fs.existsSync(path.join(fullPath, 'index.js'))) {
      missing.push(fullPath);
    }
  }
});

console.log('--- MISSING IMPORTS ---');
if (missing.length === 0) {
    console.log("No missing imported components found.");
} else {
    missing.forEach(m => console.log(m));
}
console.log('-----------------------');
