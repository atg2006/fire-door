const fs = require('node:fs');
const path = require('node:path');
const load = (name) => fs.readFileSync(path.join(__dirname, 'src', name), 'utf8');
const files = {
  '/*STYLES*/': 'style.css',
  '<!--BRAND-->': 'brand.svg',
  '/*ENGINE*/': 'engine.js',
  '/*ART*/': 'art.js',
  '/*APP*/': 'app.js',
};
let page = load('page.html');
for (const [token, name] of Object.entries(files)) page = page.replace(token, () => load(name));
fs.writeFileSync(path.join(__dirname, '打炮.html'), page);
