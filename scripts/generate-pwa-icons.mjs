import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import zlib from 'zlib';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const publicDir = path.resolve(__dirname, '..', 'public');

if (!fs.existsSync(publicDir)) {
  fs.mkdirSync(publicDir, { recursive: true });
}

function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (c & 1 ? 0xedb88320 : 0);
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function makePngChunk(type, data) {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length, 0);
  const typeBuf = Buffer.from(type, 'ascii');
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePng(width, height, rgba) {
  const raw = Buffer.alloc(height * (1 + width * 4));
  for (let y = 0; y < height; y++) {
    const rowStart = y * (1 + width * 4);
    raw[rowStart] = 0;
    rgba.copy(raw, rowStart + 1, y * width * 4, (y + 1) * width * 4);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    makePngChunk('IHDR', ihdr),
    makePngChunk('IDAT', zlib.deflateSync(raw, { level: 9 })),
    makePngChunk('IEND', Buffer.alloc(0)),
  ]);
}

function mix(a, b, t) {
  return Math.round(a + (b - a) * Math.max(0, Math.min(1, t)));
}

function drawTacticalIcon(size, maskable = false) {
  const rgba = Buffer.alloc(size * size * 4);
  const cx = (size - 1) / 2;
  const cy = (size - 1) / 2;
  // For maskable icons, shrink emblem into central 74% safe zone on full-bleed background
  const scale = maskable ? 0.34 : 0.44;

  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const idx = (y * size + x) * 4;
      const gx = x / (size - 1);
      const gy = y / (size - 1);

      // Full-bleed tactical dark steel background
      let cr = mix(16, 26, 1 - gy);
      let cg = mix(20, 34, 1 - gy);
      let cb = mix(30, 50, 1 - gy);
      let ca = 255;

      // Subtle radial glow behind emblem
      const bgDist = Math.hypot((gx - 0.5) * 2, (gy - 0.5) * 2);
      const glow = Math.max(0, 1 - bgDist * 0.9);
      cr = Math.min(255, cr + Math.round(glow * 14));
      cg = Math.min(255, cg + Math.round(glow * 38));
      cb = Math.min(255, cb + Math.round(glow * 28));

      const nx = (x - cx) / (size * scale);
      const ny = (y - cy) / (size * scale);
      const r = Math.hypot(nx, ny);
      const absX = Math.abs(nx);
      const absY = Math.abs(ny);

      // Rounded shield silhouette for 'any' icon transparency outside outer edge
      if (!maskable) {
        const edgeX = Math.abs(gx - 0.5) * 2;
        const edgeY = Math.abs(gy - 0.5) * 2;
        const cornerDist = Math.hypot(Math.max(0, edgeX - 0.62), Math.max(0, edgeY - 0.62));
        if (cornerDist > 0.38) {
          rgba[idx + 3] = 0;
          continue;
        }
        // Emerald bevel trim on outer rim
        if (cornerDist > 0.32) {
          cr = 16;
          cg = 185;
          cb = 129;
        }
      } else {
        // Subtle inner ring for maskable icons to keep crisp frame
        if (r > 0.92 && r < 1.0) {
          cr = 16;
          cg = 185;
          cb = 129;
        }
      }

      // Shield crest polygon inside emblem
      const inShieldTop = ny >= -0.78 && ny <= 0.1 && absX <= 0.66;
      const inShieldBot =
        ny > 0.1 && ny <= 0.82 && absX <= 0.66 * (1 - (ny - 0.1) / 0.82);
      const inShield = inShieldTop || inShieldBot;

      const inInnerTop = ny >= -0.68 && ny <= 0.08 && absX <= 0.56;
      const inInnerBot =
        ny > 0.08 && ny <= 0.70 && absX <= 0.56 * (1 - (ny - 0.08) / 0.70);
      const inInner = inInnerTop || inInnerBot;

      if (inShield && !inInner) {
        // Bright tactical emerald shield armor rim
        cr = 34;
        cg = 197;
        cb = 94;
      } else if (inInner) {
        // Darker matte armor plate inside shield
        cr = mix(20, 34, 0.5 - ny * 0.4);
        cg = mix(24, 42, 0.5 - ny * 0.4);
        cb = mix(34, 58, 0.5 - ny * 0.4);
      }

      // Outer tactical crosshair ring
      if (r > 0.41 && r < 0.50) {
        cr = 245;
        cg = 158;
        cb = 11;
      }

      // 4 crisp crosshair ticks
      if (
        (absX < 0.065 && absY > 0.20 && absY < 0.64) ||
        (absY < 0.065 && absX > 0.20 && absX < 0.64)
      ) {
        cr = 250;
        cg = 204;
        cb = 21;
      }

      // Subtle dark outline ring around center red laser dot
      if (r >= 0.16 && r < 0.21) {
        cr = 20;
        cg = 24;
        cb = 34;
      } else if (r < 0.16) {
        // Laser red target dot
        cr = 239;
        cg = 68;
        cb = 68;
      }

      rgba[idx] = cr;
      rgba[idx + 1] = cg;
      rgba[idx + 2] = cb;
      rgba[idx + 3] = ca;
    }
  }
  return rgba;
}

const svgContent = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#1a2232"/>
      <stop offset="100%" stop-color="#10141e"/>
    </linearGradient>
    <linearGradient id="shield" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0%" stop-color="#34d399"/>
      <stop offset="100%" stop-color="#059669"/>
    </linearGradient>
  </defs>
  <rect x="0" y="0" width="512" height="512" rx="96" fill="url(#bg)"/>
  <rect x="16" y="16" width="480" height="480" rx="84" fill="none" stroke="#10b981" stroke-width="14"/>
  <path d="M256 76 L396 122 L396 258 C396 346 334 408 256 440 C178 408 116 346 116 258 L116 122 Z" fill="#18202f" stroke="url(#shield)" stroke-width="22" stroke-linejoin="round"/>
  <circle cx="256" cy="248" r="92" fill="none" stroke="#f59e0b" stroke-width="18"/>
  <rect x="242" y="114" width="28" height="76" rx="6" fill="#facc15"/>
  <rect x="242" y="306" width="28" height="76" rx="6" fill="#facc15"/>
  <rect x="122" y="234" width="76" height="28" rx="6" fill="#facc15"/>
  <rect x="314" y="234" width="76" height="28" rx="6" fill="#facc15"/>
  <circle cx="256" cy="248" r="32" fill="#ef4444" stroke="#141822" stroke-width="10"/>
</svg>
`;

fs.writeFileSync(path.join(publicDir, 'icon.svg'), svgContent, 'utf8');
fs.writeFileSync(
  path.join(publicDir, 'pwa-192x192.png'),
  encodePng(192, 192, drawTacticalIcon(192, false))
);
fs.writeFileSync(
  path.join(publicDir, 'pwa-512x512.png'),
  encodePng(512, 512, drawTacticalIcon(512, false))
);
fs.writeFileSync(
  path.join(publicDir, 'pwa-maskable-512x512.png'),
  encodePng(512, 512, drawTacticalIcon(512, true))
);
fs.writeFileSync(
  path.join(publicDir, 'apple-touch-icon.png'),
  encodePng(180, 180, drawTacticalIcon(180, true))
);

console.log('Generated PWA icons in /public/');
