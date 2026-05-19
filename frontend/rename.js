const fs = require('fs');
const path = require('path');

function walkDir(dir, callback) {
  fs.readdirSync(dir).forEach(f => {
    let dirPath = path.join(dir, f);
    let isDirectory = fs.statSync(dirPath).isDirectory();
    isDirectory ? walkDir(dirPath, callback) : callback(path.join(dir, f));
  });
}

const map = {
  'med-sage-light': 'mf-blue/10', // Instead of green, use light blue for secondary items
  'med-sage': 'mf-blue',
  'med-cream': 'mf-border',
  'med-white': 'mf-gray', // We use mf-gray for screens background
  'med-ink-muted': 'mf-text-muted',
  'med-ink': 'mf-ink',
  'btn-med': 'btn-mf',
  'animate-med-in': 'animate-fade-in'
};

walkDir('./src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.css')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    // Replace keys
    for (const [oldKey, newKey] of Object.entries(map)) {
      content = content.replace(new RegExp(oldKey, 'g'), newKey);
    }
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log('Updated: ' + filePath);
    }
  }
});
