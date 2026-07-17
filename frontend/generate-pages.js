import fs from 'node:fs';
import path from 'node:path';

const pages = {
  Public: ['Home', 'About', 'Login', 'Register'],
  Restaurant: ['Dashboard', 'UploadFood', 'MyDonations', 'WasteAnalytics'],
  NGO: ['Dashboard', 'AvailableFood', 'AcceptedDonations'],
  Volunteer: ['Dashboard', 'Pickups', 'History'],
  Admin: ['Dashboard', 'Users', 'Donations', 'Reports'],
  Common: ['Map', 'ImpactDashboard', 'Profile', 'Notifications']
};

const basePath = path.join(process.cwd(), 'src', 'pages');

Object.entries(pages).forEach(([folder, components]) => {
  const folderPath = folder === 'Public' ? basePath : path.join(basePath, folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  components.forEach(comp => {
    const compPath = path.join(folderPath, comp);
    if (!fs.existsSync(compPath)) {
      fs.mkdirSync(compPath, { recursive: true });
    }
    const filePath = path.join(compPath, `${comp}.jsx`);
    const routeFolder = folder === 'Public' ? '' : folder + ' ';
    fs.writeFileSync(filePath, `export default function ${comp}() {\n  return (\n    <div className="p-4">\n      <h1 className="text-2xl font-bold">${routeFolder}${comp}</h1>\n    </div>\n  );\n}`);
  });
});
console.log('Folders created successfully');
