/* Original articulated 3D Explorer & Ancient Temple Guardian characters */
window.LTR = window.LTR || {};

function matStd(color, roughness, metalness, extra) {
  return new THREE.MeshStandardMaterial(
    Object.assign(
      {
        color,
        roughness: roughness !== undefined ? roughness : 0.7,
        metalness: metalness !== undefined ? metalness : 0.1,
      },
      extra || {}
    )
  );
}

/**
 * Creates the original explorer protagonist ("Kaelen") carrying the glowing Cursed Artifact.
 */
function createExplorer(textures) {
  const root = new THREE.Group();
  const bodyPivot = new THREE.Group();
  root.add(bodyPivot);

  const skinMat = matStd(0xd8a27b, 0.62, 0.05);
  const tunicMat = matStd(0x286870, 0.8, 0.05);
  const vestMat = matStd(0x6e4223, 0.78, 0.12);
  const pantsMat = matStd(0x3a3228, 0.86, 0.05);
  const bootMat = matStd(0x2a1b10, 0.65, 0.15);
  const goldMat = matStd(0xf5c542, 0.25, 0.9, { emissive: 0x553600, emissiveIntensity: 0.4 });
  const scarfMat = matStd(0xc93b2e, 0.75, 0.05, { side: THREE.DoubleSide });
  const hairMat = matStd(0x24170f, 0.82, 0.05);
  const packMat = matStd(0x56351c, 0.84, 0.08);
  const jadeMat = matStd(0x2ee6a8, 0.15, 0.2, {
    emissive: 0x2ee6a8,
    emissiveIntensity: 1.5,
  });

  // Hips / pelvis
  const hips = new THREE.Group();
  hips.position.y = 0.96;
  bodyPivot.add(hips);

  const pelvisMesh = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.24, 0.28), pantsMat);
  pelvisMesh.castShadow = true;
  hips.add(pelvisMesh);

  // Leather utility belt + gold buckle
  const belt = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.32), bootMat);
  belt.position.y = 0.09;
  hips.add(belt);
  const buckle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.11, 0.05), goldMat);
  buckle.position.set(0, 0.09, -0.17);
  hips.add(buckle);

  // Torso
  const torso = new THREE.Group();
  torso.position.y = 0.12;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.56, 0.3), vestMat);
  chest.position.y = 0.28;
  chest.castShadow = true;
  torso.add(chest);

  // Inner teal tunic collar & trim
  const tunicFront = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.52, 0.31), tunicMat);
  tunicFront.position.set(0, 0.29, 0);
  torso.add(tunicFront);

  // Brass shoulder pauldron (asymmetric adventure flair!)
  const pauldron = new THREE.Mesh(new THREE.SphereGeometry(0.14, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), goldMat);
  pauldron.position.set(-0.29, 0.5, 0);
  pauldron.rotation.z = 0.55;
  torso.add(pauldron);

  // Explorer backpack holding the Cursed Artifact!
  const backpack = new THREE.Group();
  backpack.position.set(0, 0.3, 0.22);
  torso.add(backpack);

  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.44, 0.22), packMat);
  packBody.castShadow = true;
  backpack.add(packBody);

  const packStrapL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.42, 0.06), bootMat);
  packStrapL.position.set(-0.14, 0.04, -0.1);
  backpack.add(packStrapL);
  const packStrapR = packStrapL.clone();
  packStrapR.position.x = 0.14;
  backpack.add(packStrapR);

  // THE CURSED ARTIFACT (glowing golden sun relic floating in backpack cradle)
  const artifactGroup = new THREE.Group();
  artifactGroup.position.set(0, 0.34, 0.08);
  backpack.add(artifactGroup);

  const relicRing = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.028, 10, 20), goldMat);
  relicRing.castShadow = false;
  artifactGroup.add(relicRing);

  const relicCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 0), jadeMat);
  artifactGroup.add(relicCore);

  const relicLight = new THREE.PointLight(0xffcb57, 1.8, 7.5);
  relicLight.position.set(0, 0.1, 0.15);
  artifactGroup.add(relicLight);

  const relicGlowSprite = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: textures.softGlow,
      color: 0xffd56b,
      transparent: true,
      opacity: 0.75,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  relicGlowSprite.scale.set(0.68, 0.68, 1);
  artifactGroup.add(relicGlowSprite);

  // Neck & Head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.095, 0.12, 10), skinMat);
  neck.position.y = 0.6;
  torso.add(neck);

  const headGroup = new THREE.Group();
  headGroup.position.y = 0.8;
  torso.add(headGroup);

  const headMesh = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
  headMesh.castShadow = true;
  headGroup.add(headMesh);

  // Sculpted dark adventurer hair
  const hairTop = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.16, 0.36), hairMat);
  hairTop.position.set(0, 0.14, 0.01);
  hairTop.castShadow = true;
  headGroup.add(hairTop);
  const hairBack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.24, 0.12), hairMat);
  hairBack.position.set(0, 0.04, 0.14);
  headGroup.add(hairBack);

  // Crimson headband + brass emblem
  const band = new THREE.Mesh(new THREE.BoxGeometry(0.355, 0.07, 0.365), scarfMat);
  band.position.y = 0.085;
  headGroup.add(band);
  const bandGem = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.055, 0.04), goldMat);
  bandGem.position.set(0, 0.085, -0.185);
  headGroup.add(bandGem);

  // Expressive eyes
  const eyeMat = matStd(0x140d0a, 0.2, 0.1);
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.055, 0.03), eyeMat);
  eyeL.position.set(-0.075, 0.0, -0.158);
  headGroup.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.075;
  headGroup.add(eyeR);

  // Flowing scarf ribbons (trail behind explorer at +Z)
  const scarfPivot = new THREE.Group();
  scarfPivot.position.set(0, 0.56, 0.12);
  torso.add(scarfPivot);

  const scarfSegments = [];
  for (let i = 0; i < 4; i++) {
    const seg = new THREE.Mesh(new THREE.BoxGeometry(0.18 - i * 0.025, 0.035, 0.24), scarfMat);
    seg.position.set(0, 0, i * 0.21 + 0.1);
    scarfPivot.add(seg);
    scarfSegments.push(seg);
  }

  // Arms
  function buildArm(side) {
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 0.33, 0.5, 0);
    torso.add(shoulder);

    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.32, 0.15), tunicMat);
    upper.position.y = -0.15;
    upper.castShadow = true;
    shoulder.add(upper);

    const elbow = new THREE.Group();
    elbow.position.y = -0.3;
    shoulder.add(elbow);

    const lower = new THREE.Mesh(new THREE.BoxGeometry(0.13, 0.28, 0.13), skinMat);
    lower.position.y = -0.13;
    lower.castShadow = true;
    elbow.add(lower);

    const wrist = new THREE.Mesh(new THREE.BoxGeometry(0.145, 0.07, 0.145), bootMat);
    wrist.position.y = -0.22;
    elbow.add(wrist);

    return { shoulder, elbow };
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Legs
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.135, -0.05, 0);
    hips.add(hip);

    const thigh = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.44, 0.2), pantsMat);
    thigh.position.y = -0.22;
    thigh.castShadow = true;
    hip.add(thigh);

    const knee = new THREE.Group();
    knee.position.y = -0.44;
    hip.add(knee);

    const shin = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.36, 0.17), pantsMat);
    shin.position.y = -0.18;
    shin.castShadow = true;
    knee.add(shin);

    const boot = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.18, 0.29), bootMat);
    boot.position.set(0, -0.38, -0.045);
    boot.castShadow = true;
    knee.add(boot);

    return { hip, knee };
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Shield dome visual
  const shieldDome = new THREE.Mesh(
    new THREE.SphereGeometry(1.18, 22, 16),
    new THREE.MeshBasicMaterial({
      color: 0x2ee6a8,
      transparent: true,
      opacity: 0.26,
      wireframe: false,
      side: THREE.DoubleSide,
      depthWrite: false,
    })
  );
  shieldDome.position.y = 0.96;
  shieldDome.visible = false;
  root.add(shieldDome);

  const shieldWire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.21, 1),
    new THREE.MeshBasicMaterial({
      color: 0x80ffe0,
      transparent: true,
      opacity: 0.32,
      wireframe: true,
      depthWrite: false,
    })
  );
  shieldWire.position.y = 0.96;
  shieldWire.visible = false;
  root.add(shieldWire);

  // Magnet aura rings
  const magnetRingGroup = new THREE.Group();
  magnetRingGroup.position.y = 0.95;
  magnetRingGroup.visible = false;
  const mRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(0.95, 0.035, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xff5a6e, transparent: true, opacity: 0.72 })
  );
  mRing1.rotation.x = Math.PI / 2;
  const mRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(0.75, 0.03, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xffc857, transparent: true, opacity: 0.7 })
  );
  mRing2.rotation.x = Math.PI / 2.4;
  magnetRingGroup.add(mRing1, mRing2);
  root.add(magnetRingGroup);

  // Speed boost fiery trail halo
  const boostHalo = new THREE.Mesh(
    new THREE.ConeGeometry(0.85, 2.2, 14, 1, true),
    new THREE.MeshBasicMaterial({
      color: 0xffae33,
      transparent: true,
      opacity: 0.32,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
  );
  boostHalo.rotation.x = -Math.PI / 2;
  boostHalo.position.set(0, 1.0, 0.7);
  boostHalo.visible = false;
  root.add(boostHalo);

  // Soft contact shadow decal directly beneath player
  const shadowMat = new THREE.MeshBasicMaterial({
    color: 0x000000,
    transparent: true,
    opacity: 0.42,
    depthWrite: false,
  });
  const blobShadow = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), shadowMat);
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.04;
  root.add(blobShadow);

  return {
    root,
    bodyPivot,
    hips,
    torso,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    scarfPivot,
    scarfSegments,
    artifactGroup,
    relicRing,
    relicCore,
    relicGlowSprite,
    shieldDome,
    shieldWire,
    magnetRingGroup,
    boostHalo,
    blobShadow,

    update(dt, time, state) {
      // Artifact constantly spins & pulses warmly
      this.relicRing.rotation.z += dt * 2.2;
      this.relicRing.rotation.y += dt * 1.4;
      this.relicCore.rotation.y -= dt * 3.1;
      const pulse = 0.65 + Math.sin(time * 5.2) * 0.16;
      this.relicGlowSprite.scale.set(pulse, pulse, 1);

      // Power-up visuals
      this.shieldDome.visible = state.shieldActive;
      this.shieldWire.visible = state.shieldActive;
      if (state.shieldActive) {
        this.shieldWire.rotation.y += dt * 1.1;
        this.shieldWire.rotation.x += dt * 0.6;
        const sPulse = 1 + Math.sin(time * 6) * 0.035;
        this.shieldDome.scale.setScalar(sPulse);
      }

      this.magnetRingGroup.visible = state.magnetActive;
      if (state.magnetActive) {
        this.magnetRingGroup.rotation.y += dt * 4.5;
        this.magnetRingGroup.position.y = 0.92 + Math.sin(time * 8) * 0.14;
      }

      this.boostHalo.visible = state.boostActive;
      if (state.boostActive) {
        this.boostHalo.rotation.z += dt * 12;
        const bs = 0.92 + Math.sin(time * 18) * 0.1;
        this.boostHalo.scale.set(bs, 1 + Math.sin(time * 22) * 0.14, bs);
      }

      // Ground contact shadow stays anchored near track
      this.blobShadow.position.y = Math.max(-state.heightAboveGround + 0.05, -6);
      const shadowScale = Math.max(0.35, 1 - state.heightAboveGround * 0.12);
      this.blobShadow.scale.setScalar(shadowScale);
      this.blobShadow.material.opacity = state.overGap ? 0 : Math.max(0.08, 0.42 * shadowScale);

      // Banking roll when changing lanes
      this.bodyPivot.rotation.z += (state.bankAngle - this.bodyPivot.rotation.z) * Math.min(1, dt * 14);

      if (state.mode === 'menu') {
        // Alert explorer stance, glancing nervously back at the awakened temple
        this.hips.position.y = 0.96 + Math.sin(time * 2.4) * 0.025;
        this.torso.rotation.x = 0.08;
        this.torso.rotation.y = Math.sin(time * 0.7) * 0.22;
        this.headGroup.rotation.y = Math.sin(time * 1.1) * 0.45;
        this.leftArm.shoulder.rotation.x = 0.25 + Math.sin(time * 2.2) * 0.06;
        this.leftArm.elbow.rotation.x = -0.7;
        this.rightArm.shoulder.rotation.x = -0.1 + Math.sin(time * 2.2 + 1) * 0.06;
        this.rightArm.elbow.rotation.x = -0.5;
        this.leftLeg.hip.rotation.x = 0.12;
        this.leftLeg.knee.rotation.x = 0.18;
        this.rightLeg.hip.rotation.x = -0.14;
        this.rightLeg.knee.rotation.x = 0.16;
        this.scarfSegments.forEach((seg, i) => {
          seg.position.y = Math.sin(time * 3.8 - i * 0.9) * 0.03 * (i + 1) - 0.06 * i;
          seg.position.x = Math.cos(time * 2.7 - i * 0.8) * 0.025 * (i + 1);
          seg.rotation.x = 0.15;
        });
        return;
      }

      if (state.mode === 'collided') {
        // Dramatic tumble/recoil pose
        this.hips.position.y = 0.62;
        this.torso.rotation.x = -0.65;
        this.torso.rotation.y = 0.35;
        this.headGroup.rotation.x = -0.35;
        this.leftArm.shoulder.rotation.x = -2.2;
        this.rightArm.shoulder.rotation.x = -1.9;
        this.leftArm.shoulder.rotation.z = -0.5;
        this.rightArm.shoulder.rotation.z = 0.5;
        this.leftLeg.hip.rotation.x = -0.75;
        this.rightLeg.hip.rotation.x = 0.55;
        this.leftLeg.knee.rotation.x = 0.8;
        this.rightLeg.knee.rotation.x = 0.4;
        return;
      }

      // Dynamic scarf flutter during run
      const flutterFreq = 12 + state.speed * 0.45;
      this.scarfSegments.forEach((seg, i) => {
        seg.position.y = Math.sin(time * flutterFreq - i * 1.1) * (0.04 + i * 0.018);
        seg.position.x = Math.sin(time * (flutterFreq * 0.7) - i * 0.9) * 0.03 * (i + 1) - state.bankAngle * 0.25 * (i + 1);
        seg.rotation.x = state.sliding ? 0.25 : 0.04;
      });

      if (state.sliding) {
        // Low athletic parkour slide
        this.hips.position.y = 0.38;
        this.torso.rotation.x = -0.98;
        this.torso.rotation.y = 0.12;
        this.headGroup.rotation.x = 0.72;
        this.headGroup.rotation.y = 0;
        this.leftLeg.hip.rotation.x = -1.25;
        this.leftLeg.knee.rotation.x = 0.15;
        this.rightLeg.hip.rotation.x = -0.9;
        this.rightLeg.knee.rotation.x = 1.45;
        this.leftArm.shoulder.rotation.x = 0.65;
        this.leftArm.elbow.rotation.x = -0.45;
        this.rightArm.shoulder.rotation.x = -0.4;
        this.rightArm.elbow.rotation.x = -0.9;
        this.leftArm.shoulder.rotation.z = -0.25;
        this.rightArm.shoulder.rotation.z = 0.25;
        return;
      }

      if (state.airborne) {
        // Athletic leap pose
        this.hips.position.y = 1.02;
        const ascend = state.vy > 0;
        this.torso.rotation.x = ascend ? 0.2 : 0.32;
        this.torso.rotation.y = 0;
        this.headGroup.rotation.x = ascend ? -0.15 : 0.1;
        this.leftLeg.hip.rotation.x = ascend ? -0.95 : -0.45;
        this.leftLeg.knee.rotation.x = ascend ? 1.15 : 0.85;
        this.rightLeg.hip.rotation.x = ascend ? 0.42 : -0.82;
        this.rightLeg.knee.rotation.x = ascend ? 0.45 : 0.95;
        this.leftArm.shoulder.rotation.x = ascend ? -2.1 : -1.2;
        this.leftArm.elbow.rotation.x = -0.5;
        this.rightArm.shoulder.rotation.x = ascend ? -1.4 : -0.85;
        this.rightArm.elbow.rotation.x = -0.6;
        this.leftArm.shoulder.rotation.z = -0.2;
        this.rightArm.shoulder.rotation.z = 0.2;
        return;
      }

      // Snappy athletic forward sprint cycle
      const p = state.runPhase;
      const stride = Math.sin(p);
      const bob = Math.abs(Math.cos(p)) * 0.11;
      const speedLean = Math.min(0.42, 0.2 + (state.speed - 14) * 0.01);

      this.hips.position.y = 0.92 + bob;
      this.torso.rotation.x = speedLean;
      this.torso.rotation.y = -stride * 0.14;
      this.headGroup.rotation.x = -speedLean * 0.45;
      this.headGroup.rotation.y = stride * 0.08;

      this.leftLeg.hip.rotation.x = stride * 0.98;
      this.leftLeg.knee.rotation.x = Math.max(0.08, -Math.sin(p + 0.65) * 1.15 + 0.35);
      this.rightLeg.hip.rotation.x = -stride * 0.98;
      this.rightLeg.knee.rotation.x = Math.max(0.08, Math.sin(p + 0.65) * 1.15 + 0.35);

      this.leftArm.shoulder.rotation.x = -stride * 1.05 - 0.1;
      this.leftArm.elbow.rotation.x = -1.15 + Math.max(0, stride) * 0.3;
      this.rightArm.shoulder.rotation.x = stride * 1.05 - 0.1;
      this.rightArm.elbow.rotation.x = -1.15 + Math.max(0, -stride) * 0.3;
      this.leftArm.shoulder.rotation.z = -0.08;
      this.rightArm.shoulder.rotation.z = 0.08;

      // Subtle stumble wobble
      if (state.stumbleTimer > 0) {
        this.torso.rotation.z = Math.sin(time * 32) * 0.22;
      } else {
        this.torso.rotation.z = 0;
      }
    },
  };
}

/**
 * Creates the towering original Ancient Temple Guardian (obsidian stone & molten-rune colossus).
 */
function createGuardian(textures) {
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const stoneMat = new THREE.MeshStandardMaterial({
    map: textures.guardianStone,
    color: 0xffffff,
    roughness: 0.85,
    metalness: 0.25,
  });
  const mossMat = matStd(0x2f5427, 0.9, 0.05);
  const emberMat = matStd(0xff6b1a, 0.2, 0.1, {
    emissive: 0xff5a12,
    emissiveIntensity: 2.2,
  });
  const eyeMat = matStd(0x5effb0, 0.1, 0.1, {
    emissive: 0x2ee6a8,
    emissiveIntensity: 2.8,
  });
  const goldMat = matStd(0xb5862e, 0.38, 0.78);

  // Pelvis
  const hips = new THREE.Group();
  hips.position.y = 1.55;
  body.add(hips);

  const waist = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.55, 0.72), stoneMat);
  waist.castShadow = true;
  hips.add(waist);

  // Massive hunched chest
  const torso = new THREE.Group();
  torso.position.y = 0.28;
  hips.add(torso);

  const chest = new THREE.Mesh(new THREE.BoxGeometry(1.95, 1.38, 1.1), stoneMat);
  chest.position.y = 0.7;
  chest.castShadow = true;
  torso.add(chest);

  // Glowing molten core inside ribcage
  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.32, 0), emberMat);
  core.position.set(0, 0.7, -0.52);
  torso.add(core);

  const coreLight = new THREE.PointLight(0xff6218, 2.2, 11);
  coreLight.position.set(0, 0.8, -0.9);
  torso.add(coreLight);

  // Ancient moss shoulders & floating jagged monoliths
  const shoulderCapL = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.9), mossMat);
  shoulderCapL.position.set(-0.88, 1.42, 0);
  torso.add(shoulderCapL);
  const shoulderCapR = shoulderCapL.clone();
  shoulderCapR.position.x = 0.88;
  torso.add(shoulderCapR);

  const floatShardL = new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.88, 5), stoneMat);
  floatShardL.position.set(-1.42, 1.55, 0.15);
  floatShardL.rotation.z = 0.45;
  torso.add(floatShardL);
  const floatShardR = floatShardL.clone();
  floatShardR.position.x = 1.42;
  floatShardR.rotation.z = -0.45;
  torso.add(floatShardR);

  // Carved horned stone mask head
  const head = new THREE.Group();
  head.position.set(0, 1.62, -0.2);
  torso.add(head);

  const skull = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.88, 0.78), stoneMat);
  skull.castShadow = true;
  head.add(skull);

  const maskTrim = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.18, 0.22), goldMat);
  maskTrim.position.set(0, 0.34, -0.34);
  head.add(maskTrim);

  // Blazing emerald eyes
  const eyeL = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.11, 0.08), eyeMat);
  eyeL.position.set(-0.22, 0.08, -0.39);
  head.add(eyeL);
  const eyeR = eyeL.clone();
  eyeR.position.x = 0.22;
  head.add(eyeR);

  // Glowing ember jaw slit
  const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.09, 0.08), emberMat);
  jaw.position.set(0, -0.22, -0.38);
  head.add(jaw);

  // Swept stone horns
  const hornL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.78, 5), goldMat);
  hornL.position.set(-0.54, 0.56, 0.05);
  hornL.rotation.z = 0.55;
  hornL.rotation.x = -0.3;
  head.add(hornL);
  const hornR = hornL.clone();
  hornR.position.x = 0.54;
  hornR.rotation.z = -0.55;
  head.add(hornR);

  // Heavy swinging arms
  function buildArm(side) {
    const sh = new THREE.Group();
    sh.position.set(side * 1.24, 1.15, -0.05);
    torso.add(sh);
    const upper = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.96, 0.56), stoneMat);
    upper.position.y = -0.46;
    upper.castShadow = true;
    sh.add(upper);
    const forearm = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.98, 0.68), stoneMat);
    forearm.position.set(0, -1.25, -0.14);
    forearm.castShadow = true;
    sh.add(forearm);
    const knuckle = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.14), emberMat);
    knuckle.position.set(0, -1.66, -0.46);
    sh.add(knuckle);
    return sh;
  }

  const leftArm = buildArm(-1);
  const rightArm = buildArm(1);

  // Lumbering stone legs
  function buildLeg(side) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.48, -0.2, 0);
    hips.add(hip);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.35, 0.62), stoneMat);
    leg.position.y = -0.66;
    leg.castShadow = true;
    hip.add(leg);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.34, 0.84), stoneMat);
    foot.position.set(0, -1.28, -0.14);
    hip.add(foot);
    return hip;
  }

  const leftLeg = buildLeg(-1);
  const rightLeg = buildLeg(1);

  // Ground dark shadow
  const blobShadow = new THREE.Mesh(
    new THREE.CircleGeometry(1.45, 16),
    new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.45, depthWrite: false })
  );
  blobShadow.rotation.x = -Math.PI / 2;
  blobShadow.position.y = 0.05;
  root.add(blobShadow);

  return {
    root,
    hips,
    torso,
    head,
    core,
    floatShardL,
    floatShardR,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    update(dt, time, speed, isMenu) {
      this.core.rotation.y += dt * 2.5;
      this.core.rotation.z += dt * 1.8;
      this.floatShardL.position.y = 1.55 + Math.sin(time * 3.1) * 0.14;
      this.floatShardR.position.y = 1.55 + Math.sin(time * 3.1 + 1.4) * 0.14;

      if (isMenu) {
        this.hips.position.y = 1.58 + Math.sin(time * 1.7) * 0.08;
        this.torso.rotation.x = 0.18 + Math.sin(time * 1.7) * 0.04;
        this.leftArm.rotation.x = -0.35 + Math.sin(time * 1.4) * 0.1;
        this.rightArm.rotation.x = -0.45 - Math.sin(time * 1.4) * 0.1;
        this.head.rotation.y = Math.sin(time * 0.8) * 0.18;
        return;
      }

      const p = time * (5.2 + speed * 0.22);
      const stride = Math.sin(p);
      this.hips.position.y = 1.55 + Math.abs(Math.cos(p)) * 0.22;
      this.torso.rotation.x = 0.34;
      this.torso.rotation.z = stride * 0.09;
      this.leftLeg.rotation.x = stride * 0.72;
      this.rightLeg.rotation.x = -stride * 0.72;
      this.leftArm.rotation.x = -stride * 0.85 - 0.32;
      this.rightArm.rotation.x = stride * 0.85 - 0.32;
    },
  };
}

window.LTR.createExplorer = createExplorer;
window.LTR.createGuardian = createGuardian;
