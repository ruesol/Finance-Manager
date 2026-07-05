// Simple icon generator - creates base64 encoded PNG placeholders
// For production, use proper image generation tools

const fs = require('fs');
const path = require('path');

// Read SVG
const svgPath = path.join(__dirname, '../public/icon.svg');
const svg = fs.readFileSync(svgPath, 'utf8');

// Create simple HTML files that can be saved as PNG manually or used as-is
const sizes = [192, 512];

sizes.forEach(size => {
  const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { margin: 0; padding: 0; background: transparent; }
    svg { width: ${size}px; height: ${size}px; }
  </style>
</head>
<body>${svg}</body>
</html>`;
  
  const outputPath = path.join(__dirname, `../public/pwa-${size}x${size}.html`);
  fs.writeFileSync(outputPath, html);
  console.log(`Created ${outputPath}`);
});

// Copy SVG as PNG fallback
sizes.forEach(size => {
  const outputPath = path.join(__dirname, `../public/pwa-${size}x${size}.png`);
  fs.copyFileSync(svgPath, outputPath);
  console.log(`Created fallback ${outputPath}`);
});

console.log('\n✅ Icons generated!');
console.log('Note: For production, convert SVG to PNG using:');
console.log('  - Online tools like https://convertio.co/svg-png/');
console.log('  - ImageMagick: convert icon.svg -resize 192x192 pwa-192x192.png');
console.log('  - Or use the HTML files to screenshot at correct size');
