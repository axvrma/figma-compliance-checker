const fs = require('fs');
const path = require('path');

const distDir = path.join(__dirname, '..', 'dist');
const jsContent = fs.readFileSync(path.join(distDir, 'ui.tmp.js'), 'utf8');

const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Design Compliance Checker</title>
</head>
<body>
  <div id="root"></div>
  <script>
${jsContent}
  </script>
</body>
</html>`;

fs.writeFileSync(path.join(distDir, 'ui.html'), html);
fs.unlinkSync(path.join(distDir, 'ui.tmp.js'));

console.log('UI HTML generated with inlined JavaScript');
