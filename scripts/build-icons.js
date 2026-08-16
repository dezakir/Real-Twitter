/**
 * Generates PNG icons for the Chrome extension in all required sizes:
 * 16x16, 32x32, 48x48, 128x128 px
 * Using pure Node.js uncompressed PNG generation
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const ICONS_DIR = path.join(__dirname, '..', 'icons');
if (!fs.existsSync(ICONS_DIR)) {
  fs.mkdirSync(ICONS_DIR, { recursive: true });
}

// Exact classic Twitter bird SVG path coordinates (24x24 viewBox)
const TWITTER_BIRD_PATH = "M23.643 4.937c-.835.37-1.732.62-2.675.733.962-.576 1.7-1.49 2.048-2.578-.9.534-1.897.922-2.958 1.13-.85-.904-2.06-1.47-3.4-1.47-2.572 0-4.658 2.086-4.658 4.66 0 .364.042.718.12 1.06-3.873-.195-7.304-2.05-9.602-4.868-.4.69-.63 1.49-.63 2.342 0 1.616.823 3.043 2.072 3.878-.764-.025-1.482-.234-2.11-.583v.06c0 2.257 1.605 4.14 3.737 4.568-.392.106-.803.162-1.227.162-.3 0-.593-.028-.877-.082.593 1.85 2.313 3.198 4.352 3.234-1.595 1.25-3.604 1.995-5.786 1.995-.376 0-.747-.022-1.112-.065 2.062 1.323 4.51 2.093 7.14 2.093 8.57 0 13.255-7.098 13.255-13.254 0-.2-.005-.402-.014-.602.91-.658 1.7-1.477 2.323-2.41z";

// Save the master SVG file
const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="#1DA1F2" width="100%" height="100%">
  <path d="${TWITTER_BIRD_PATH}"/>
</svg>`;

fs.writeFileSync(path.join(ICONS_DIR, 'twitter-bird.svg'), svgContent, 'utf8');
console.log('Saved icons/twitter-bird.svg');

/**
 * Creates a valid PNG buffer from an RGBA pixel array
 */
function createPng(width, height, rgbaBuffer) {
  // PNG signature
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(width, 0);
  ihdrData.writeUInt32BE(height, 4);
  ihdrData[8] = 8; // 8 bits per channel
  ihdrData[9] = 6; // RGBA color type
  ihdrData[10] = 0; // compression
  ihdrData[11] = 0; // filter
  ihdrData[12] = 0; // interlace
  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Raw IDAT scanlines
  const scanlineLength = width * 4;
  const rawIdat = Buffer.alloc(height * (scanlineLength + 1));
  for (let y = 0; y < height; y++) {
    const rowOffset = y * (scanlineLength + 1);
    rawIdat[rowOffset] = 0; // Filter type 0 (None)
    rgbaBuffer.copy(rawIdat, rowOffset + 1, y * scanlineLength, (y + 1) * scanlineLength);
  }

  const compressedIdat = zlib.deflateSync(rawIdat);
  const idatChunk = createChunk('IDAT', compressedIdat);

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = data.length;
  const buffer = Buffer.alloc(12 + length);
  buffer.writeUInt32BE(length, 0);
  buffer.write(type, 4, 4, 'ascii');
  data.copy(buffer, 8);

  const crc = crc32(buffer.subarray(4, 8 + length));
  buffer.writeUInt32BE(crc, 8 + length);
  return buffer;
}

// CRC32 table & calculation
const crcTable = [];
for (let n = 0; n < 256; n++) {
  let c = n;
  for (let k = 0; k < 8; k++) {
    c = ((c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1));
  }
  crcTable[n] = c >>> 0;
}

function crc32(buf) {
  let c = 0xFFFFFFFF;
  for (let i = 0; i < buf.length; i++) {
    c = crcTable[(c ^ buf[i]) & 0xFF] ^ (c >>> 8);
  }
  return (c ^ 0xFFFFFFFF) >>> 0;
}

/**
 * Procedurally render the Twitter bird logo onto an RGBA buffer with rounded badge background
 * Primary brand color: #1DA1F2 (r: 29, g: 161, b: 242)
 */
function renderTwitterIcon(size) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = size / 2;
  const cy = size / 2;
  const radius = size * 0.46;

  const br = 29, bg = 161, bb = 242;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;

      const dx = x - cx + 0.5;
      const dy = y - cy + 0.5;
      const dist = Math.sqrt(dx * dx + dy * dy);

      const edge = radius - dist;
      if (edge < -1) {
        rgba[idx] = 0;
        rgba[idx + 1] = 0;
        rgba[idx + 2] = 0;
        rgba[idx + 3] = 0;
        continue;
      }

      let alpha = 1;
      if (edge < 1) {
        alpha = Math.max(0, Math.min(1, (edge + 1) / 2));
      }

      let r = br;
      let g = bg;
      let b = bb;
      let a = Math.round(255 * alpha);

      const nx = dx / radius;
      const ny = dy / radius;

      const inBird = isInsideBirdShape(nx, ny);
      if (inBird > 0) {
        const birdAlpha = Math.min(1, Math.max(0, inBird));
        r = Math.round(r * (1 - birdAlpha) + 255 * birdAlpha);
        g = Math.round(g * (1 - birdAlpha) + 255 * birdAlpha);
        b = Math.round(b * (1 - birdAlpha) + 255 * birdAlpha);
      }

      rgba[idx] = r;
      rgba[idx + 1] = g;
      rgba[idx + 2] = b;
      rgba[idx + 3] = a;
    }
  }

  return rgba;
}

function isInsideBirdShape(nx, ny) {
  const x = nx * 1.15 + 0.04;
  const y = ny * 1.15 - 0.03;

  // Head circle: center (0.28, -0.42), radius ~0.26
  const headDist = Math.sqrt((x - 0.28) ** 2 + (y - -0.42) ** 2);
  if (headDist < 0.25) return (0.25 - headDist) * 10;

  // Beak
  if (x > 0.38 && x < 0.68 && y > -0.58 && y < -0.32) {
    if (y > -0.55 + (x - 0.38) * 0.4 && y < -0.36 - (x - 0.38) * 0.2) return 1;
  }

  // Body & chest oval
  const bodyDist = ((x - 0.05) ** 2) / 0.16 + ((y - 0.05) ** 2) / 0.14;
  if (bodyDist < 1.0) {
    if (!(x < -0.25 && y < -0.15)) {
      return (1.0 - bodyDist) * 8;
    }
  }

  // Wing curves
  const wing1 = ((x - -0.22) ** 2) / 0.12 + ((y - -0.28) ** 2) / 0.04;
  if (wing1 < 1.0 && x > -0.48 && y < -0.1) return (1.0 - wing1) * 8;

  const wing2 = ((x - -0.35) ** 2) / 0.11 + ((y - -0.12) ** 2) / 0.035;
  if (wing2 < 1.0 && x > -0.58 && y < 0.05) return (1.0 - wing2) * 8;

  const wing3 = ((x - -0.42) ** 2) / 0.10 + ((y - 0.06) ** 2) / 0.03;
  if (wing3 < 1.0 && x > -0.62 && y < 0.2) return (1.0 - wing3) * 8;

  // Tail
  const tail = ((x - -0.48) ** 2) / 0.08 + ((y - 0.28) ** 2) / 0.04;
  if (tail < 1.0 && x < -0.2 && y > 0.1) return (1.0 - tail) * 8;

  return 0;
}

// Generate standard icon sizes
const sizes = [16, 32, 48, 128];
sizes.forEach(size => {
  const rgbaBuffer = renderTwitterIcon(size);
  const pngBuffer = createPng(size, size, rgbaBuffer);
  const outputPath = path.join(ICONS_DIR, `icon${size}.png`);
  fs.writeFileSync(outputPath, pngBuffer);
  console.log(`Generated ${outputPath} (${size}x${size} px, ${pngBuffer.length} bytes)`);
});

console.log('All icons generated successfully!');
