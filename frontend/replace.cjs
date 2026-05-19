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
  'med-sage-light': 'mf-blue/10',
  'bg-med-sage': 'bg-mf-blue',
  'text-med-sage': 'text-mf-blue',
  'ring-med-sage': 'ring-mf-blue',
  'border-med-sage': 'border-mf-blue',
  'shadow-med-sage': 'shadow-mf-blue',
  'med-cream': 'mf-border',
  'bg-med-white': 'bg-mf-gray',
  'text-med-ink-muted': 'text-mf-text-muted',
  'text-med-ink': 'text-mf-ink',
  'btn-med': 'btn-mf',
  'animate-med-in': 'animate-fade-in'
};

walkDir('./src', function(filePath) {
  if (filePath.endsWith('.tsx') || filePath.endsWith('.css')) {
    let content = fs.readFileSync(filePath, 'utf8');
    let original = content;
    
    for (const [oldKey, newKey] of Object.entries(map)) {
      content = content.split(oldKey).join(newKey);
    }
    
    if (content !== original) {
      fs.writeFileSync(filePath, content);
      console.log('Updated: ' + filePath);
    }
  }
});
