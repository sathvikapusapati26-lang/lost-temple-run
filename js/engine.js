/* Core Three.js Endless Runner Engine */
window.LTR = window.LTR || {};

class TempleRunEngine {
  constructor(container, onStateChange) {
    this.container = container;
    this.onStateChange = onStateChange;
    this.cfg = window.LTR.CONFIG;

    this.audio = new window.LTR.SoundEngine();
    this.textures = new window.LTR.TextureBank();

    // Load persisted scores
    const S = this.cfg.STORAGE;
    this.bestScore = parseInt(localStorage.getItem(S.BEST_SCORE) || '0', 10) || 0;
    this.bestDistance = parseInt(localStorage.getItem(S.BEST_DISTANCE) || '0', 10) || 0;
    this.totalCoins = parseInt(localStorage.getItem(S.TOTAL_COINS) || '0', 10) || 0;

    // Scene & Renderer
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(this.cfg.BIOMES[0].fogColor);
    this.scene.fog = new THREE.Fog(
      this.cfg.BIOMES[0].fogColor,
      this.cfg.BIOMES[0].fogNear,
      this.cfg.BIOMES[0].fogFar
    );

    const w = Math.max(1, container.clientWidth);
    const h = Math.max(1, container.clientHeight);

    this.camera = new THREE.PerspectiveCamera(62, w / h, 0.1, 220);
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setSize(w, h);
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    if (THREE.SRGBColorSpace) {
      this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    }
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    container.appendChild(this.renderer.domElement);

    // Sky Dome
    const skyMat = new THREE.MeshBasicMaterial({
      map: this.textures.skyGradient,
      side: THREE.BackSide,
      fog: false,
    });
    this.skyDome = new THREE.Mesh(new THREE.SphereGeometry(165, 24, 14), skyMat);
    this.scene.add(this.skyDome);

    // Lighting Rig
    this.ambientLight = new THREE.AmbientLight(0xffffff, 0.3);
    this.scene.add(this.ambientLight);

    this.hemiLight = new THREE.HemisphereLight(0xffe4b5, 0x4b3b28, 0.85);
    this.scene.add(this.hemiLight);

    this.sunLight = new THREE.DirectionalLight(0xffd28a, 1.65);
    this.sunLight.position.set(16, 28, 12);
    this.sunLight.castShadow = true;
    this.sunLight.shadow.mapSize.width = 1024;
    this.sunLight.shadow.mapSize.height = 1024;
    this.sunLight.shadow.camera.near = 2;
    this.sunLight.shadow.camera.far = 90;
    this.sunLight.shadow.camera.left = -18;
    this.sunLight.shadow.camera.right = 18;
    this.sunLight.shadow.camera.top = 24;
    this.sunLight.shadow.camera.bottom = -18;
    this.sunLight.shadow.bias = -0.0005;
    this.scene.add(this.sunLight);
    this.scene.add(this.sunLight.target);

    // World & Characters
    this.world = new window.LTR.WorldManager(this.scene, this.textures);
    this.explorer = window.LTR.createExplorer(this.textures);
    this.guardian = window.LTR.createGuardian(this.textures);
    this.scene.add(this.explorer.root);
    this.scene.add(this.guardian.root);

    // Atmospheric floating dust / pollen / ember particles
    this._initAmbientParticles();
    this._initBurstPool();

    // Smooth color interpolation targets
    this.curFogColor = new THREE.Color(this.cfg.BIOMES[0].fogColor);
    this.curHemiSky = new THREE.Color(this.cfg.BIOMES[0].hemiSky);
    this.curHemiGround = new THREE.Color(this.cfg.BIOMES[0].hemiGround);
    this.curSunColor = new THREE.Color(this.cfg.BIOMES[0].sunColor);

    // Game State
    this.mode = 'menu'; // 'menu' | 'playing' | 'paused' | 'gameover'
    this.time = 0;
    this.rafId = null;
    this.lastFrameTime = 0;
    this.lastEmitTime = 0;
    this.flashToken = 0;
    this.toastToken = 0;
    this.bannerToken = 0;
    this.activeFlash = null;
    this.activeToast = null;
    this.activeBanner = null;

    this._resetRunState();
    this.world.reset();
    this._positionMenuCharacters();

    // Bind events
    this._bindEvents();
    this._emitState(true);

    // Kick off render loop
    this.lastFrameTime = performance.now();
    this._loop(this.lastFrameTime);
  }

  _initAmbientParticles() {
    const count = 90;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 28;
      positions[i * 3 + 1] = 0.5 + Math.random() * 9;
      positions[i * 3 + 2] = -Math.random() * 60 + 8;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffe49e,
      size: 0.22,
      map: this.textures.softGlow,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    this.ambientPoints = new THREE.Points(geo, mat);
    this.scene.add(this.ambientPoints);
  }

  _initBurstPool() {
    this.bursts = [];
    this.burstGeo = new THREE.OctahedronGeometry(0.14, 0);
  }

  _spawnBurst(pos, color, count, speed) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 1 });
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(this.burstGeo, mat.clone());
      m.position.copy(pos);
      const ang = Math.random() * Math.PI * 2;
      const elev = Math.random() * 0.9 + 0.2;
      const spd = (0.5 + Math.random() * 0.7) * (speed || 5.5);
      const vx = Math.cos(ang) * spd;
      const vy = elev * spd;
      const vz = Math.sin(ang) * spd;
      this.scene.add(m);
      this.bursts.push({
        mesh: m,
        vx,
        vy,
        vz,
        life: 0.45 + Math.random() * 0.25,
        age: 0,
      });
    }
  }

  _resetRunState() {
    this.laneIndex = 1;
    this.playerX = 0;
    this.playerY = 0;
    this.playerZ = 0;
    this.playerVY = 0;
    this.grounded = true;
    this.fallingInGap = false;
    this.overGap = false;
    this.coyoteTimer = 0;

    this.sliding = false;
    this.slideTimer = 0;
    this.bankAngle = 0;
    this.runPhase = 0;
    this.lastFootstepHalf = 0;

    this.speed = this.cfg.INITIAL_SPEED;
    this.distance = 0;
    this.score = 0;
    this.bonusScore = 0;
    this.coins = 0;
    this.gems = 0;
    this.isNewBest = false;
    this.causeOfDeath = '';

    this.stumbleTimer = 0;
    this.guardianDanger = 0.22; // 0 = far, 1 = catching explorer!
    this.guardianZOffset = 5.4;

    this.activeToast = null;
    this.activeFlash = null;
    this.activeBanner = null;

    this.powerups = {
      magnet: 0,
      shield: 0,
      boost: 0,
      double: 0,
    };

    // Input buffer
    this.bufferedAction = null;
    this.bufferedTimer = 0;

    // Camera shake
    this.shakeAmount = 0;
    this.currentBiomeId = this.cfg.BIOMES[0].id;
    this.currentBiome = this.cfg.BIOMES[0];

    this.explorer.root.position.set(0, 0, 0);
    this.explorer.root.rotation.set(0, 0, 0);
  }

  _positionMenuCharacters() {
    this.explorer.root.position.set(0, 0, 0);
    this.explorer.root.rotation.set(0, Math.PI * 0.08, 0);
    this.guardian.root.position.set(0, 0, 5.8);
    this.guardian.root.rotation.set(0, 0, 0);
    this.camera.position.set(2.8, 2.65, -7.2);
    this.camera.lookAt(0, 1.15, 2.2);
  }

  // ===== PUBLIC CONTROLS =====
  startGame() {
    this.audio.unlock();
    this.audio.playGuardianRoar();
    this.audio.startMusic();
    this.audio.setMusicIntensity(0.1);

    // Clear active bursts
    this.bursts.forEach((b) => this.scene.remove(b.mesh));
    this.bursts = [];

    this._resetRunState();
    this.world.reset();
    this.mode = 'playing';
    this.guardianDanger = 0.55; // Guardian starts close and roaring!
    this.shakeAmount = 0.28;
    this.explorer.root.rotation.set(0, 0, 0);
    this.guardian.root.rotation.set(0, 0, 0);

    this._triggerBanner(this.cfg.BIOMES[0].name, 'Escape the Awakened Temple!');
    this._emitState(true);
  }

  pauseGame() {
    if (this.mode !== 'playing') return;
    this.mode = 'paused';
    this.audio.stopMusic();
    this._emitState(true);
  }

  resumeGame() {
    if (this.mode !== 'paused') return;
    this.mode = 'playing';
    this.lastFrameTime = performance.now();
    this.audio.startMusic();
    this._emitState(true);
  }

  returnToMenu() {
    this.mode = 'menu';
    this.audio.stopMusic();
    this._resetRunState();
    this.world.reset();
    this._positionMenuCharacters();
    this._emitState(true);
  }

  toggleMusic() {
    this.audio.unlock();
    this.audio.setMusicEnabled(!this.audio.musicEnabled);
    this._emitState(true);
  }

  toggleSfx() {
    this.audio.unlock();
    this.audio.setSfxEnabled(!this.audio.sfxEnabled);
    this._emitState(true);
  }

  // Directional actions callable from keyboard, touch swipe, or UI buttons
  moveLeft() {
    if (this.mode !== 'playing' || this.fallingInGap) return;
    if (this.laneIndex > 0) {
      this.laneIndex--;
      this.bankAngle = 0.28;
      this.audio.playLaneSwitch();
    }
  }

  moveRight() {
    if (this.mode !== 'playing' || this.fallingInGap) return;
    if (this.laneIndex < 2) {
      this.laneIndex++;
      this.bankAngle = -0.28;
      this.audio.playLaneSwitch();
    }
  }

  jump() {
    if (this.mode !== 'playing' || this.fallingInGap) return;
    if (this.grounded || this.coyoteTimer > 0) {
      this._executeJump();
    } else {
      this.bufferedAction = 'jump';
      this.bufferedTimer = this.cfg.INPUT_BUFFER_TIME;
    }
  }

  slide() {
    if (this.mode !== 'playing' || this.fallingInGap) return;
    if (this.grounded) {
      this._executeSlide();
    } else {
      // Snappy fast-drop directly into slide!
      this.playerVY = Math.min(this.playerVY, this.cfg.FAST_DROP_VELOCITY);
      this.bufferedAction = 'slide';
      this.bufferedTimer = this.cfg.INPUT_BUFFER_TIME + 0.14;
    }
  }

  _executeJump() {
    this.playerVY = this.cfg.JUMP_VELOCITY;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.sliding = false;
    this.slideTimer = 0;
    this.audio.playJump();
    this._spawnBurst(new THREE.Vector3(this.playerX, 0.18, this.playerZ), 0xd8c39a, 5, 3.2);
  }

  _executeSlide() {
    this.sliding = true;
    this.slideTimer = this.cfg.SLIDE_DURATION;
    this.audio.playSlide();
    this._spawnBurst(new THREE.Vector3(this.playerX, 0.15, this.playerZ + 0.3), 0xc7a97b, 6, 3.5);
  }

  _triggerFlash(type) {
    this.flashToken++;
    this.activeFlash = { type, id: this.flashToken };
    this._emitState(true);
    setTimeout(() => {
      if (this.activeFlash && this.activeFlash.id === this.flashToken) {
        this.activeFlash = null;
        this._emitState(true);
      }
    }, 240);
  }

  _triggerToast(text) {
    this.toastToken++;
    const tok = this.toastToken;
    this.activeToast = { text, id: tok };
    this._emitState(true);
    setTimeout(() => {
      if (this.activeToast && this.activeToast.id === tok) {
        this.activeToast = null;
        this._emitState(true);
      }
    }, 1250);
  }

  _triggerBanner(title, subtitle) {
    this.bannerToken++;
    const tok = this.bannerToken;
    this.activeBanner = { title, subtitle, id: tok };
    this._emitState(true);
    setTimeout(() => {
      if (this.activeBanner && this.activeBanner.id === tok) {
        this.activeBanner = null;
        this._emitState(true);
      }
    }, 2700);
  }

  // ===== INPUT BINDINGS =====
  _bindEvents() {
    this._onResize = () => {
      const w = Math.max(1, this.container.clientWidth);
      const h = Math.max(1, this.container.clientHeight);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.renderer.setSize(w, h);
    };
    window.addEventListener('resize', this._onResize);

    this._onKeyDown = (e) => {
      const code = e.code;
      if (
        code === 'ArrowLeft' ||
        code === 'ArrowRight' ||
        code === 'ArrowUp' ||
        code === 'ArrowDown' ||
        code === 'Space'
      ) {
        e.preventDefault();
      }
      if (e.repeat) return;

      if (code === 'KeyM') {
        this.toggleMusic();
        return;
      }
      if (code === 'KeyP' || code === 'Escape') {
        if (this.mode === 'playing') this.pauseGame();
        else if (this.mode === 'paused') this.resumeGame();
        return;
      }
      if (this.mode === 'menu' && (code === 'Space' || code === 'Enter')) {
        this.startGame();
        return;
      }
      if (this.mode === 'gameover' && (code === 'Space' || code === 'Enter' || code === 'KeyR')) {
        this.startGame();
        return;
      }
      if (this.mode !== 'playing') return;

      if (code === 'ArrowLeft' || code === 'KeyA') this.moveLeft();
      else if (code === 'ArrowRight' || code === 'KeyD') this.moveRight();
      else if (code === 'ArrowUp' || code === 'KeyW' || code === 'Space') this.jump();
      else if (code === 'ArrowDown' || code === 'KeyS') this.slide();
    };
    window.addEventListener('keydown', this._onKeyDown);

    // Touch & pointer swipe gestures on canvas
    let startX = 0;
    let startY = 0;
    let tracking = false;
    let swiped = false;
    const threshold = 28;

    const onDown = (x, y) => {
      if (this.mode !== 'playing') return;
      startX = x;
      startY = y;
      tracking = true;
      swiped = false;
    };

    const onMove = (x, y) => {
      if (!tracking || swiped || this.mode !== 'playing') return;
      const dx = x - startX;
      const dy = y - startY;
      if (Math.hypot(dx, dy) < threshold) return;
      swiped = true;
      if (Math.abs(dx) > Math.abs(dy)) {
        if (dx < 0) this.moveLeft();
        else this.moveRight();
      } else {
        if (dy < 0) this.jump();
        else this.slide();
      }
    };

    const onUp = () => {
      tracking = false;
      swiped = false;
    };

    const el = this.renderer.domElement;
    this._onTouchStart = (e) => {
      if (e.touches.length > 0) onDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    this._onTouchMove = (e) => {
      if (e.touches.length > 0) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };
    this._onPointerDown = (e) => {
      if (e.pointerType === 'mouse') onDown(e.clientX, e.clientY);
    };
    this._onPointerMove = (e) => {
      if (e.pointerType === 'mouse') onMove(e.clientX, e.clientY);
    };
    this._onPointerUp = onUp;

    el.addEventListener('touchstart', this._onTouchStart, { passive: true });
    el.addEventListener('touchmove', this._onTouchMove, { passive: true });
    el.addEventListener('touchend', this._onPointerUp, { passive: true });
    el.addEventListener('pointerdown', this._onPointerDown);
    window.addEventListener('pointermove', this._onPointerMove);
    window.addEventListener('pointerup', this._onPointerUp);
  }

  dispose() {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.audio.stopMusic();
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('keydown', this._onKeyDown);
    window.removeEventListener('pointermove', this._onPointerMove);
    window.removeEventListener('pointerup', this._onPointerUp);
    const el = this.renderer.domElement;
    el.removeEventListener('touchstart', this._onTouchStart);
    el.removeEventListener('touchmove', this._onTouchMove);
    el.removeEventListener('touchend', this._onPointerUp);
    el.removeEventListener('pointerdown', this._onPointerDown);
    if (el.parentNode) el.parentNode.removeChild(el);
    this.renderer.dispose();
  }

  // ===== MAIN LOOP =====
  _loop(now) {
    this.rafId = requestAnimationFrame((t) => this._loop(t));
    const rawDt = (now - this.lastFrameTime) / 1000;
    this.lastFrameTime = now;
    const dt = Math.min(0.05, Math.max(0.001, rawDt));

    if (this.mode !== 'paused') {
      this.time += dt;
      this._update(dt);
    }

    this.renderer.render(this.scene, this.camera);
  }

  _update(dt) {
    // Update particle bursts always for visual polish
    this._updateBursts(dt);

    if (this.mode === 'menu') {
      this.world.update(0, 0, this.time, dt);
      this.explorer.update(dt, this.time, {
        mode: 'menu',
        speed: 0,
        shieldActive: false,
        magnetActive: false,
        boostActive: false,
        heightAboveGround: 0,
        overGap: false,
        bankAngle: 0,
      });
      this.guardian.update(dt, this.time, 0, true);
      // Heroic slow camera orbit showcasing explorer + glowing artifact + temple + lurking guardian!
      this.camera.position.set(
        Math.sin(this.time * 0.35) * 2.8 + 1.6,
        2.65 + Math.sin(this.time * 0.6) * 0.18,
        -7.4 + Math.cos(this.time * 0.35) * 0.5
      );
      this.camera.lookAt(0, 1.05, 2.2);
      this._updateAmbientParticles(0, dt);
      this._updateLightingTargets(this.cfg.BIOMES[0], dt);
      return;
    }

    if (this.mode === 'gameover') {
      this.world.update(this.playerZ, 0, this.time, dt);
      this.explorer.update(dt, this.time, {
        mode: 'collided',
        speed: 0,
        shieldActive: false,
        magnetActive: false,
        boostActive: false,
        heightAboveGround: Math.max(0, this.playerY),
        overGap: this.fallingInGap,
        bankAngle: 0,
      });
      this.guardian.update(dt, this.time, 0, true);
      if (this.fallingInGap) {
        this.playerY -= 16 * dt;
        this.explorer.root.position.y = this.playerY;
        this.explorer.root.rotation.x += dt * 2.2;
      }
      this.shakeAmount = Math.max(0, this.shakeAmount - dt * 1.8);
      this._updateCamera(dt, 0);
      return;
    }

    // ===== PLAYING =====
    // Progressive speed ramp
    this.speed = Math.min(this.cfg.MAX_SPEED, this.speed + this.cfg.SPEED_RAMP_PER_SEC * dt);
    const boostActive = this.powerups.boost > 0;
    const effectiveSpeed = boostActive ? this.speed * this.cfg.SPEED_BOOST_MULTIPLIER : this.speed;

    // Intensity scales dynamic background music tempo & percussion
    const intensity = Math.min(1, (this.speed - this.cfg.INITIAL_SPEED) / (this.cfg.MAX_SPEED - this.cfg.INITIAL_SPEED));
    this.audio.setMusicIntensity(boostActive ? 1 : intensity);

    // Move explorer forward along -Z
    const dz = effectiveSpeed * dt;
    this.playerZ -= dz;
    this.distance += dz;
    this.score = Math.floor(this.distance * this.cfg.DISTANCE_SCORE_RATE) + this.bonusScore;

    // Tick power-up timers
    Object.keys(this.powerups).forEach((key) => {
      if (this.powerups[key] > 0) {
        this.powerups[key] = Math.max(0, this.powerups[key] - dt);
      }
    });

    // Biome transition check
    const biome = this.world.getBiomeAtDistance(this.distance);
    if (biome.id !== this.currentBiomeId) {
      this.currentBiomeId = biome.id;
      this.currentBiome = biome;
      this._triggerBanner(biome.name, biome.subtitle);
    }
    this._updateLightingTargets(biome, dt);

    // Stumble cooldown & guardian distance dynamics
    if (this.stumbleTimer > 0) {
      this.stumbleTimer = Math.max(0, this.stumbleTimer - dt);
    }
    if (!boostActive) {
      this.guardianDanger = Math.max(0.08, this.guardianDanger - dt / this.cfg.GUARDIAN_RECOVERY_TIME);
    } else {
      this.guardianDanger = Math.max(0.0, this.guardianDanger - dt * 0.45);
    }

    // Horizontal lane interpolation
    const targetX = this.cfg.LANES[this.laneIndex];
    const diffX = targetX - this.playerX;
    this.playerX += diffX * Math.min(1, dt * this.cfg.LANE_SWITCH_SPEED);
    this.bankAngle = -diffX * 0.14;

    // Input buffer countdown
    if (this.bufferedTimer > 0) {
      this.bufferedTimer -= dt;
      if (this.bufferedTimer <= 0) this.bufferedAction = null;
    }

    // Slide countdown
    if (this.sliding) {
      this.slideTimer -= dt;
      if (this.slideTimer <= 0) {
        this.sliding = false;
        this.slideTimer = 0;
      }
    }

    // Gap check underneath player
    this.overGap = this._isOverGap(this.playerX, this.playerZ);

    // Vertical physics & jumping
    if (!this.grounded || this.overGap || this.fallingInGap) {
      if (this.grounded && this.overGap && !this.fallingInGap) {
        this.grounded = false;
        this.coyoteTimer = this.cfg.COYOTE_TIME;
      }
      if (this.coyoteTimer > 0) {
        this.coyoteTimer -= dt;
      }
      this.playerVY -= this.cfg.GRAVITY * dt;
      this.playerY += this.playerVY * dt;

      if (this.playerY <= 0 && !this.overGap && !this.fallingInGap) {
        this.playerY = 0;
        this.playerVY = 0;
        this.grounded = true;
        this._spawnBurst(new THREE.Vector3(this.playerX, 0.08, this.playerZ), 0xbca67c, 4, 2.5);
        // Execute buffered action immediately on landing!
        if (this.bufferedAction === 'jump') {
          this.bufferedAction = null;
          this._executeJump();
        } else if (this.bufferedAction === 'slide') {
          this.bufferedAction = null;
          this._executeSlide();
        }
      } else if (this.overGap && this.playerY < -0.55) {
        if (this.powerups.shield > 0) {
          // Shield heroically rescues player from a chasm fall!
          this.powerups.shield = 0;
          this.playerY = 0.8;
          this.playerVY = this.cfg.JUMP_VELOCITY * 0.92;
          this.overGap = false;
          this.audio.playShieldBreak();
          this._triggerFlash('shield');
          this._triggerToast('SHIELD SAVED!');
          this._spawnBurst(new THREE.Vector3(this.playerX, 0.9, this.playerZ), 0x2ee6a8, 16, 7);
        } else if (this.powerups.boost > 0) {
          // Speed Boost glides across gaps!
          this.playerY = Math.max(0.2, this.playerY);
          this.playerVY = 0;
        } else if (!this.fallingInGap) {
          this.fallingInGap = true;
          this._triggerGameOver('Fell into the Chasm');
          return;
        }
      }
    }

    // Apply explorer transform
    this.explorer.root.position.set(this.playerX, this.playerY, this.playerZ);

    // Running animation & synced footstep audio
    if (this.grounded && !this.sliding) {
      const prevStep = Math.floor(this.runPhase / Math.PI);
      this.runPhase += effectiveSpeed * dt * 0.62;
      const curStep = Math.floor(this.runPhase / Math.PI);
      if (curStep !== prevStep) {
        this.audio.playFootstep(this.currentBiomeId);
      }
    }

    this.explorer.update(dt, this.time, {
      mode: 'running',
      speed: effectiveSpeed,
      vy: this.playerVY,
      airborne: !this.grounded,
      sliding: this.sliding,
      runPhase: this.runPhase,
      bankAngle: this.bankAngle,
      stumbleTimer: this.stumbleTimer,
      shieldActive: this.powerups.shield > 0,
      magnetActive: this.powerups.magnet > 0,
      boostActive: boostActive,
      heightAboveGround: Math.max(0, this.playerY),
      overGap: this.overGap,
    });

    // Update Ancient Guardian chasing behind explorer (always visible behind explorer, never blocking lens)
    const desiredGuardianZ = this.playerZ + (6.2 - this.guardianDanger * 2.6);
    this.guardian.root.position.z += (desiredGuardianZ - this.guardian.root.position.z) * Math.min(1, dt * 4.5);
    this.guardian.root.position.x += (this.playerX * 0.65 - this.guardian.root.position.x) * Math.min(1, dt * 3.8);
    this.guardian.root.position.y = Math.max(0, Math.sin(this.time * 4) * 0.05);
    this.guardian.update(dt, this.time, effectiveSpeed, false);

    // World streaming & animated obstacles
    this.world.update(this.playerZ, effectiveSpeed, this.time, dt);

    // Collisions with coins, gems, power-ups & obstacles
    this._handleCollisions(dt, boostActive);

    // Ambient particles & dynamic camera
    this._updateAmbientParticles(effectiveSpeed, dt);
    this.shakeAmount = Math.max(0, this.shakeAmount - dt * 2.2);
    this._updateCamera(dt, effectiveSpeed);

    // Throttled React HUD sync (~20 Hz for silky smooth counters without React overhead)
    if (performance.now() - this.lastEmitTime > 55) {
      this._emitState(false);
    }
  }

  _isOverGap(px, pz) {
    for (let i = 0; i < this.world.segments.length; i++) {
      const seg = this.world.segments[i];
      if (pz > seg.zStart || pz < seg.zEnd) continue;
      for (let g = 0; g < seg.gaps.length; g++) {
        const gap = seg.gaps[g];
        const gzMin = seg.zCenter + gap.minZ;
        const gzMax = seg.zCenter + gap.maxZ;
        if (pz >= gzMin && pz <= gzMax && px >= gap.minX && px <= gap.maxX) {
          return true;
        }
      }
    }
    return false;
  }

  _handleCollisions(dt, boostActive) {
    const px = this.playerX;
    const py = this.playerY;
    const pz = this.playerZ;
    const pHalfW = this.cfg.PLAYER_HALF_W;
    const pTop = py + (this.sliding ? this.cfg.PLAYER_HEIGHT_SLIDE : this.cfg.PLAYER_HEIGHT_RUN);
    const pBot = py + 0.08;
    const magnetOn = this.powerups.magnet > 0;
    const doubleOn = this.powerups.double > 0;
    const coinMult = doubleOn ? 2 : 1;

    for (let i = 0; i < this.world.segments.length; i++) {
      const seg = this.world.segments[i];
      // Broad-phase skip far segments
      if (seg.zEnd > pz + 6 || seg.zStart < pz - 14) continue;

      // Collectibles (Coins & Gems)
      for (let c = 0; c < seg.collectibles.length; c++) {
        const col = seg.collectibles[c];
        if (col.collected) continue;
        const cx = col.mesh.position.x;
        const cy = col.mesh.position.y;
        const cz = seg.zCenter + col.mesh.position.z;
        const dist = Math.hypot(cx - px, cy - (py + 0.95), cz - pz);

        // Magnet pull!
        if (magnetOn && col.type === 'coin' && dist < this.cfg.MAGNET_RADIUS) {
          col.magnetized = true;
        }
        if (col.magnetized) {
          const pull = Math.min(1, dt * 16);
          col.mesh.position.x += (px - cx) * pull;
          col.baseY += (py + 0.95 - col.baseY) * pull;
          col.mesh.position.y = col.baseY;
          col.mesh.position.z += (pz - seg.zCenter - col.mesh.position.z) * pull;
        }

        if (dist < (col.type === 'gem' ? 1.45 : 1.28)) {
          col.collected = true;
          col.mesh.visible = false;
          const worldPos = new THREE.Vector3(cx, cy, cz);
          if (col.type === 'gem') {
            this.gems += 1;
            this.coins += this.cfg.GEM_COIN_VALUE * coinMult;
            this.bonusScore += this.cfg.GEM_SCORE * coinMult;
            this.audio.playGem();
            this._triggerFlash('gold');
            this._triggerToast(doubleOn ? '+20 GEM BONUS!' : '+10 GEM BONUS!');
            this._spawnBurst(worldPos, 0x2ee6a8, 12, 6);
          } else {
            this.coins += coinMult;
            this.bonusScore += this.cfg.COIN_SCORE * coinMult;
            this.audio.playCoin();
            this._spawnBurst(worldPos, 0xffd54a, 5, 3.8);
          }
        }
      }

      // Power-ups
      for (let p = 0; p < seg.powerups.length; p++) {
        const pu = seg.powerups[p];
        if (pu.collected) continue;
        const ux = pu.mesh.position.x;
        const uy = pu.mesh.position.y;
        const uz = seg.zCenter + pu.mesh.position.z;
        const dist = Math.hypot(ux - px, uy - (py + 0.95), uz - pz);
        if (dist < 1.45) {
          pu.collected = true;
          pu.mesh.visible = false;
          this.powerups[pu.type] = this.cfg.POWERUP_DURATIONS[pu.type];
          this.audio.playPowerup();
          const labels = {
            magnet: 'COIN MAGNET!',
            shield: 'GUARDIAN SHIELD!',
            boost: 'SPEED BOOST!',
            double: '2X COINS!',
          };
          const colors = {
            magnet: 0xff5a6e,
            shield: 0x2ee6a8,
            boost: 0xffae24,
            double: 0xffe054,
          };
          this._triggerToast(labels[pu.type]);
          this._triggerFlash(pu.type === 'shield' ? 'shield' : pu.type === 'boost' ? 'speed' : 'gold');
          this._spawnBurst(new THREE.Vector3(ux, uy, uz), colors[pu.type], 14, 6.5);
          this._emitState(true);
        }
      }

      // Obstacles
      for (let o = 0; o < seg.obstacles.length; o++) {
        const ob = seg.obstacles[o];
        if (ob.smashed) continue;

        const ox = ob.type === 'MOVING_PENDULUM' ? (ob.currentX || 0) : ob.localX;
        const oz = seg.zCenter + ob.localZ;

        const hitX = Math.abs(px - ox) < ob.halfW + pHalfW - 0.14;
        const hitZ = Math.abs(pz - oz) < ob.halfD + 0.34;
        const hitY = pBot < ob.maxY && pTop > ob.minY;

        if (hitX && hitZ && hitY) {
          if (boostActive) {
            // Smash right through obstacles during Speed Boost!
            ob.smashed = true;
            ob.mesh.visible = false;
            this.bonusScore += 75;
            this.shakeAmount = 0.22;
            this.audio.playCollision(false);
            this._spawnBurst(new THREE.Vector3(ox, 1.2, oz), 0xffae33, 14, 7.5);
            continue;
          }

          if (this.powerups.shield > 0) {
            this.powerups.shield = 0;
            ob.smashed = true;
            ob.mesh.visible = false;
            this.shakeAmount = 0.35;
            this.audio.playShieldBreak();
            this._triggerFlash('shield');
            this._triggerToast('SHIELD SHATTERED!');
            this._spawnBurst(new THREE.Vector3(ox, 1.2, oz), 0x2ee6a8, 18, 8);
            continue;
          }

          // Fair edge-scrape stumble vs. head-on fatal collision!
          const sideEdge = ob.action === 'dodge' && Math.abs(px - ox) > ob.halfW * 0.72;
          if (sideEdge && this.stumbleTimer <= 0 && this.guardianDanger < 0.72) {
            this.stumbleTimer = this.cfg.STUMBLE_COOLDOWN;
            this.guardianDanger = Math.min(0.92, this.guardianDanger + 0.42);
            this.shakeAmount = 0.32;
            this.audio.playCollision(false);
            this.audio.playGuardianRoar();
            this._triggerFlash('damage');
            this._triggerToast('CLOSE CALL!');
            // Gently nudge explorer away from pillar edge
            this.playerX += px < ox ? -0.55 : 0.55;
            continue;
          }

          const causeMap = {
            FALLEN_TREE: 'Tripped on a Fallen Tree',
            STONE_WALL: 'Crashed into a Stone Wall',
            ANCIENT_PILLAR: 'Slammed an Ancient Pillar',
            ROLLING_ROCK: 'Crushed by a Rolling Boulder',
            FIRE_OBSTACLE: 'Burned by an Ancient Flame Trap',
            MOVING_TRAP: 'Hit by a Spiked Temple Gate',
            MOVING_PENDULUM: 'Struck by a Pendulum Blade',
          };
          this._triggerGameOver(causeMap[ob.type] || 'Caught by the Guardian');
          return;
        }
      }
    }
  }

  _triggerGameOver(cause) {
    this.mode = 'gameover';
    this.causeOfDeath = cause;
    this.shakeAmount = 0.58;
    this.audio.stopMusic();
    this.audio.playCollision(true);
    setTimeout(() => this.audio.playGuardianRoar(), 120);
    setTimeout(() => this.audio.playGameOver(), 280);
    this._triggerFlash('damage');
    this._spawnBurst(new THREE.Vector3(this.playerX, this.playerY + 1.1, this.playerZ), 0xff5a36, 18, 7);

    // Move guardian dramatically forward!
    this.guardian.root.position.set(this.playerX, 0, this.playerZ + 1.65);

    // Persist best stats to localStorage
    const S = this.cfg.STORAGE;
    const finalDist = Math.floor(this.distance);
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.isNewBest = true;
      localStorage.setItem(S.BEST_SCORE, String(this.bestScore));
    }
    if (finalDist > this.bestDistance) {
      this.bestDistance = finalDist;
      localStorage.setItem(S.BEST_DISTANCE, String(this.bestDistance));
    }
    this.totalCoins += this.coins;
    localStorage.setItem(S.TOTAL_COINS, String(this.totalCoins));

    this._emitState(true);
  }

  _updateLightingTargets(biome, dt) {
    const k = Math.min(1, dt * 1.4);
    this.curFogColor.lerp(new THREE.Color(biome.fogColor), k);
    this.curHemiSky.lerp(new THREE.Color(biome.hemiSky), k);
    this.curHemiGround.lerp(new THREE.Color(biome.hemiGround), k);
    this.curSunColor.lerp(new THREE.Color(biome.sunColor), k);

    this.scene.background.copy(this.curFogColor);
    this.scene.fog.color.copy(this.curFogColor);
    this.scene.fog.near += (biome.fogNear - this.scene.fog.near) * k;
    this.scene.fog.far += (biome.fogFar - this.scene.fog.far) * k;

    this.hemiLight.color.copy(this.curHemiSky);
    this.hemiLight.groundColor.copy(this.curHemiGround);
    this.hemiLight.intensity += (biome.hemiInt - this.hemiLight.intensity) * k;

    this.sunLight.color.copy(this.curSunColor);
    this.sunLight.intensity += (biome.sunInt - this.sunLight.intensity) * k;
    this.ambientLight.intensity += (biome.ambientInt - this.ambientLight.intensity) * k;

    // Anchor sky dome & directional shadow frustum to follow player smoothly
    this.skyDome.position.set(0, 0, this.playerZ - 10);
    this.sunLight.position.set(this.playerX + 16, 28, this.playerZ + 12);
    this.sunLight.target.position.set(this.playerX, 0, this.playerZ - 10);
  }

  _updateCamera(dt, effectiveSpeed) {
    const boostOn = this.powerups.boost > 0;
    const targetFov = boostOn ? 74 : 62 + Math.min(8, (effectiveSpeed - this.cfg.INITIAL_SPEED) * 0.25);
    this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 6);
    this.camera.updateProjectionMatrix();

    const shakeX = this.shakeAmount > 0 ? (Math.random() - 0.5) * this.shakeAmount : 0;
    const shakeY = this.shakeAmount > 0 ? (Math.random() - 0.5) * this.shakeAmount : 0;

    const targetCamX = this.playerX * 0.58 + shakeX;
    const targetCamY = (this.sliding ? 4.35 : 5.05) + Math.max(0, this.playerY * 0.45) + shakeY;
    const targetCamZ = this.playerZ + (this.mode === 'gameover' ? 9.4 : 9.1);

    this.camera.position.x += (targetCamX - this.camera.position.x) * Math.min(1, dt * 8);
    this.camera.position.y += (targetCamY - this.camera.position.y) * Math.min(1, dt * 7);
    this.camera.position.z += (targetCamZ - this.camera.position.z) * Math.min(1, dt * 16);

    this.camera.lookAt(
      this.playerX * 0.35,
      Math.max(0.8, 1.55 + this.playerY * 0.32),
      this.playerZ - 11
    );
  }

  _updateAmbientParticles(speed, dt) {
    const pos = this.ambientPoints.geometry.attributes.position.array;
    for (let i = 0; i < pos.length; i += 3) {
      pos[i + 1] += Math.sin(this.time * 1.4 + i) * 0.01;
      pos[i + 2] += (speed * 0.45 + 1.2) * dt;
      if (pos[i + 2] > this.playerZ + 10) {
        pos[i + 2] = this.playerZ - 55 - Math.random() * 15;
        pos[i] = (Math.random() - 0.5) * 26;
        pos[i + 1] = 0.6 + Math.random() * 8.5;
      }
    }
    this.ambientPoints.geometry.attributes.position.needsUpdate = true;
    const bId = this.currentBiomeId;
    this.ambientPoints.material.color.setHex(
      bId === 'TUNNEL' ? 0xff9a3d : bId === 'JUNGLE' ? 0xa6ff96 : bId === 'BRIDGE' ? 0xbdf0ff : 0xffe094
    );
  }

  _updateBursts(dt) {
    for (let i = this.bursts.length - 1; i >= 0; i--) {
      const b = this.bursts[i];
      b.age += dt;
      if (b.age >= b.life) {
        this.scene.remove(b.mesh);
        b.mesh.material.dispose();
        this.bursts.splice(i, 1);
        continue;
      }
      b.vy -= 14 * dt;
      b.mesh.position.x += b.vx * dt;
      b.mesh.position.y += b.vy * dt;
      b.mesh.position.z += b.vz * dt;
      b.mesh.rotation.x += dt * 7;
      b.mesh.rotation.y += dt * 6;
      const alpha = 1 - b.age / b.life;
      b.mesh.material.opacity = alpha;
      b.mesh.scale.setScalar(alpha * 1.15);
    }
  }

  _emitState(force) {
    if (!force && !this.onStateChange) return;
    this.lastEmitTime = performance.now();
    this.onStateChange({
      mode: this.mode,
      score: this.score,
      bestScore: Math.max(this.bestScore, this.score),
      coins: this.coins,
      gems: this.gems,
      distance: Math.floor(this.distance),
      bestDistance: this.bestDistance,
      totalCoins: this.totalCoins,
      speedKmh: Math.round(this.speed * 2.4 * (this.powerups.boost > 0 ? this.cfg.SPEED_BOOST_MULTIPLIER : 1)),
      biome: this.currentBiome,
      guardianDanger: this.guardianDanger,
      powerups: {
        magnet: this.powerups.magnet,
        shield: this.powerups.shield,
        boost: this.powerups.boost,
        double: this.powerups.double,
      },
      isNewBest: this.isNewBest,
      causeOfDeath: this.causeOfDeath,
      musicEnabled: this.audio.musicEnabled,
      sfxEnabled: this.audio.sfxEnabled,
      flash: this.activeFlash,
      toast: this.activeToast,
      banner: this.activeBanner,
    });
  }
}

window.LTR.TempleRunEngine = TempleRunEngine;
