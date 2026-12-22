/* Procedural CanvasTexture PBR Bank — zero external image dependencies */
window.LTR = window.LTR || {};

function createCanvas(size) {
  const c = document.createElement('canvas');
  c.width = size;
  c.height = size;
  return c;
}

function makeTexture(canvas, repeatX, repeatY, isColor) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  if (repeatX || repeatY) tex.repeat.set(repeatX || 1, repeatY || 1);
  if (isColor && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function seededRand(seed) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

class TextureBank {
  constructor() {
    this.templeStone = this._buildTempleStone(512, '#a8895c', '#7a603e', '#4c6633', 101);
    this.templeBump = this._buildStoneBump(512, 101);
    this.junglePath = this._buildJunglePath(512, 202);
    this.woodPlanks = this._buildWoodPlanks(512, 303);
    this.tunnelStone = this._buildTunnelStone(512, 404);
    this.wallCarved = this._buildCarvedWall(512, 505);
    this.bark = this._buildBark(256, 606);
    this.guardianStone = this._buildGuardianStone(256, 707);
    this.water = this._buildWater(512, 808);
    this.waterfall = this._buildWaterfall(256, 909);
    this.softGlow = this._buildSoftGlow(128, 'rgba(255,230,150,1)', 'rgba(255,160,30,0)');
    this.flameTex = this._buildSoftGlow(128, 'rgba(255,250,190,1)', 'rgba(255,70,10,0)');
    this.skyGradient = this._buildSkyGradient(256);
    this.runeFloor = this._buildRuneTile(256);
  }

  _buildTempleStone(size, baseHex, darkHex, mossHex, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);

    ctx.fillStyle = '#3b2e1e';
    ctx.fillRect(0, 0, size, size);

    const rows = 4;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 3;
      const offset = (r % 2) * (size / (cols * 2));
      for (let col = -1; col <= cols; col++) {
        const w = size / cols;
        const x = col * w + offset;
        const y = r * rowH;
        const pad = 5;

        const shade = 0.88 + rnd() * 0.24;
        ctx.fillStyle = this._shadeColor(baseHex, shade);
        ctx.fillRect(x + pad, y + pad, w - pad * 2, rowH - pad * 2);

        // Inner bevel highlight
        ctx.strokeStyle = 'rgba(255,235,190,0.22)';
        ctx.lineWidth = 3;
        ctx.strokeRect(x + pad + 2, y + pad + 2, w - pad * 2 - 4, rowH - pad * 2 - 4);

        // Speckle weathering
        for (let i = 0; i < 45; i++) {
          ctx.fillStyle = rnd() > 0.5 ? 'rgba(60,40,20,0.16)' : 'rgba(245,220,170,0.14)';
          const px = x + pad + rnd() * (w - pad * 2);
          const py = y + pad + rnd() * (rowH - pad * 2);
          const rad = 1 + rnd() * 4;
          ctx.fillRect(px, py, rad, rad);
        }

        // Subtle ancient carved groove lines on edge slabs
        if (col === 0 || col === 2) {
          ctx.strokeStyle = 'rgba(72,52,26,0.38)';
          ctx.lineWidth = 2;
          ctx.strokeRect(x + pad + 14, y + pad + 12, w - pad * 2 - 28, rowH - pad * 2 - 24);
        }
      }
    }

    // Moss wisps in cracks
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = mossHex;
      ctx.globalAlpha = 0.2 + rnd() * 0.4;
      const mx = rnd() * size;
      const my = Math.floor(rnd() * rows) * rowH + (rnd() - 0.5) * 14;
      ctx.beginPath();
      ctx.arc(mx, my, 2 + rnd() * 8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    // Fine cracks
    ctx.strokeStyle = 'rgba(30,20,10,0.45)';
    ctx.lineWidth = 1.5;
    for (let i = 0; i < 12; i++) {
      let cx = rnd() * size;
      let cy = rnd() * size;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      for (let s = 0; s < 4; s++) {
        cx += (rnd() - 0.5) * 38;
        cy += (rnd() - 0.5) * 38;
        ctx.lineTo(cx, cy);
      }
      ctx.stroke();
    }

    // Lane guide gold-tinted subtle inlays
    ctx.fillStyle = 'rgba(235, 195, 105, 0.26)';
    ctx.fillRect(size * 0.33 - 3, 0, 6, size);
    ctx.fillRect(size * 0.67 - 3, 0, 6, size);

    return makeTexture(c, 1, 2, true);
  }

  _buildStoneBump(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);
    ctx.fillStyle = '#202020';
    ctx.fillRect(0, 0, size, size);
    const rows = 4;
    const rowH = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 3;
      const offset = (r % 2) * (size / (cols * 2));
      for (let col = -1; col <= cols; col++) {
        const w = size / cols;
        ctx.fillStyle = '#c8c8c8';
        ctx.fillRect(col * w + offset + 5, r * rowH + 5, w - 10, rowH - 10);
      }
    }
    for (let i = 0; i < 400; i++) {
      const v = 90 + Math.floor(rnd() * 140);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(rnd() * size, rnd() * size, 3 + rnd() * 5, 3 + rnd() * 5);
    }
    return makeTexture(c, 1, 2, false);
  }

  _buildJunglePath(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);

    ctx.fillStyle = '#4e3b26';
    ctx.fillRect(0, 0, size, size);

    // Rich soil mottling
    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rnd() > 0.45 ? 'rgba(92,70,42,0.35)' : 'rgba(54,39,23,0.4)';
      ctx.beginPath();
      ctx.arc(rnd() * size, rnd() * size, 6 + rnd() * 24, 0, Math.PI * 2);
      ctx.fill();
    }

    // Lush mossy borders
    const leftGrad = ctx.createLinearGradient(0, 0, size * 0.22, 0);
    leftGrad.addColorStop(0, '#2d5a27');
    leftGrad.addColorStop(1, 'rgba(45,90,39,0)');
    ctx.fillStyle = leftGrad;
    ctx.fillRect(0, 0, size * 0.22, size);

    const rightGrad = ctx.createLinearGradient(size, 0, size * 0.78, 0);
    rightGrad.addColorStop(0, '#2d5a27');
    rightGrad.addColorStop(1, 'rgba(45,90,39,0)');
    ctx.fillStyle = rightGrad;
    ctx.fillRect(size * 0.78, 0, size * 0.22, size);

    // Stepping flagstones
    for (let i = 0; i < 18; i++) {
      const sx = size * (0.18 + rnd() * 0.64);
      const sy = rnd() * size;
      const rx = 24 + rnd() * 28;
      const ry = 18 + rnd() * 20;
      ctx.fillStyle = this._shadeColor('#8b826d', 0.85 + rnd() * 0.28);
      ctx.beginPath();
      ctx.ellipse(sx, sy, rx, ry, (rnd() - 0.5) * 0.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(40,62,28,0.5)';
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Fallen leaves & pebbles
    for (let i = 0; i < 180; i++) {
      ctx.fillStyle = rnd() > 0.65 ? '#5c8a36' : rnd() > 0.35 ? '#7a5e2c' : '#a8833d';
      ctx.globalAlpha = 0.45 + rnd() * 0.4;
      ctx.beginPath();
      ctx.ellipse(rnd() * size, rnd() * size, 3 + rnd() * 6, 1.5 + rnd() * 3, rnd() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;

    return makeTexture(c, 1, 2, true);
  }

  _buildWoodPlanks(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);

    ctx.fillStyle = '#1f1208';
    ctx.fillRect(0, 0, size, size);

    const planks = 8;
    const ph = size / planks;
    for (let i = 0; i < planks; i++) {
      const y = i * ph + 4;
      const h = ph - 8;
      ctx.fillStyle = this._shadeColor('#7a502c', 0.82 + rnd() * 0.32);
      ctx.fillRect(0, y, size, h);

      // Wood grain streaks
      for (let g = 0; g < 18; g++) {
        ctx.strokeStyle = rnd() > 0.5 ? 'rgba(48,28,12,0.34)' : 'rgba(180,128,72,0.22)';
        ctx.lineWidth = 1 + rnd() * 2;
        const gy = y + rnd() * h;
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.bezierCurveTo(size * 0.3, gy + (rnd() - 0.5) * 8, size * 0.7, gy + (rnd() - 0.5) * 8, size, gy);
        ctx.stroke();
      }

      // Iron nail heads
      const nailX = [size * 0.08, size * 0.33, size * 0.67, size * 0.92];
      nailX.forEach((nx) => {
        ctx.fillStyle = '#29221d';
        ctx.beginPath();
        ctx.arc(nx, y + h * 0.25, 4, 0, Math.PI * 2);
        ctx.arc(nx, y + h * 0.75, 4, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    // Side rope rail shadow strips
    ctx.fillStyle = 'rgba(0,0,0,0.28)';
    ctx.fillRect(0, 0, size * 0.06, size);
    ctx.fillRect(size * 0.94, 0, size * 0.06, size);

    return makeTexture(c, 1, 2, true);
  }

  _buildTunnelStone(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);

    ctx.fillStyle = '#18141c';
    ctx.fillRect(0, 0, size, size);

    const rows = 5;
    const rh = size / rows;
    for (let r = 0; r < rows; r++) {
      const cols = 4;
      const cw = size / cols;
      const off = (r % 2) * (cw * 0.5);
      for (let col = -1; col <= cols; col++) {
        ctx.fillStyle = this._shadeColor('#3f3a47', 0.8 + rnd() * 0.35);
        ctx.fillRect(col * cw + off + 3, r * rh + 3, cw - 6, rh - 6);
        ctx.strokeStyle = 'rgba(130, 120, 145, 0.14)';
        ctx.lineWidth = 2;
        ctx.strokeRect(col * cw + off + 5, r * rh + 5, cw - 10, rh - 10);
      }
    }

    // Glowing jade/amber ancient rune veins along edges
    ctx.strokeStyle = 'rgba(46, 230, 168, 0.48)';
    ctx.lineWidth = 3;
    ctx.strokeRect(size * 0.08, 0, 4, size);
    ctx.strokeRect(size * 0.92 - 4, 0, 4, size);

    // Subtle ember dust specs
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rnd() > 0.7 ? 'rgba(255,142,43,0.22)' : 'rgba(20,16,24,0.35)';
      ctx.fillRect(rnd() * size, rnd() * size, 2 + rnd() * 4, 2 + rnd() * 4);
    }

    return makeTexture(c, 1, 2, true);
  }

  _buildCarvedWall(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);

    ctx.fillStyle = '#8b6e44';
    ctx.fillRect(0, 0, size, size);

    // Geometric temple relief border
    ctx.strokeStyle = '#523b1e';
    ctx.lineWidth = 14;
    ctx.strokeRect(18, 18, size - 36, size - 36);

    ctx.strokeStyle = '#d9b56a';
    ctx.lineWidth = 5;
    ctx.strokeRect(36, 36, size - 72, size - 72);

    // Ancient sun emblem in center
    ctx.save();
    ctx.translate(size / 2, size / 2);
    ctx.strokeStyle = '#473014';
    ctx.lineWidth = 10;
    ctx.beginPath();
    ctx.arc(0, 0, 92, 0, Math.PI * 2);
    ctx.stroke();

    ctx.fillStyle = '#c49843';
    for (let i = 0; i < 12; i++) {
      ctx.save();
      ctx.rotate((Math.PI * 2 * i) / 12);
      ctx.beginPath();
      ctx.moveTo(-12, -98);
      ctx.lineTo(0, -142);
      ctx.lineTo(12, -98);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    ctx.fillStyle = '#593d1a';
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#24b887';
    ctx.beginPath();
    ctx.moveTo(0, -32);
    ctx.lineTo(28, 0);
    ctx.lineTo(0, 32);
    ctx.lineTo(-28, 0);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    for (let i = 0; i < 240; i++) {
      ctx.fillStyle = rnd() > 0.5 ? 'rgba(50,35,16,0.16)' : 'rgba(255,235,190,0.14)';
      ctx.fillRect(rnd() * size, rnd() * size, 3 + rnd() * 6, 2 + rnd() * 4);
    }

    return makeTexture(c, 1, 1, true);
  }

  _buildBark(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);
    ctx.fillStyle = '#4a311e';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 70; i++) {
      const x = rnd() * size;
      ctx.strokeStyle = rnd() > 0.45 ? '#2f1e11' : '#6a482c';
      ctx.lineWidth = 2 + rnd() * 5;
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.bezierCurveTo(x + (rnd() - 0.5) * 18, size * 0.35, x + (rnd() - 0.5) * 18, size * 0.7, x, size);
      ctx.stroke();
    }
    // Moss streaks
    for (let i = 0; i < 25; i++) {
      ctx.fillStyle = 'rgba(65,108,42,0.38)';
      ctx.fillRect(rnd() * size, rnd() * size, 8 + rnd() * 14, 18 + rnd() * 40);
    }
    return makeTexture(c, 1, 2, true);
  }

  _buildGuardianStone(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);
    ctx.fillStyle = '#232026';
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rnd() > 0.5 ? '#35313b' : '#16131a';
      ctx.fillRect(rnd() * size, rnd() * size, 6 + rnd() * 18, 6 + rnd() * 18);
    }
    // Molten ember rune veins
    ctx.strokeStyle = '#ff6a1a';
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.72;
    for (let i = 0; i < 6; i++) {
      let x = rnd() * size;
      let y = rnd() * size;
      ctx.beginPath();
      ctx.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        x += (rnd() - 0.5) * 60;
        y += (rnd() - 0.5) * 60;
        ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    return makeTexture(c, 1, 1, true);
  }

  _buildWater(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#0f5c78');
    grad.addColorStop(0.5, '#198ca8');
    grad.addColorStop(1, '#0e4c66');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 120; i++) {
      ctx.fillStyle = rnd() > 0.3 ? 'rgba(155, 240, 255, 0.22)' : 'rgba(255, 255, 255, 0.26)';
      ctx.fillRect(rnd() * size, rnd() * size, 20 + rnd() * 64, 3 + rnd() * 5);
    }
    return makeTexture(c, 4, 8, true);
  }

  _buildWaterfall(size, seed) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const rnd = seededRand(seed);
    const grad = ctx.createLinearGradient(0, 0, size, 0);
    grad.addColorStop(0, '#3ab0cf');
    grad.addColorStop(0.5, '#bcefff');
    grad.addColorStop(1, '#2f98bd');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < 90; i++) {
      ctx.fillStyle = rnd() > 0.4 ? 'rgba(255,255,255,0.45)' : 'rgba(130,225,255,0.35)';
      ctx.fillRect(rnd() * size, rnd() * size, 4 + rnd() * 14, 32 + rnd() * 88);
    }
    return makeTexture(c, 1, 2, true);
  }

  _buildSoftGlow(size, inner, outer) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const grad = ctx.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
    grad.addColorStop(0, inner);
    grad.addColorStop(0.35, inner.replace(',1)', ',0.55)'));
    grad.addColorStop(1, outer);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _buildSkyGradient(size) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, 0, size);
    grad.addColorStop(0, '#2a5a8f');
    grad.addColorStop(0.52, '#f0a663');
    grad.addColorStop(0.75, '#ffd48a');
    grad.addColorStop(1, '#854c2c');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _buildRuneTile(size) {
    const c = createCanvas(size);
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, size, size);
    ctx.strokeStyle = 'rgba(255, 198, 66, 0.9)';
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.4, 0, Math.PI * 2);
    ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, size * 0.28, 0, Math.PI * 2);
    ctx.stroke();
    ctx.save();
    ctx.translate(size / 2, size / 2);
    for (let i = 0; i < 8; i++) {
      ctx.rotate(Math.PI / 4);
      ctx.fillStyle = 'rgba(255, 224, 120, 0.95)';
      ctx.fillRect(-3, -size * 0.46, 6, 18);
    }
    ctx.restore();
    const tex = new THREE.CanvasTexture(c);
    if (THREE.SRGBColorSpace) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  _shadeColor(hex, factor) {
    const num = parseInt(hex.slice(1), 16);
    const r = Math.min(255, Math.max(0, Math.round(((num >> 16) & 255) * factor)));
    const g = Math.min(255, Math.max(0, Math.round(((num >> 8) & 255) * factor)));
    const b = Math.min(255, Math.max(0, Math.round((num & 255) * factor)));
    return `rgb(${r},${g},${b})`;
  }
}

window.LTR.TextureBank = TextureBank;
