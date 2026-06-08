const sharp = require('sharp');
const fs = require('fs');
const path = require('path');

// GameLingo logo SVG - clean scalable vector
const logoBase = `<svg xmlns="http://www.w3.org/2000/svg" width="{size}" height="{size}" viewBox="0 0 192 192" fill="none">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="192" y2="192">
      <stop stop-color="#00d4ff"/>
      <stop offset="1" stop-color="#7c3aed"/>
    </linearGradient>
  </defs>
  <!-- Rounded rect background with gradient -->
  <rect width="192" height="192" rx="48" fill="url(#bg)"/>
  <!-- Outer circle (globe arcs) -->
  <path d="M48 96C48 69.5 69.5 48 96 48C122.5 48 144 69.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
  <path d="M48 96C48 122.5 69.5 144 96 144C122.5 144 144 122.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
  <!-- Inner eye -->
  <circle cx="96" cy="96" r="18" fill="white"/>
  <!-- Translation arcs (left and right) -->
  <path d="M60 72L78 90L60 108" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
  <path d="M132 72L114 90L132 108" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
</svg>`;

// Also create simpler versions for small sizes
function createSvg(size, isMaskable = false) {
  const logo = isMaskable ? 
    `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 192 192" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="192" y2="192">
          <stop stop-color="#00d4ff"/>
          <stop offset="1" stop-color="#7c3aed"/>
        </linearGradient>
      </defs>
      <rect width="192" height="192" rx="48" fill="url(#bg)"/>
      <path d="M48 96C48 69.5 69.5 48 96 48C122.5 48 144 69.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
      <path d="M48 96C48 122.5 69.5 144 96 144C122.5 144 144 122.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
      <circle cx="96" cy="96" r="18" fill="white"/>
    </svg>`
    : `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 192 192" fill="none">
      <defs>
        <linearGradient id="bg" x1="0" y1="0" x2="192" y2="192">
          <stop stop-color="#00d4ff"/>
          <stop offset="1" stop-color="#7c3aed"/>
        </linearGradient>
      </defs>
      <rect width="192" height="192" rx="48" fill="url(#bg)"/>
      <path d="M48 96C48 69.5 69.5 48 96 48C122.5 48 144 69.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
      <path d="M48 96C48 122.5 69.5 144 96 144C122.5 144 144 122.5 144 96" stroke="white" stroke-width="12" stroke-linecap="round"/>
      <circle cx="96" cy="96" r="18" fill="white"/>
      <path d="M60 72L78 90L60 108" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
      <path d="M132 72L114 90L132 108" stroke="white" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" opacity="0.8"/>
    </svg>`;
  return logo;
}

async function generateIcons() {
  const iconDir = path.join(process.cwd(), 'public', 'icons');
  
  // Ensure icons directory exists
  fs.mkdirSync(iconDir, { recursive: true });

  const sizes = [
    { size: 192, filename: 'icon-192x192.png' },
    { size: 512, filename: 'icon-512x512.png' },
    { size: 192, filename: 'icon-192x192-maskable.png', maskable: true },
    { size: 512, filename: 'icon-512x512-maskable.png', maskable: true },
  ];

  for (const { size, filename, maskable } of sizes) {
    const svgContent = createSvg(size, maskable);
    const outputPath = path.join(iconDir, filename);
    
    await sharp(Buffer.from(svgContent))
      .resize(size, size)
      .png()
      .toFile(outputPath);
    
    console.log(`Generated: ${filename} (${size}x${size})`);
  }

  // Also generate favicon (32x32)
  const faviconSvg = createSvg(32);
  await sharp(Buffer.from(faviconSvg))
    .resize(32, 32)
    .png()
    .toFile(path.join(process.cwd(), 'public', 'favicon.png'));
  console.log('Generated: favicon.png (32x32)');

  console.log('\nAll icons generated successfully!');
}

generateIcons().catch(err => {
  console.error('Error generating icons:', err);
  process.exit(1);
});