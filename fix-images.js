const fs = require('fs');
const path = require('path');

const srcDir = path.join(__dirname, 'src');

function findFiles(dir, ext) {
  let results = [];
  const files = fs.readdirSync(dir);
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat.isDirectory() && !file.startsWith('.')) {
      results = results.concat(findFiles(filePath, ext));
    } else if (filePath.endsWith(ext)) {
      results.push(filePath);
    }
  });
  return results;
}

const jsxFiles = findFiles(srcDir, '.tsx').concat(findFiles(srcDir, '.jsx'));

jsxFiles.forEach(file => {
  let content = fs.readFileSync(file, 'utf8');
  
  // Find img tags without alt
  const imgRegex = /<img\s+([^>]*?)\/?\s*>/g;
  content = content.replace(imgRegex, (match, attrs) => {
    if (!attrs.includes('alt=')) {
      // Extract src to create default alt
      const srcMatch = attrs.match(/src=["']([^"']+)["']/);
      const srcName = srcMatch ? srcMatch[1].split('/').pop().replace(/\.[^/.]+$/, '') : 'Image';
      attrs = attrs.trim() + ` alt="${srcName}"`;
    }
    return `<img ${attrs} />`;
  });
  
  fs.writeFileSync(file, content);
  console.log(`✓ Fixed: ${file}`);
});

console.log('✅ All image alt attributes fixed!');