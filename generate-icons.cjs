const sharp = require('sharp');
const toIco = require('to-ico');
const fs = require('fs');
const path = require('path');

async function generateIcons() {
  const iconsDir = path.join(__dirname, 'src-tauri', 'icons');
  
  // Create a simple colored square as the base image
  const sizes = [16, 32, 48, 64, 128, 256];
  const pngBuffers = await Promise.all(
    sizes.map(size => 
      sharp({
        create: {
          width: size,
          height: size,
          channels: 4,
          background: { r: 66, g: 133, b: 244, alpha: 1 } // Blue color
        }
      })
      .composite([{
        input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}">
          <rect x="${size*0.2}" y="${size*0.2}" width="${size*0.6}" height="${size*0.15}" rx="${size*0.02}" fill="white"/>
          <rect x="${size*0.2}" y="${size*0.425}" width="${size*0.6}" height="${size*0.15}" rx="${size*0.02}" fill="white"/>
          <rect x="${size*0.2}" y="${size*0.65}" width="${size*0.6}" height="${size*0.15}" rx="${size*0.02}" fill="white"/>
        </svg>`),
        top: 0,
        left: 0,
        blend: 'over'
      }])
      .png()
      .toBuffer()
    )
  );

  // Generate ICO file
  const icoBuffer = await toIco(pngBuffers);
  fs.writeFileSync(path.join(iconsDir, 'icon.ico'), icoBuffer);
  fs.writeFileSync(path.join(iconsDir, 'tray.ico'), icoBuffer);
  
  // Also generate PNG for other uses
  const png256 = pngBuffers[pngBuffers.length - 1];
  fs.writeFileSync(path.join(iconsDir, 'icon.png'), png256);
  
  console.log('Icons generated successfully!');
}

generateIcons().catch(console.error);