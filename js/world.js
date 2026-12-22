/* Procedural multi-biome world, scenery, obstacles, coins, gems & power-ups */
window.LTR = window.LTR || {};

class WorldManager {
  constructor(scene, textures) {
    this.scene = scene;
    this.textures = textures;
    this.cfg = window.LTR.CONFIG;

    this.segments = [];
    this.nextSegmentIndex = 0;
    this.activeWaterfalls = [];
    this.activeWaterPlanes = [];

    this._initMaterials();
    this._initGeometries();
  }

  _initMaterials() {
    const t = this.textures;
    this.mats = {
      templeFloor: new THREE.MeshStandardMaterial({
        map: t.templeStone,
        bumpMap: t.templeBump,
        bumpScale: 0.08,
        roughness: 0.85,
        metalness: 0.08,
      }),
      jungleFloor: new THREE.MeshStandardMaterial({
        map: t.junglePath,
        roughness: 0.92,
        metalness: 0.02,
      }),
      bridgeFloor: new THREE.MeshStandardMaterial({
        map: t.woodPlanks,
        roughness: 0.86,
        metalness: 0.08,
      }),
      tunnelFloor: new THREE.MeshStandardMaterial({
        map: t.tunnelStone,
        roughness: 0.78,
        metalness: 0.18,
      }),
      curbTemple: new THREE.MeshStandardMaterial({ color: 0x8f744a, roughness: 0.88, metalness: 0.1 }),
      curbMoss: new THREE.MeshStandardMaterial({ color: 0x3b632d, roughness: 0.92 }),
      curbWood: new THREE.MeshStandardMaterial({ color: 0x5c3a1e, roughness: 0.9 }),
      curbTunnel: new THREE.MeshStandardMaterial({ color: 0x2c2733, roughness: 0.78, metalness: 0.25 }),
      carvedWall: new THREE.MeshStandardMaterial({
        map: t.wallCarved,
        roughness: 0.78,
        metalness: 0.12,
      }),
      pillarStone: new THREE.MeshStandardMaterial({ color: 0x9b8259, roughness: 0.86, metalness: 0.08 }),
      mossStone: new THREE.MeshStandardMaterial({ color: 0x486e34, roughness: 0.9 }),
      cliffRock: new THREE.MeshStandardMaterial({ color: 0x5a4c3b, roughness: 0.95 }),
      cliffDark: new THREE.MeshStandardMaterial({ color: 0x2d242a, roughness: 0.92 }),
      bark: new THREE.MeshStandardMaterial({ map: t.bark, roughness: 0.95 }),
      foliage1: new THREE.MeshStandardMaterial({ color: 0x2b6e2f, roughness: 0.88 }),
      foliage2: new THREE.MeshStandardMaterial({ color: 0x3f8f34, roughness: 0.86 }),
      foliageDark: new THREE.MeshStandardMaterial({ color: 0x1d4d24, roughness: 0.9 }),
      water: new THREE.MeshStandardMaterial({
        map: t.water,
        roughness: 0.18,
        metalness: 0.35,
        transparent: true,
        opacity: 0.88,
      }),
      waterfall: new THREE.MeshBasicMaterial({
        map: t.waterfall,
        transparent: true,
        opacity: 0.84,
        side: THREE.DoubleSide,
      }),
      gold: new THREE.MeshStandardMaterial({
        color: 0xffcf40,
        roughness: 0.22,
        metalness: 0.92,
        emissive: 0x6e4700,
        emissiveIntensity: 0.45,
      }),
      gem: new THREE.MeshStandardMaterial({
        color: 0x2ee6a8,
        roughness: 0.12,
        metalness: 0.35,
        emissive: 0x14d898,
        emissiveIntensity: 1.0,
      }),
      iron: new THREE.MeshStandardMaterial({ color: 0x3a3538, roughness: 0.45, metalness: 0.82 }),
      dangerRune: new THREE.MeshBasicMaterial({
        color: 0xff5a26,
        transparent: true,
        opacity: 0.78,
        side: THREE.DoubleSide,
      }),
      crystalJade: new THREE.MeshStandardMaterial({
        color: 0x45f5be,
        emissive: 0x19d69c,
        emissiveIntensity: 1.4,
        roughness: 0.18,
      }),
      crystalAmber: new THREE.MeshStandardMaterial({
        color: 0xffa62b,
        emissive: 0xff6e14,
        emissiveIntensity: 1.5,
        roughness: 0.2,
      }),
      rope: new THREE.MeshStandardMaterial({ color: 0x9c7b4c, roughness: 0.94 }),
      statueGold: new THREE.MeshStandardMaterial({ color: 0xb88c3b, roughness: 0.42, metalness: 0.65 }),
      flameSprite: new THREE.SpriteMaterial({
        map: t.flameTex,
        color: 0xffb347,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      glowGold: new THREE.SpriteMaterial({
        map: t.softGlow,
        color: 0xffd566,
        transparent: true,
        opacity: 0.65,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      glowJade: new THREE.SpriteMaterial({
        map: t.softGlow,
        color: 0x42ffb8,
        transparent: true,
        opacity: 0.72,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
      mist: new THREE.SpriteMaterial({
        map: t.softGlow,
        color: 0xdff6ff,
        transparent: true,
        opacity: 0.3,
        depthWrite: false,
      }),
      magnetRed: new THREE.MeshStandardMaterial({
        color: 0xff425c,
        emissive: 0x801022,
        emissiveIntensity: 0.7,
        roughness: 0.3,
        metalness: 0.5,
      }),
      shieldCyan: new THREE.MeshStandardMaterial({
        color: 0x3ef0bc,
        emissive: 0x10a87c,
        emissiveIntensity: 0.9,
        roughness: 0.15,
        metalness: 0.4,
      }),
      boostOrange: new THREE.MeshStandardMaterial({
        color: 0xffae24,
        emissive: 0xd65b00,
        emissiveIntensity: 1.0,
        roughness: 0.25,
        metalness: 0.6,
      }),
      doubleGold: new THREE.MeshStandardMaterial({
        color: 0xffe054,
        emissive: 0xb07c00,
        emissiveIntensity: 0.9,
        roughness: 0.18,
        metalness: 0.9,
      }),
      runeFloorMat: new THREE.MeshBasicMaterial({
        map: t.runeFloor,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
      }),
    };
  }

  _initGeometries() {
    this.geos = {
      coin: new THREE.CylinderGeometry(0.42, 0.42, 0.09, 16),
      coinRim: new THREE.TorusGeometry(0.42, 0.045, 6, 16),
      gem: new THREE.OctahedronGeometry(0.44, 0),
      boulder: new THREE.DodecahedronGeometry(1.18, 1),
      log: new THREE.CylinderGeometry(0.46, 0.5, 2.55, 10),
      pillar: new THREE.CylinderGeometry(0.68, 0.82, 5.2, 8),
      pillarCap: new THREE.BoxGeometry(1.85, 0.42, 1.85),
      wallBlock: new THREE.BoxGeometry(2.55, 2.35, 1.1),
      post: new THREE.BoxGeometry(0.42, 1.5, 0.42),
      torchBowl: new THREE.CylinderGeometry(0.32, 0.18, 0.26, 8),
      cliffTall: new THREE.ConeGeometry(10, 32, 6),
      canopySphere: new THREE.DodecahedronGeometry(2.4, 1),
      trunk: new THREE.CylinderGeometry(0.45, 0.72, 7.5, 7),
      statueBase: new THREE.BoxGeometry(1.9, 1.1, 1.9),
      statueTorso: new THREE.BoxGeometry(1.3, 2.3, 1.0),
      statueHead: new THREE.BoxGeometry(0.9, 0.95, 0.9),
      spike: new THREE.ConeGeometry(0.24, 0.75, 5),
      crystal: new THREE.OctahedronGeometry(0.55, 0),
    };
  }

  getBiomeAtDistance(dist) {
    const biomes = this.cfg.BIOMES;
    const idx = Math.floor(Math.max(0, dist) / this.cfg.BIOME_LENGTH) % biomes.length;
    return biomes[idx];
  }

  reset() {
    this.segments.forEach((seg) => this.scene.remove(seg.group));
    this.segments = [];
    this.activeWaterfalls = [];
    this.activeWaterPlanes = [];
    this.nextSegmentIndex = -1;

    const total = this.cfg.SEGMENTS_AHEAD + this.cfg.SEGMENTS_BEHIND + 1;
    for (let i = 0; i < total; i++) {
      this._spawnSegment(i < 4); // First 4 chunks safe runway!
    }
  }

  update(playerZ, speed, time, dt) {
    // Animate waterfalls & flowing river texture UV offsets
    this.textures.waterfall.offset.y += dt * 1.15;
    this.textures.water.offset.y += dt * 0.18;

    const segLen = this.cfg.SEGMENT_LENGTH;
    const removeThreshold = playerZ + segLen * (this.cfg.SEGMENTS_BEHIND + 0.8);

    // Recycle passed chunks
    while (this.segments.length > 0 && this.segments[0].zEnd > removeThreshold) {
      const old = this.segments.shift();
      this.scene.remove(old.group);
      this._spawnSegment(false, speed);
    }

    // Update dynamic entities in visible chunks (coins, powerups, flames, boulders, moving traps)
    for (let i = 0; i < this.segments.length; i++) {
      const seg = this.segments[i];

      // Coins & Gems spin & bob
      for (let c = 0; c < seg.collectibles.length; c++) {
        const col = seg.collectibles[c];
        if (col.collected) continue;
        col.mesh.rotation.y += dt * (col.type === 'gem' ? 2.8 : 3.2);
        col.mesh.position.y = col.baseY + Math.sin(time * 3.8 + col.phase) * 0.12;
      }

      // Power-ups float & spin
      for (let p = 0; p < seg.powerups.length; p++) {
        const pu = seg.powerups[p];
        if (pu.collected) continue;
        pu.mesh.rotation.y += dt * 2.1;
        pu.mesh.position.y = pu.baseY + Math.sin(time * 3.2 + pu.phase) * 0.18;
      }

      // Flickering flames
      for (let f = 0; f < seg.flames.length; f++) {
        const fl = seg.flames[f];
        const flicker = 0.88 + Math.sin(time * 18 + fl.phase) * 0.16 + Math.cos(time * 27 + fl.phase) * 0.08;
        fl.sprite.scale.set(fl.baseSize * flicker, fl.baseSize * (1.1 + (flicker - 0.88) * 1.4), 1);
      }

      // Animated obstacles
      for (let o = 0; o < seg.obstacles.length; o++) {
        const ob = seg.obstacles[o];
        if (ob.smashed) continue;

        if (ob.type === 'ROLLING_ROCK') {
          // Rolls forward toward player once within range!
          const distAhead = playerZ - (seg.zCenter + ob.localZ);
          if (distAhead < 68 && distAhead > -12) {
            const rollSpd = Math.min(12.5, 5.2 + speed * 0.22);
            ob.localZ += rollSpd * dt;
            ob.mesh.position.z = ob.localZ;
            ob.mesh.rotation.x += rollSpd * dt * 0.9;
            ob.mesh.rotation.z += Math.sin(time * 4 + ob.phase) * dt * 0.3;
          }
        } else if (ob.type === 'MOVING_PENDULUM') {
          // Swings smoothly side to side across lanes
          const swing = Math.sin(time * ob.swingSpeed + ob.phase);
          ob.mesh.rotation.z = swing * 0.86;
          // World x offset of the blade tip
          ob.currentX = Math.sin(ob.mesh.rotation.z) * 3.55;
        } else if (ob.type === 'FIRE_OBSTACLE') {
          if (ob.fireCore) {
            const s = 0.85 + Math.sin(time * 20 + ob.phase) * 0.22;
            ob.fireCore.scale.set(s, 0.9 + Math.sin(time * 25 + ob.phase) * 0.25, s);
          }
        }
      }
    }
  }

  _spawnSegment(isSafe, speedHint) {
    const idx = this.nextSegmentIndex++;
    const segLen = this.cfg.SEGMENT_LENGTH;
    const zCenter = -idx * segLen;
    const dist = Math.max(0, idx * segLen);
    const prevBiome = this.getBiomeAtDistance(Math.max(0, (idx - 1) * segLen));
    const biome = this.getBiomeAtDistance(dist);
    const isTransition = idx > 0 && prevBiome.id !== biome.id;

    const group = new THREE.Group();
    group.position.set(0, 0, zCenter);

    const seg = {
      index: idx,
      zCenter,
      zStart: zCenter + segLen / 2, // closer to camera (larger z)
      zEnd: zCenter - segLen / 2,   // farther ahead (smaller z)
      biome,
      group,
      obstacles: [],
      gaps: [],
      collectibles: [],
      powerups: [],
      flames: [],
    };

    const difficulty = Math.min(1, dist / 1400);

    // Choose floor pattern (with or without gap)
    let gapType = 'NONE'; // NONE | FULL | LANE
    let gapLane = 1;
    if (!isSafe && !isTransition && idx > 4) {
      const r = Math.random();
      const gapChance = biome.id === 'BRIDGE' ? 0.34 : 0.16 + difficulty * 0.1;
      if (r < gapChance * 0.58) {
        gapType = 'FULL';
      } else if (r < gapChance) {
        gapType = 'LANE';
        gapLane = Math.floor(Math.random() * 3);
      }
    }

    // Build track geometry respecting any gap
    this._buildFloor(seg, gapType, gapLane, speedHint || this.cfg.INITIAL_SPEED);

    // Build side scenery (temples, trees, bridges, waterfalls, cliffs, tunnel arches)
    this._buildScenery(seg, isTransition, idx);

    // Place starting temple gateway behind explorer on segment 0
    if (idx === -1) {
      this._buildStartingSanctuary(seg);
    }

    // Place obstacles + coins + gems + power-ups
    if (!isSafe && !isTransition) {
      if (gapType === 'FULL') {
        this._placeGapJumpCoins(seg, 1);
      } else if (gapType === 'LANE') {
        this._placeGapJumpCoins(seg, gapLane);
        // Optionally place a simple block in one of the other lanes so it stays interesting & fair
        if (Math.random() < 0.55) {
          const otherLanes = [0, 1, 2].filter((l) => l !== gapLane);
          const pick = otherLanes[Math.floor(Math.random() * otherLanes.length)];
          this._placeObstacle(seg, 'FALLEN_TREE', pick, -5.2);
          this._placeCoinLine(seg, otherLanes[otherLanes.length - 1], -6, 6, 4, 1.05);
        }
      } else {
        this._populatePattern(seg, difficulty);
      }

      // Chance for a floating power-up
      if (Math.random() < 0.2 && idx > 5) {
        this._placePowerUp(seg);
      }

      // Chance for a shiny bonus Gem
      if (Math.random() < 0.28 && idx > 3) {
        const gLane = Math.floor(Math.random() * 3);
        const gz = (Math.random() - 0.5) * 8;
        this._addGem(seg, this.cfg.LANES[gLane], 1.55, gz);
      }
    } else if (idx >= 1 && idx <= 3) {
      // Welcoming coin trail straight ahead on opening segments
      const lane = idx === 2 ? 0 : idx === 3 ? 2 : 1;
      this._placeCoinLine(seg, lane, -6, 6, 5, 1.05);
    }

    this.scene.add(group);
    this.segments.push(seg);
  }

  _buildFloor(seg, gapType, gapLane, currentSpeed) {
    const segLen = this.cfg.SEGMENT_LENGTH;
    const width = this.cfg.TRACK_WIDTH;
    const bId = seg.biome.id;
    const floorMat =
      bId === 'JUNGLE'
        ? this.mats.jungleFloor
        : bId === 'BRIDGE'
        ? this.mats.bridgeFloor
        : bId === 'TUNNEL'
        ? this.mats.tunnelFloor
        : this.mats.templeFloor;
    const curbMat =
      bId === 'JUNGLE'
        ? this.mats.curbMoss
        : bId === 'BRIDGE'
        ? this.mats.curbWood
        : bId === 'TUNNEL'
        ? this.mats.curbTunnel
        : this.mats.curbTemple;

    // Mathematically guarantee every gap is cleanly jumpable at current speed!
    // Air time = 2 * JUMP_VELOCITY / GRAVITY = 2 * 15.4 / 42 ≈ 0.73s
    const airTime = (2 * this.cfg.JUMP_VELOCITY) / this.cfg.GRAVITY;
    const maxJumpDist = currentSpeed * airTime * 0.56;
    const gapLen = Math.min(7.2, Math.max(4.4, maxJumpDist));

    if (gapType === 'FULL') {
      const partLen = (segLen - gapLen) / 2;
      const frontGeo = new THREE.BoxGeometry(width, 1.2, partLen);
      const front = new THREE.Mesh(frontGeo, floorMat);
      front.position.set(0, -0.6, segLen / 2 - partLen / 2);
      front.receiveShadow = true;
      seg.group.add(front);

      const back = new THREE.Mesh(frontGeo, floorMat);
      back.position.set(0, -0.6, -segLen / 2 + partLen / 2);
      back.receiveShadow = true;
      seg.group.add(back);

      // Broken stone edge teeth framing the chasm
      for (let i = -3; i <= 3; i++) {
        const stone = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 0.65), curbMat);
        stone.position.set(i * 1.15, -0.25, gapLen / 2 + 0.15);
        stone.rotation.x = 0.18 + Math.random() * 0.25;
        seg.group.add(stone);
      }

      // Warning rune glow strip before gap
      const warn = new THREE.Mesh(new THREE.PlaneGeometry(width * 0.88, 0.55), this.mats.dangerRune);
      warn.rotation.x = -Math.PI / 2;
      warn.position.set(0, 0.03, gapLen / 2 + 0.85);
      seg.group.add(warn);

      // Register deep gap hitbox (covers all lanes)
      seg.gaps.push({
        type: 'DEEP_GAP',
        minX: -width / 2,
        maxX: width / 2,
        minZ: -gapLen / 2 + 0.45,
        maxZ: gapLen / 2 - 0.45,
      });

      // Side curbs for solid portions only
      this._addCurbs(seg, partLen, segLen / 2 - partLen / 2, curbMat);
      this._addCurbs(seg, partLen, -segLen / 2 + partLen / 2, curbMat);
    } else if (gapType === 'LANE') {
      // Build full-width solid floor minus the single broken lane pocket
      const laneW = this.cfg.LANE_WIDTH + 0.15;
      const laneX = this.cfg.LANES[gapLane];
      const partLen = (segLen - gapLen) / 2;

      // Solid outer halves
      const leftEdge = -width / 2;
      const rightEdge = width / 2;
      const holeMinX = laneX - laneW / 2;
      const holeMaxX = laneX + laneW / 2;

      if (holeMinX - leftEdge > 0.2) {
        const w = holeMinX - leftEdge;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, segLen), floorMat);
        m.position.set(leftEdge + w / 2, -0.6, 0);
        m.receiveShadow = true;
        seg.group.add(m);
      }
      if (rightEdge - holeMaxX > 0.2) {
        const w = rightEdge - holeMaxX;
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1.2, segLen), floorMat);
        m.position.set(holeMaxX + w / 2, -0.6, 0);
        m.receiveShadow = true;
        seg.group.add(m);
      }
      // Solid fore/aft pieces of the broken lane
      const f = new THREE.Mesh(new THREE.BoxGeometry(laneW, 1.2, partLen), floorMat);
      f.position.set(laneX, -0.6, segLen / 2 - partLen / 2);
      f.receiveShadow = true;
      seg.group.add(f);
      const b = f.clone();
      b.position.z = -segLen / 2 + partLen / 2;
      seg.group.add(b);

      const warn = new THREE.Mesh(new THREE.PlaneGeometry(laneW * 0.9, 0.5), this.mats.dangerRune);
      warn.rotation.x = -Math.PI / 2;
      warn.position.set(laneX, 0.03, gapLen / 2 + 0.8);
      seg.group.add(warn);

      seg.gaps.push({
        type: 'BROKEN_BRIDGE',
        minX: holeMinX + 0.18,
        maxX: holeMaxX - 0.18,
        minZ: -gapLen / 2 + 0.45,
        maxZ: gapLen / 2 - 0.45,
      });

      this._addCurbs(seg, segLen, 0, curbMat);
    } else {
      // Standard solid track slab
      const slab = new THREE.Mesh(new THREE.BoxGeometry(width, 1.2, segLen + 0.1), floorMat);
      slab.position.set(0, -0.6, 0);
      slab.receiveShadow = true;
      seg.group.add(slab);

      this._addCurbs(seg, segLen, 0, curbMat);
    }

    // Subtle bridge underside support beams & flowing river far below!
    if (bId === 'BRIDGE' || gapType === 'FULL') {
      const river = new THREE.Mesh(new THREE.PlaneGeometry(110, segLen + 0.4), this.mats.water);
      river.rotation.x = -Math.PI / 2;
      river.position.set(0, -13.5, 0);
      seg.group.add(river);
    } else if (bId === 'TEMPLE' || bId === 'JUNGLE') {
      // Solid cliffside ledges flanking the path so pillars, statues & trees are firmly grounded!
      const shelfMat = bId === 'JUNGLE' ? this.mats.foliageDark : this.mats.cliffRock;
      for (let side = -1; side <= 1; side += 2) {
        const shelf = new THREE.Mesh(new THREE.BoxGeometry(28, 14, segLen + 0.25), shelfMat);
        shelf.position.set(side * (width / 2 + 14.3), -7.1, 0);
        shelf.receiveShadow = true;
        seg.group.add(shelf);
      }
    }
  }

  _addCurbs(seg, length, zOffset, mat) {
    const hw = this.cfg.TRACK_WIDTH / 2;
    const curbGeo = new THREE.BoxGeometry(0.68, 0.46, length + 0.05);
    const l = new THREE.Mesh(curbGeo, mat);
    l.position.set(-hw - 0.2, 0.18, zOffset);
    l.receiveShadow = true;
    const r = l.clone();
    r.position.x = hw + 0.2;
    seg.group.add(l, r);
  }

  _buildScenery(seg, isTransition, idx) {
    const bId = seg.biome.id;
    const hw = this.cfg.TRACK_WIDTH / 2;

    // Biome transition monumental ancient archway
    if (isTransition) {
      this._buildArchway(seg, bId);
    }

    if (bId === 'TEMPLE') {
      // Ancient colonnade pillars, statues, torches & distant cliffs
      for (let side = -1; side <= 1; side += 2) {
        const px = side * (hw + 1.4);
        const pillar = new THREE.Mesh(this.geos.pillar, this.mats.pillarStone);
        pillar.position.set(px, 2.6, 0);
        pillar.castShadow = true;
        pillar.receiveShadow = true;
        seg.group.add(pillar);

        const cap = new THREE.Mesh(this.geos.pillarCap, this.mats.pillarStone);
        cap.position.set(px, 5.3, 0);
        seg.group.add(cap);

        // Occasional ancient guardian statue flanking path
        if (idx % 3 === 0) {
          this._addAncientStatue(seg, side * (hw + 3.2), 0, side > 0 ? -Math.PI / 2 : Math.PI / 2);
        }

        // Flickering fire brazier torches
        if (idx % 2 === 0) {
          this._addTorch(seg, side * (hw + 0.72), 1.4, -5.5, 1.35);
        }

        // Overgrown temple vines/trees beside ruin
        if ((idx + (side > 0 ? 1 : 0)) % 2 === 0) {
          this._addJungleTree(seg, side * (hw + 6.5 + Math.random() * 4), -2, (Math.random() - 0.5) * 10);
        }

        // Towering distant sunlit cliffs grounded deep into the shelf
        const cliff = new THREE.Mesh(this.geos.cliffTall, this.mats.cliffRock);
        cliff.position.set(side * (24 + Math.random() * 14), 8, (Math.random() - 0.5) * 12);
        cliff.scale.set(1.1 + Math.random() * 0.6, 0.9 + Math.random() * 0.55, 1.1);
        seg.group.add(cliff);
      }

      // Dramatic temple waterfall cascading beside path every few segments
      if (idx % 5 === 2) {
        this._addWaterfall(seg, Math.random() > 0.5 ? 1 : -1);
      }
    } else if (bId === 'JUNGLE') {
      // Dense green canopy forest framing the trail!
      for (let side = -1; side <= 1; side += 2) {
        for (let k = 0; k < 2; k++) {
          const z = (k === 0 ? -4.5 : 4.5) + (Math.random() - 0.5) * 2.4;
          this._addJungleTree(seg, side * (hw + 2.2 + Math.random() * 3.8), -0.5, z);
        }
        // Low lush fern bushes hugging curb
        const bush = new THREE.Mesh(
          new THREE.DodecahedronGeometry(1.15, 0),
          Math.random() > 0.5 ? this.mats.foliage1 : this.mats.foliage2
        );
        bush.position.set(side * (hw + 1.05), 0.55, (Math.random() - 0.5) * 8);
        bush.scale.set(1.1, 0.72, 1.3);
        seg.group.add(bush);

        // Occasional overgrown mossy ruin pillar
        if (idx % 4 === 1 && side === 1) {
          this._addAncientStatue(seg, side * (hw + 3.0), -0.2, -Math.PI / 2);
        }

        // Far jungle mountain peaks
        const cliff = new THREE.Mesh(this.geos.cliffTall, this.mats.foliageDark);
        cliff.position.set(side * 28, 4, 0);
        cliff.scale.set(1.5, 1.1, 1.4);
        seg.group.add(cliff);
      }
      // Overhanging jungle canopy arch occasionally
      if (idx % 2 === 0) {
        const archBranch = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 14, 7), this.mats.bark);
        archBranch.rotation.z = Math.PI / 2 + (Math.random() - 0.5) * 0.14;
        archBranch.position.set(0, 7.2, 0);
        seg.group.add(archBranch);
        for (let f = -2; f <= 2; f++) {
          const leaf = new THREE.Mesh(this.geos.canopySphere, this.mats.foliage2);
          leaf.position.set(f * 2.3, 8.2 + Math.random() * 0.8, (Math.random() - 0.5) * 1.4);
          leaf.scale.set(0.85, 0.55, 0.85);
          seg.group.add(leaf);
        }
      }
    } else if (bId === 'BRIDGE') {
      // Dramatic wooden suspension bridge posts, ropes, giant cliffs & waterfalls!
      for (let side = -1; side <= 1; side += 2) {
        for (let z = -6; z <= 6; z += 6) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 2.35, 0.45), this.mats.curbWood);
          post.position.set(side * (hw + 0.25), 0.95, z);
          post.castShadow = true;
          seg.group.add(post);
        }
        // Horizontal rope rails
        const ropeTop = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, this.cfg.SEGMENT_LENGTH, 6), this.mats.rope);
        ropeTop.rotation.x = Math.PI / 2;
        ropeTop.position.set(side * (hw + 0.25), 1.65, 0);
        seg.group.add(ropeTop);
        const ropeMid = ropeTop.clone();
        ropeMid.position.y = 0.95;
        seg.group.add(ropeMid);

        // Tall misty ravine cliffs
        const cliff = new THREE.Mesh(this.geos.cliffTall, this.mats.cliffRock);
        cliff.position.set(side * (24 + Math.random() * 8), 4, (Math.random() - 0.5) * 10);
        cliff.scale.set(1.25, 1.45, 1.25);
        seg.group.add(cliff);

        // Lantern posts
        if (idx % 2 === 0) {
          this._addTorch(seg, side * (hw + 0.25), 2.1, 0, 1.15);
        }
      }

      // Roaring dual waterfalls plunging into the chasm!
      if (idx % 2 === 0) {
        this._addWaterfall(seg, 1);
      }
      if (idx % 3 === 0) {
        this._addWaterfall(seg, -1);
      }
    } else if (bId === 'TUNNEL') {
      // Enclosed dramatic underground basalt cavern with ribs, torches & glowing crystals
      for (let z = -6; z <= 6; z += 6) {
        // Side wall piers + arched stone ceiling rib
        for (let side = -1; side <= 1; side += 2) {
          const wall = new THREE.Mesh(new THREE.BoxGeometry(2.6, 8.2, 6.2), this.mats.cliffDark);
          wall.position.set(side * (hw + 1.3), 3.6, z);
          seg.group.add(wall);
        }
        const arch = new THREE.Mesh(
          new THREE.TorusGeometry(hw + 0.7, 0.72, 7, 16, Math.PI),
          this.mats.curbTunnel
        );
        arch.position.set(0, 4.2, z);
        seg.group.add(arch);
      }
      // Overhead cavern ceiling cap
      const ceiling = new THREE.Mesh(
        new THREE.BoxGeometry(this.cfg.TRACK_WIDTH + 5.2, 2.2, this.cfg.SEGMENT_LENGTH + 0.2),
        this.mats.cliffDark
      );
      ceiling.position.set(0, 9.6, 0);
      seg.group.add(ceiling);

      // Wall torches casting dramatic amber atmosphere
      for (let side = -1; side <= 1; side += 2) {
        this._addTorch(seg, side * (hw + 0.05), 2.35, -3, 1.35);

        // Glowing jade/amber cave crystal clusters
        const cMat = Math.random() > 0.45 ? this.mats.crystalJade : this.mats.crystalAmber;
        const crys = new THREE.Mesh(this.geos.crystal, cMat);
        crys.position.set(side * (hw - 0.15), 1.35 + Math.random() * 1.4, 4.5);
        crys.rotation.z = side * 0.45;
        crys.scale.set(0.75, 1.45, 0.75);
        seg.group.add(crys);
      }
    }
  }

  _buildStartingSanctuary(seg) {
    // Dramatic golden temple altar gateway behind player on the start screen
    const gate = new THREE.Group();
    gate.position.set(0, 0, -2);
    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.9, 8.5, 2.2), this.mats.carvedWall);
    pL.position.set(-5.2, 4.25, 0);
    const pR = pL.clone();
    pR.position.x = 5.2;
    const lintel = new THREE.Mesh(new THREE.BoxGeometry(13.2, 2.1, 2.6), this.mats.carvedWall);
    lintel.position.set(0, 8.2, 0);
    const sunDisk = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.4, 16), this.mats.gold);
    sunDisk.rotation.x = Math.PI / 2;
    sunDisk.position.set(0, 8.2, -1.35);
    gate.add(pL, pR, lintel, sunDisk);
    seg.group.add(gate);
    this._addTorch(seg, -4.1, 2.5, -3.5, 1.75);
    this._addTorch(seg, 4.1, 2.5, -3.5, 1.75);
  }

  _buildArchway(seg, biomeId) {
    const hw = this.cfg.TRACK_WIDTH / 2 + 0.6;
    const mat = biomeId === 'TUNNEL' ? this.mats.curbTunnel : this.mats.carvedWall;
    const pL = new THREE.Mesh(new THREE.BoxGeometry(1.6, 7.6, 1.8), mat);
    pL.position.set(-hw, 3.8, 0);
    pL.castShadow = true;
    const pR = pL.clone();
    pR.position.x = hw;
    const beam = new THREE.Mesh(new THREE.BoxGeometry(hw * 2 + 2.4, 1.65, 2.1), mat);
    beam.position.set(0, 7.4, 0);
    const crest = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), this.mats.gold);
    crest.position.set(0, 8.6, 0);
    seg.group.add(pL, pR, beam, crest);
    this._addTorch(seg, -hw + 1.0, 2.4, 1.1, 1.45);
    this._addTorch(seg, hw - 1.0, 2.4, 1.1, 1.45);
  }

  _addAncientStatue(seg, x, y, rotY) {
    const g = new THREE.Group();
    g.position.set(x, y, 0);
    g.rotation.y = rotY;
    const base = new THREE.Mesh(this.geos.statueBase, this.mats.pillarStone);
    base.position.y = 0.55;
    base.castShadow = true;
    const torso = new THREE.Mesh(this.geos.statueTorso, this.mats.pillarStone);
    torso.position.y = 2.25;
    torso.castShadow = true;
    const head = new THREE.Mesh(this.geos.statueHead, this.mats.pillarStone);
    head.position.y = 3.85;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.35, 0.4), this.mats.statueGold);
    crown.position.set(0, 4.35, 0.25);
    const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.12, 0.08), this.mats.crystalJade);
    eyeL.position.set(-0.22, 3.88, 0.45);
    const eyeR = eyeL.clone();
    eyeR.position.x = 0.22;
    g.add(base, torso, head, crown, eyeL, eyeR);
    seg.group.add(g);
  }

  _addJungleTree(seg, x, y, z) {
    const tree = new THREE.Group();
    tree.position.set(x, y, z);
    const hScale = 0.85 + Math.random() * 0.5;
    const trunk = new THREE.Mesh(this.geos.trunk, this.mats.bark);
    trunk.position.y = 3.4 * hScale;
    trunk.scale.set(1, hScale, 1);
    trunk.rotation.z = (Math.random() - 0.5) * 0.1;
    trunk.castShadow = true;
    tree.add(trunk);

    const fMat = Math.random() > 0.5 ? this.mats.foliage1 : this.mats.foliage2;
    const c1 = new THREE.Mesh(this.geos.canopySphere, fMat);
    c1.position.set(0, 6.8 * hScale, 0);
    c1.scale.set(1.25, 0.82, 1.25);
    const c2 = new THREE.Mesh(this.geos.canopySphere, this.mats.foliageDark);
    c2.position.set((Math.random() - 0.5) * 1.8, 7.6 * hScale, (Math.random() - 0.5) * 1.2);
    c2.scale.set(0.95, 0.65, 0.95);
    tree.add(c1, c2);
    seg.group.add(tree);
  }

  _addTorch(seg, x, y, z, flameSize) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.16, y, 6), this.mats.iron);
    post.position.set(x, y / 2, z);
    const bowl = new THREE.Mesh(this.geos.torchBowl, this.mats.iron);
    bowl.position.set(x, y + 0.08, z);
    const flame = new THREE.Sprite(this.mats.flameSprite);
    flame.position.set(x, y + 0.55, z);
    flame.scale.set(flameSize, flameSize * 1.2, 1);
    seg.group.add(post, bowl, flame);
    seg.flames.push({ sprite: flame, baseSize: flameSize, phase: Math.random() * 10 });
  }

  _addWaterfall(seg, side) {
    const x = side * 16.5;
    const cliff = new THREE.Mesh(new THREE.BoxGeometry(8, 30, 12), this.mats.cliffRock);
    cliff.position.set(x + side * 4.2, 2.5, 0);
    seg.group.add(cliff);

    const sheet = new THREE.Mesh(new THREE.PlaneGeometry(6.8, 28), this.mats.waterfall);
    sheet.position.set(x - side * 0.1, 2.2, 0);
    sheet.rotation.y = side > 0 ? -Math.PI / 2 : Math.PI / 2;
    seg.group.add(sheet);

    const mist = new THREE.Sprite(this.mats.mist);
    mist.position.set(x - side * 1.5, -10.5, 0);
    mist.scale.set(13, 8, 1);
    seg.group.add(mist);
  }

  // ===== OBSTACLE PATTERNS (always solvable!) =====
  _populatePattern(seg, difficulty) {
    const r = Math.random();
    const lanes = [0, 1, 2];

    if (r < 0.16) {
      // Pattern 1: Single Fallen Tree + jumping coin arc
      const l = lanes[Math.floor(Math.random() * 3)];
      this._placeObstacle(seg, 'FALLEN_TREE', l, 0);
      this._placeJumpArcCoins(seg, l, 0);
      const other = (l + 1) % 3;
      this._placeCoinLine(seg, other, -6, 6, 4, 1.05);
    } else if (r < 0.31) {
      // Pattern 2: Ancient Stone Walls blocking 2 lanes (1 safe open lane with coins!)
      const safe = Math.floor(Math.random() * 3);
      lanes.forEach((l) => {
        if (l !== safe) this._placeObstacle(seg, 'STONE_WALL', l, 0);
      });
      this._placeCoinLine(seg, safe, -6.5, 6.5, 5, 1.05);
    } else if (r < 0.44) {
      // Pattern 3: Overhead Moving Slide Trap across track (SLIDE UNDER!)
      this._placeObstacle(seg, 'MOVING_TRAP', 1, 0);
      // Low coin line encouraging a crisp slide!
      const cLane = Math.floor(Math.random() * 3);
      this._placeCoinLine(seg, cLane, -5.5, 5.5, 5, 0.58);
    } else if (r < 0.58) {
      // Pattern 4: Rolling Boulder barreling down one lane!
      const bLane = Math.floor(Math.random() * 3);
      this._placeObstacle(seg, 'ROLLING_ROCK', bLane, -5.5);
      const safe = (bLane + (Math.random() > 0.5 ? 1 : 2)) % 3;
      this._placeCoinLine(seg, safe, -6, 6, 5, 1.05);
      if (difficulty > 0.25) {
        const third = 3 - bLane - safe;
        this._placeObstacle(seg, 'ANCIENT_PILLAR', third, 3.2);
      }
    } else if (r < 0.72) {
      // Pattern 5: Fire Obstacle trap line!
      const fLane = Math.floor(Math.random() * 3);
      this._placeObstacle(seg, 'FIRE_OBSTACLE', fLane, 0);
      this._placeJumpArcCoins(seg, fLane, 0);
      if (difficulty > 0.2) {
        const f2 = (fLane + 1) % 3;
        this._placeObstacle(seg, 'FIRE_OBSTACLE', f2, -4.5);
      }
    } else if (r < 0.85) {
      // Pattern 6: Ancient Pillar slalom!
      const l1 = Math.floor(Math.random() * 3);
      const l2 = (l1 + 1 + Math.floor(Math.random() * 2)) % 3;
      this._placeObstacle(seg, 'ANCIENT_PILLAR', l1, 4.2);
      this._placeObstacle(seg, 'ANCIENT_PILLAR', l2, -4.2);
      const mid = 3 - l1 - l2;
      this._placeCoinLine(seg, mid, -6, 6, 5, 1.05);
    } else {
      // Pattern 7: Swinging Pendulum Blade Trap sweeping overhead + side coins!
      this._placeObstacle(seg, 'MOVING_PENDULUM', 1, 0);
      this._placeCoinLine(seg, Math.floor(Math.random() * 3), -6, 6, 4, 1.05);
    }
  }

  _placeObstacle(seg, type, lane, localZ) {
    const x = this.cfg.LANES[lane];
    let mesh;
    let ob;

    if (type === 'FALLEN_TREE') {
      mesh = new THREE.Group();
      mesh.position.set(x, 0.45, localZ);
      const log = new THREE.Mesh(this.geos.log, this.mats.bark);
      log.rotation.z = Math.PI / 2;
      log.castShadow = true;
      log.receiveShadow = true;
      mesh.add(log);
      // Small mossy tufts on log
      const moss = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.22, 0.45), this.mats.mossStone);
      moss.position.set(0.35, 0.42, 0);
      mesh.add(moss);
      ob = {
        type,
        mesh,
        localX: x,
        localZ,
        halfW: 1.18,
        halfD: 0.46,
        minY: 0,
        maxY: 0.96, // Jump cleanly over!
        action: 'jump',
      };
    } else if (type === 'STONE_WALL') {
      mesh = new THREE.Group();
      mesh.position.set(x, 1.18, localZ);
      const block = new THREE.Mesh(this.geos.wallBlock, this.mats.carvedWall);
      block.castShadow = true;
      block.receiveShadow = true;
      mesh.add(block);
      const top = new THREE.Mesh(new THREE.BoxGeometry(2.72, 0.28, 1.25), this.mats.pillarStone);
      top.position.y = 1.25;
      mesh.add(top);
      ob = {
        type,
        mesh,
        localX: x,
        localZ,
        halfW: 1.18,
        halfD: 0.56,
        minY: 0,
        maxY: 2.6,
        action: 'dodge',
      };
    } else if (type === 'ANCIENT_PILLAR') {
      mesh = new THREE.Group();
      mesh.position.set(x, 0, localZ);
      const pil = new THREE.Mesh(this.geos.pillar, this.mats.pillarStone);
      pil.position.y = 2.6;
      pil.scale.set(0.9, 1.0, 0.9);
      pil.castShadow = true;
      mesh.add(pil);
      const cap = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.35, 1.65), this.mats.statueGold);
      cap.position.y = 0.22;
      mesh.add(cap);
      ob = {
        type,
        mesh,
        localX: x,
        localZ,
        halfW: 0.78,
        halfD: 0.78,
        minY: 0,
        maxY: 5.2,
        action: 'dodge',
      };
    } else if (type === 'ROLLING_ROCK') {
      mesh = new THREE.Mesh(this.geos.boulder, this.mats.cliffRock);
      mesh.position.set(x, 1.15, localZ);
      mesh.castShadow = true;
      ob = {
        type,
        mesh,
        localX: x,
        localZ,
        halfW: 0.96,
        halfD: 0.96,
        minY: 0,
        maxY: 2.25,
        phase: Math.random() * 10,
        action: 'dodge',
      };
    } else if (type === 'FIRE_OBSTACLE') {
      mesh = new THREE.Group();
      mesh.position.set(x, 0, localZ);
      const grate = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.24, 1.35), this.mats.iron);
      grate.position.y = 0.12;
      mesh.add(grate);
      // Glowing embers bed
      const embers = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.14, 0.95),
        new THREE.MeshBasicMaterial({ color: 0xff4500 })
      );
      embers.position.y = 0.26;
      mesh.add(embers);
      // 3 vibrant animated fire sprites
      const fireCore = new THREE.Group();
      fireCore.position.y = 0.75;
      for (let i = -1; i <= 1; i++) {
        const sp = new THREE.Sprite(this.mats.flameSprite);
        sp.position.set(i * 0.56, i === 0 ? 0.18 : 0, 0);
        sp.scale.set(1.25, 1.65, 1);
        fireCore.add(sp);
      }
      mesh.add(fireCore);
      ob = {
        type,
        mesh,
        fireCore,
        localX: x,
        localZ,
        halfW: 0.95,
        halfD: 0.55,
        minY: 0,
        maxY: 1.05, // Jump cleanly over the flame burst!
        phase: Math.random() * 10,
        action: 'jump',
      };
    } else if (type === 'MOVING_TRAP') {
      // Full-width low ancient gate beam with spikes — SLIDE RIGHT UNDER!
      mesh = new THREE.Group();
      mesh.position.set(0, 0, localZ);
      const postL = new THREE.Mesh(new THREE.BoxGeometry(0.62, 4.4, 0.62), this.mats.pillarStone);
      postL.position.set(-4.35, 2.2, 0);
      postL.castShadow = true;
      const postR = postL.clone();
      postR.position.x = 4.35;
      const beam = new THREE.Mesh(new THREE.BoxGeometry(9.2, 1.25, 0.68), this.mats.carvedWall);
      beam.position.set(0, 1.88, 0);
      beam.castShadow = true;
      mesh.add(postL, postR, beam);
      // Warning spikes pointing downward (bottom edge sits at y = 1.05 -> slide height is 0.78!)
      for (let s = -3.4; s <= 3.4; s += 0.95) {
        const sp = new THREE.Mesh(this.geos.spike, this.mats.iron);
        sp.rotation.x = Math.PI;
        sp.position.set(s, 1.18, 0);
        mesh.add(sp);
      }
      // Subtle glowing rune floor indicator showing slide zone
      const rune = new THREE.Mesh(new THREE.PlaneGeometry(8.2, 0.5), this.mats.dangerRune);
      rune.rotation.x = -Math.PI / 2;
      rune.position.set(0, 0.03, 0.85);
      mesh.add(rune);

      ob = {
        type,
        mesh,
        localX: 0,
        localZ,
        halfW: 4.3,
        halfD: 0.45,
        minY: 1.02, // Clear when sliding!
        maxY: 2.9,
        action: 'slide',
      };
    } else if (type === 'MOVING_PENDULUM') {
      // Giant swinging ancient pendulum blade sweeping across lanes!
      const pivot = new THREE.Group();
      pivot.position.set(0, 4.8, localZ);
      const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 3.6, 8), this.mats.iron);
      rod.position.y = -1.8;
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.15, 0.24, 16), this.mats.gold);
      blade.rotation.x = Math.PI / 2;
      blade.position.y = -3.55;
      blade.castShadow = true;
      const edgeRing = new THREE.Mesh(new THREE.TorusGeometry(1.18, 0.08, 6, 16), this.mats.iron);
      edgeRing.position.y = -3.55;
      pivot.add(rod, blade, edgeRing);

      // Overhead support frame
      const frame = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.7, 0.7), this.mats.pillarStone);
      frame.position.set(0, 4.95, localZ);
      seg.group.add(frame);

      mesh = pivot;
      ob = {
        type,
        mesh,
        localX: 0,
        currentX: 0,
        localZ,
        halfW: 0.92,
        halfD: 0.42,
        minY: 0,
        maxY: 2.15,
        swingSpeed: 1.9 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        action: 'dodge',
      };
    }

    if (mesh && ob) {
      seg.group.add(mesh);
      seg.obstacles.push(ob);
    }
  }

  // ===== COLLECTIBLES =====
  _placeCoinLine(seg, lane, zStart, zEnd, count, y) {
    const x = this.cfg.LANES[lane];
    for (let i = 0; i < count; i++) {
      const t = count === 1 ? 0.5 : i / (count - 1);
      const z = zStart + (zEnd - zStart) * t;
      this._addCoin(seg, x, y, z);
    }
  }

  _placeJumpArcCoins(seg, lane, centerZ) {
    const x = this.cfg.LANES[lane];
    const pts = [-3.2, -1.6, 0, 1.6, 3.2];
    pts.forEach((dz, i) => {
      const h = 1.05 + Math.sin((i / (pts.length - 1)) * Math.PI) * 1.95;
      this._addCoin(seg, x, h, centerZ + dz);
    });
  }

  _placeGapJumpCoins(seg, lane) {
    this._placeJumpArcCoins(seg, lane, 0);
  }

  _addCoin(seg, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const body = new THREE.Mesh(this.geos.coin, this.mats.gold);
    body.rotation.x = Math.PI / 2;
    const rim = new THREE.Mesh(this.geos.coinRim, this.mats.doubleGold);
    g.add(body, rim);
    const halo = new THREE.Sprite(this.mats.glowGold);
    halo.scale.set(1.35, 1.35, 1);
    g.add(halo);
    seg.group.add(g);
    seg.collectibles.push({
      type: 'coin',
      mesh: g,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      collected: false,
      magnetized: false,
    });
  }

  _addGem(seg, x, y, z) {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    const gem = new THREE.Mesh(this.geos.gem, this.mats.gem);
    gem.scale.set(0.95, 1.3, 0.95);
    g.add(gem);
    const halo = new THREE.Sprite(this.mats.glowJade);
    halo.scale.set(1.9, 1.9, 1);
    g.add(halo);
    seg.group.add(g);
    seg.collectibles.push({
      type: 'gem',
      mesh: g,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      collected: false,
      magnetized: false,
    });
  }

  _placePowerUp(seg) {
    const types = ['magnet', 'shield', 'boost', 'double'];
    const type = types[Math.floor(Math.random() * types.length)];
    const lane = Math.floor(Math.random() * 3);
    const x = this.cfg.LANES[lane];
    const z = (Math.random() - 0.5) * 6;
    const y = 1.45;

    const g = new THREE.Group();
    g.position.set(x, y, z);

    // Floating rune ring base
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.62, 0.055, 8, 24),
      type === 'magnet'
        ? this.mats.magnetRed
        : type === 'shield'
        ? this.mats.shieldCyan
        : type === 'boost'
        ? this.mats.boostOrange
        : this.mats.doubleGold
    );
    g.add(ring);

    if (type === 'magnet') {
      const horseshoe = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.09, 8, 16, Math.PI),
        this.mats.magnetRed
      );
      horseshoe.position.y = -0.05;
      const tipL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.16, 0.18), this.mats.gold);
      tipL.position.set(-0.32, -0.1, 0);
      const tipR = tipL.clone();
      tipR.position.x = 0.32;
      g.add(horseshoe, tipL, tipR);
    } else if (type === 'shield') {
      const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(0.34, 1), this.mats.shieldCyan);
      g.add(orb);
    } else if (type === 'boost') {
      const bolt = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.72, 4), this.mats.boostOrange);
      bolt.rotation.z = -0.3;
      g.add(bolt);
    } else {
      const d1 = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.26, 0.08, 14), this.mats.doubleGold);
      d1.rotation.x = Math.PI / 2;
      d1.position.set(-0.14, 0.06, 0.06);
      const d2 = d1.clone();
      d2.position.set(0.14, -0.06, -0.06);
      g.add(d1, d2);
    }

    const halo = new THREE.Sprite(
      type === 'shield' ? this.mats.glowJade : this.mats.glowGold
    );
    halo.scale.set(2.2, 2.2, 1);
    g.add(halo);

    seg.group.add(g);
    seg.powerups.push({
      type,
      mesh: g,
      baseY: y,
      phase: Math.random() * Math.PI * 2,
      collected: false,
    });
  }
}

window.LTR.WorldManager = WorldManager;
