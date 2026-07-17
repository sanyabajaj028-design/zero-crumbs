const fs = require('fs');
const path = require('path');

const routesDir = path.join(process.cwd(), 'routes');
if (!fs.existsSync(routesDir)) {
  fs.mkdirSync(routesDir);
}

const routeFiles = [
  'authRoutes', 'restaurantRoutes', 'ngoRoutes', 'volunteerRoutes', 'adminRoutes'
];

routeFiles.forEach(file => {
  const code = `const express = require('express');\nconst router = express.Router();\n\nrouter.get('/', (req, res) => {\n  res.json({ message: '${file.replace('Routes', '')} API route' });\n});\n\nmodule.exports = router;\n`;
  fs.writeFileSync(path.join(routesDir, file + '.js'), code);
});
console.log('Backend routes created successfully.');
