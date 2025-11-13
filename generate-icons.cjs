const fs = require('fs');
const { createCanvas } = require('canvas');

// Function to create an icon with text
function createIcon(size, filename) {
    const canvas = createCanvas(size, size);
    const ctx = canvas.getContext('2d');

    // Background gradient
    const gradient = ctx.createLinearGradient(0, 0, size, size);
    gradient.addColorStop(0, '#1e293b');
    gradient.addColorStop(1, '#0f172a');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);

    // Draw border
    ctx.strokeStyle = '#3b82f6';
    ctx.lineWidth = size * 0.05;
    ctx.strokeRect(size * 0.05, size * 0.05, size * 0.9, size * 0.9);

    // Draw "W" letter
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${size * 0.5}px Arial`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('W', size / 2, size / 2);

    // Save to file
    const buffer = canvas.toBuffer('image/png');
    fs.writeFileSync(`./public/${filename}`, buffer);
    console.log(`Created ${filename}`);
}

// Generate icons
createIcon(64, 'pwa-64x64.png');
createIcon(192, 'pwa-192x192.png');
createIcon(512, 'pwa-512x512.png');
createIcon(512, 'maskable-icon-512x512.png');

console.log('All icons generated successfully!');

