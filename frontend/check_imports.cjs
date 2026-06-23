const fs = require('fs');
const path = require('path');

const checkImports = (dir) => {
  const files = fs.readdirSync(dir);
  files.forEach(f => {
    const full = path.join(dir, f);
    if (fs.statSync(full).isDirectory()) {
      checkImports(full);
    } else if (/\.(jsx|js)$/.test(f)) {
      const content = fs.readFileSync(full, 'utf8');
      const imports = content.match(/import\s+.*?\s+from\s+['"].*?['"]/g);
      if (imports) {
        imports.forEach(imp => {
          const match = imp.match(/from\s+['"](.*?)['"]/);
          if (match) {
            let p = match[1];
            if (p.startsWith('.')) {
              const resolved = path.resolve(path.dirname(full), p);
              let ext = path.extname(resolved) ? '' : '.jsx';
              if (!fs.existsSync(resolved + ext)) {
                ext = '.js';
                if (!fs.existsSync(resolved + ext)) {
                  ext = '.css';
                  if (!fs.existsSync(resolved + ext)) {
                    ext = '/index.js';
                    if (!fs.existsSync(resolved + ext)) {
                      ext = '';
                    }
                  }
                }
              }
              const exactPath = resolved + ext;
              if (fs.existsSync(exactPath)) {
                const dirName = path.dirname(exactPath);
                const baseName = path.basename(exactPath);
                const realFiles = fs.readdirSync(dirName);
                if (!realFiles.includes(baseName)) {
                  console.log('CASE SENSITIVITY ERROR in', full, '->', p, '(Real:', baseName, ')');
                }
              } else {
                console.log('MISSING IMPORT in', full, '->', p);
              }
            }
          }
        });
      }
    }
  });
};

checkImports('e:/The Women Company/frontend/src');
