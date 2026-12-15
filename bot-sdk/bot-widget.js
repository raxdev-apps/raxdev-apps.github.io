/**
 * RAXDEV RX Astro-Buddy - Produkcijski Portalni Gradnik (<raxdev-bot-companion>)
 * Verzija: 9.0.0 (Ultra-Nano Voxel Astro-Buddy s kapo + hoja/mahanje + SL/EN klepet + Google Sync)
 */
(function () {
  if (customElements.get('raxdev-bot-companion')) return;

  const CONFIG = {
    SUPABASE_URL: 'https://nokzwxurhvsjpsuhzglb.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_jmmwtQ9YNgSALxs2ZfNMug_vLIYUbLO',
    COMMAND_CENTER_URL: '/bothq/',
    PORTAL_BONUS_COOLDOWN_MS: 60000,
  };

  function loadScript(src) {
    return new Promise((resolve) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.async = true;
      script.onload = resolve;
      script.onerror = resolve;
      document.head.appendChild(script);
    });
  }

  /**
   * Zgradi končnega Ultra-Nano Voxel RX Astro-Buddyja (čista čelada, RX kapa, vesel nasmeh, artikulirana hoja & pozdrav)
   */
  function initAstroBuddy3D(container) {
    if (!window.THREE || !container) return null;
    const THREE = window.THREE;

    const width = container.clientWidth || 128;
    const height = container.clientHeight || 144;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 6.2);
    camera.lookAt(0, -0.15, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Studijska osvetlitev
    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(6, 12, 10);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x22c55e, 0.9);
    rimLight.position.set(-8, 5, -8);
    scene.add(rimLight);

    // Sijoč talni obroč pod robotom
    const ringGeo = new THREE.RingGeometry(0.88, 1.02, 40);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0x22c55e,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.42,
    });
    const floorRing = new THREE.Mesh(ringGeo, ringMat);
    floorRing.rotation.x = -Math.PI / 2;
    floorRing.position.y = -2.28;
    scene.add(floorRing);

    const STEP = 0.044;
    const CUBE_SIZE = 0.0405;

    function createNanoCubeGeometry(size, radius) {
      const shape = new THREE.Shape();
      const r = radius;
      const half = size / 2 - r;
      shape.absarc(-half, -half, r, Math.PI, Math.PI * 1.5, false);
      shape.absarc(half, -half, r, Math.PI * 1.5, Math.PI * 2, false);
      shape.absarc(half, half, r, 0, Math.PI * 0.5, false);
      shape.absarc(-half, half, r, Math.PI * 0.5, Math.PI, false);

      const geo = new THREE.ExtrudeGeometry(shape, {
        depth: size - r * 2,
        bevelEnabled: true,
        bevelSegments: 2,
        steps: 1,
        bevelSize: r,
        bevelThickness: r,
        curveSegments: 2,
      });
      geo.center();
      return geo;
    }

    const nanoGeo = createNanoCubeGeometry(CUBE_SIZE, 0.007);

    const PALETTE = {
      ivory: new THREE.Color(0xe6e4dd),
      silver: new THREE.Color(0xb6b3a9),
      slate: new THREE.Color(0x6e6c65),
      gunmetal: new THREE.Color(0x272930),
      obsidian: new THREE.Color(0x0d0f13),
      emerald: new THREE.Color(0x16a34a),
      vibrant: new THREE.Color(0x22c55e),
      pureWhite: new THREE.Color(0xffffff),
    };

    const parts = {
      head: [],
      torso: [],
      leftArm: [],
      rightArm: [],
      leftLeg: [],
      rightLeg: [],
    };
    const occupied = {
      head: new Set(),
      torso: new Set(),
      leftArm: new Set(),
      rightArm: new Set(),
      leftLeg: new Set(),
      rightLeg: new Set(),
    };

    function setVoxel(part, gx, gy, gz, color, isEye = false, jitter = true) {
      const key = `${gx},${gy},${gz}`;
      if (occupied[part].has(key)) return;
      occupied[part].add(key);
      parts[part].push({ gx, gy, gz, color, isEye, jitter });
    }

    function cleanShellColor(x, y, z) {
      const h = Math.abs((x * 31 + y * 53 + z * 23) % 17);
      return h % 6 === 0 ? PALETTE.silver : PALETTE.ivory;
    }

    function isRxChestLogo(x, y) {
      const isR =
        ((x === -9 || x === -8) && y >= -21 && y <= -11) ||
        (x >= -7 && x <= -3 && (y === -11 || y === -12 || y === -16 || y === -17)) ||
        ((x === -3 || x === -2) && ((y >= -15 && y <= -12) || (y >= -21 && y <= -18)));

      const isX =
        y >= -21 &&
        y <= -11 &&
        (Math.abs((x - 2) - (y + 21) * 0.75) <= 1.15 ||
          Math.abs((9 - x) - (y + 21) * 0.75) <= 1.15);

      return isR || isX;
    }

    // 1. GLAVA IN ČISTA ČELADA + VESEL NASMEH
    for (let y = 8; y <= 44; y++) {
      for (let x = -28; x <= 28; x++) {
        for (let z = -22; z <= 22; z++) {
          const nx = x / 27.5;
          const ny = (y - 26.0) / 18.0;
          const nz = (z + 0.5) / 21.0;
          const d = nx * nx + ny * ny + nz * nz;
          if (d > 1.0 || d < 0.85) continue;

          // Panoramski vizir
          if (z >= 12 && Math.abs(x) <= 19 && y >= 13 && y <= 34) {
            const vx = x / 19.2;
            const vy = (y - 23.5) / 10.6;
            const vd = vx * vx + vy * vy;

            if (vd <= 1.0) {
              const leftEye = Math.pow((x + 9.5) / 4.3, 2) + Math.pow((y - 24.5) / 5.1, 2);
              const rightEye = Math.pow((x - 9.5) / 4.3, 2) + Math.pow((y - 24.5) / 5.1, 2);

              if (leftEye <= 1.0 || rightEye <= 1.0) {
                const glintMain =
                  Math.pow((x + 10.8) / 1.5, 2) + Math.pow((y - 26.5) / 1.5, 2) <= 1.0 ||
                  Math.pow((x - 8.2) / 1.5, 2) + Math.pow((y - 26.5) / 1.5, 2) <= 1.0;
                const glintSub = (x === -7 && y === 22) || (x === 12 && y === 22);
                const col = glintMain || glintSub ? PALETTE.pureWhite : y >= 25 ? PALETTE.vibrant : PALETTE.emerald;
                setVoxel('head', x, y, z, col, true, false);
              } else if ((y === 18 || y === 19) && ((x >= -16 && x <= -12) || (x >= 12 && x <= 16))) {
                // Zelena lička
                setVoxel('head', x, y, z, PALETTE.emerald, false, false);
              } else if (
                // Vesel nasmeh
                (Math.abs(x) <= 5 && y === 15) ||
                (Math.abs(x) >= 4 && Math.abs(x) <= 7 && y === 16) ||
                (Math.abs(x) >= 6 && Math.abs(x) <= 9 && y === 17) ||
                (Math.abs(x) >= 8 && Math.abs(x) <= 10 && y === 18)
              ) {
                setVoxel('head', x, y, z, PALETTE.vibrant, false, false);
              } else {
                setVoxel('head', x, y, z, PALETTE.obsidian, false, false);
              }
              continue;
            }
          }

          setVoxel('head', x, y, z, cleanShellColor(x, y, z), false, true);
        }
      }
    }

    // RAXDEV KAPA S ŠILTOM IN RX EMBLEMOM
    for (let y = 36; y <= 49; y++) {
      for (let x = -29; x <= 29; x++) {
        for (let z = -23; z <= 23; z++) {
          const nx = x / 29.0;
          const ny = (y - 28.0) / 21.0;
          const nz = (z + 0.5) / 22.8;
          const d = nx * nx + ny * ny + nz * nz;
          if (d > 1.02 || d < 0.87) continue;
          if (z > 11 && y < 38) continue;

          const isSeam = (Math.abs(x) <= 1 || Math.abs(z) <= 1) && y >= 39;
          const isBadge = z >= 17 && Math.abs(x) <= 6 && y >= 39 && y <= 43;
          const isRx =
            isBadge &&
            (((x === -4 || x === -3) && y >= 40 && y <= 42) ||
              (x === -2 && (y === 42 || y === 41)) ||
              ((x === 2 || x === 4) && (y === 42 || y === 40)) ||
              (x === 3 && y === 41));

          const col = isRx ? PALETTE.vibrant : isBadge ? PALETTE.obsidian : isSeam ? PALETTE.emerald : PALETTE.gunmetal;
          setVoxel('head', x, y, z, col, false, false);
        }
      }
    }
    // Gumbek na vrhu kape
    for (let x = -2; x <= 2; x++) {
      for (let z = -2; z <= 2; z++) {
        if (x * x + z * z <= 6) {
          setVoxel('head', x, 49, z, PALETTE.vibrant, false, false);
          setVoxel('head', x, 50, z, PALETTE.emerald, false, false);
        }
      }
    }
    // Zaobljen šilt kape z zelenim robom
    for (let z = 15; z <= 34; z++) {
      const progress = (z - 15) / 19;
      const maxW = Math.floor(23 * Math.sqrt(Math.max(0, 1 - progress * progress * 0.72)));
      const curveY = 37 - Math.floor(progress * progress * 2.0);
      for (let x = -maxW; x <= maxW; x++) {
        const isRim = z >= 32 || Math.abs(Math.abs(x) - maxW) <= 1;
        setVoxel('head', x, curveY, z, isRim ? PALETTE.vibrant : PALETTE.gunmetal, false, false);
        if (z <= 30) {
          setVoxel('head', x, curveY + 1, z, PALETTE.slate, false, false);
        }
      }
    }

    // Stranske slušalke
    [-28, 28].forEach((sx) => {
      const dir = Math.sign(sx);
      for (let y = 20; y <= 31; y++) {
        for (let z = -6; z <= 6; z++) {
          const d = Math.pow((y - 25.5) / 5.8, 2) + Math.pow(z / 5.8, 2);
          if (d <= 1.0) {
            setVoxel('head', sx + dir, y, z, PALETTE.gunmetal, false, false);
            if (d <= 0.65) setVoxel('head', sx + dir * 2, y, z, PALETTE.silver, false, false);
            if (d >= 0.35 && d <= 0.58) setVoxel('head', sx + dir * 3, y, z, PALETTE.vibrant, false, false);
          }
        }
      }
    });

    // 2. VRAT IN TRUP Z RX ZASLONOM
    for (let y = 5; y <= 7; y++) {
      for (let x = -9; x <= 9; x++) {
        for (let z = -7; z <= 7; z++) {
          if (x * x + z * z <= 80) {
            setVoxel('torso', x, y, z, y % 2 === 0 ? PALETTE.gunmetal : PALETTE.slate, false, false);
          }
        }
      }
    }

    for (let y = -27; y <= 4; y++) {
      for (let x = -19; x <= 19; x++) {
        for (let z = -12; z <= 13; z++) {
          const nx = x / 18.8;
          const ny = (y + 11.5) / 15.8;
          const nz = (z - 0.5) / 13.0;
          const d = nx * nx + ny * ny + nz * nz;
          if (d > 1.0 || d < 0.82) continue;

          if (z >= 9 && Math.abs(x) <= 12 && y >= -23 && y <= -8) {
            if (Math.abs(x) === 12 || y === -23 || y === -8) {
              setVoxel('torso', x, y, z, PALETTE.gunmetal, false, false);
            } else if (isRxChestLogo(x, y)) {
              setVoxel('torso', x, y, z + 0.2, PALETTE.vibrant, false, false);
            } else {
              setVoxel('torso', x, y, z, PALETTE.obsidian, false, false);
            }
          } else {
            setVoxel('torso', x, y, z, cleanShellColor(x, y, z), false, true);
          }
        }
      }
    }

    // Jetpack zadaj
    [-6, 6].forEach((jx) => {
      for (let y = -21; y <= -2; y++) {
        for (let x = jx - 4; x <= jx + 4; x++) {
          for (let z = -17; z <= -11; z++) {
            const isNozzle = y <= -19;
            const isCore = y === -21 && Math.abs(x - jx) <= 1 && z >= -15 && z <= -13;
            const col = isCore ? PALETTE.vibrant : isNozzle ? PALETTE.gunmetal : PALETTE.silver;
            setVoxel('torso', x, y, z, col, false, false);
          }
        }
      }
    });

    // 3. ROKE
    [-1, 1].forEach((side) => {
      const armPart = side === -1 ? 'leftArm' : 'rightArm';
      const baseX = side * 23;
      for (let y = -5; y <= 5; y++) {
        for (let dx = -4; dx <= 4; dx++) {
          for (let dz = -5; dz <= 5; dz++) {
            const d = (dx * dx) / 18 + (y * y) / 26 + (dz * dz) / 26;
            if (d <= 1.0 && d >= 0.7) {
              const isStripe = Math.abs(dz) <= 1 && y >= 1;
              setVoxel(armPart, baseX + dx, y, dz, isStripe ? PALETTE.emerald : PALETTE.ivory, false, false);
            }
          }
        }
      }
      for (let y = -25; y <= -6; y++) {
        const r = y <= -19 ? 4.3 : 3.5;
        for (let dx = -5; dx <= 5; dx++) {
          for (let dz = -5; dz <= 5; dz++) {
            if (dx * dx + dz * dz <= r * r) {
              const isJoint = y >= -15 && y <= -13;
              const isGlove = y === -18 || y === -19;
              const col = isJoint ? PALETTE.gunmetal : isGlove ? PALETTE.vibrant : PALETTE.ivory;
              setVoxel(armPart, baseX + dx, y, dz, col, false, false);
            }
          }
        }
      }
    });

    // 4. NOGE
    [-1, 1].forEach((side) => {
      const legPart = side === -1 ? 'leftLeg' : 'rightLeg';
      const baseX = side * 9;
      for (let y = -23; y <= 0; y++) {
        const isBoot = y <= -16;
        const zMin = isBoot ? -5 : -4;
        const zMax = isBoot ? 9 : 4;
        const xHalf = isBoot ? 5 : 4;
        for (let dx = -xHalf; dx <= xHalf; dx++) {
          for (let dz = zMin; dz <= zMax; dz++) {
            if (!isBoot && dx * dx + dz * dz > 18) continue;
            if (isBoot && y >= -19 && dz > 6) continue;
            const isKnee = y >= -11 && y <= -8 && dz >= 2;
            const isSole = y <= -22;
            const col = isSole ? PALETTE.emerald : isKnee ? PALETTE.gunmetal : isBoot ? PALETTE.silver : PALETTE.ivory;
            setVoxel(legPart, baseX + dx, y, dz, col, false, false);
          }
        }
      }
    });

    const voxelMat = new THREE.MeshStandardMaterial({ roughness: 0.34, metalness: 0.14 });
    const rootGroup = new THREE.Group();
    const headPivot = new THREE.Group();
    const torsoPivot = new THREE.Group();
    const leftArmPivot = new THREE.Group();
    const rightArmPivot = new THREE.Group();
    const leftLegPivot = new THREE.Group();
    const rightLegPivot = new THREE.Group();

    leftLegPivot.position.y = -27 * STEP;
    rightLegPivot.position.y = -27 * STEP;

    rootGroup.add(headPivot, torsoPivot, leftArmPivot, rightArmPivot, leftLegPivot, rightLegPivot);
    scene.add(rootGroup);

    const dummy = new THREE.Object3D();
    const eyeInstances = [];
    let headMesh = null;

    const pivotMap = {
      head: headPivot,
      torso: torsoPivot,
      leftArm: leftArmPivot,
      rightArm: rightArmPivot,
      leftLeg: leftLegPivot,
      rightLeg: rightLegPivot,
    };

    Object.keys(parts).forEach((partName) => {
      const list = parts[partName];
      const inst = new THREE.InstancedMesh(nanoGeo, voxelMat, list.length);
      list.forEach((v, idx) => {
        dummy.position.set(v.gx * STEP, v.gy * STEP, v.gz * STEP);
        if (v.jitter) {
          dummy.rotation.set(
            Math.sin(v.gx * 1.4 + v.gy) * 0.04,
            Math.cos(v.gy * 1.2 + v.gz) * 0.04,
            Math.sin(v.gx + v.gz * 1.5) * 0.04
          );
        } else {
          dummy.rotation.set(0, 0, 0);
        }
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        inst.setMatrixAt(idx, dummy.matrix);
        inst.setColorAt(idx, v.color);
        if (v.isEye) eyeInstances.push({ idx, v });
      });
      inst.instanceMatrix.needsUpdate = true;
      if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
      if (partName === 'head') headMesh = inst;
      pivotMap[partName].add(inst);
    });

    // Sledenje miški/dotiku in sprožitev mahanja ob kliku
    let targetRotY = -0.22;
    let targetRotX = 0.06;
    let waveUntil = 2.6; // Na začetku veselo pomaha obiskovalcu!

    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 280));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 280));
      targetRotY = dx * 0.55;
      targetRotX = dy * 0.3;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const triggerWave = () => {
      waveUntil = clock.getElapsedTime() + 2.4;
    };

    const clock = new THREE.Clock();
    let frameId;

    function animate() {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Občasen spontan pozdrav vsakih 14 sekund
      if (Math.floor(t) > 0 && Math.floor(t) % 14 === 0 && t % 1 < 0.05) {
        waveUntil = t + 2.2;
      }

      const isWaving = t < waveUntil;

      // Mehko obračanje proti kazalcu
      const idleYaw = Math.sin(t * 1.0) * 0.22;
      rootGroup.rotation.y += (targetRotY + idleYaw - rootGroup.rotation.y) * 0.06;
      rootGroup.rotation.x += (targetRotX - rootGroup.rotation.x) * 0.06;

      if (isWaving) {
        // Veselo mahanje in nagib glave
        rootGroup.position.y = Math.sin(t * 3.0) * 0.05;
        leftLegPivot.rotation.x *= 0.85;
        rightLegPivot.rotation.x *= 0.85;
        leftArmPivot.rotation.x = Math.sin(t * 3.0) * 0.08;
        rightArmPivot.rotation.x = -0.35;
        rightArmPivot.rotation.z += (2.4 + Math.sin(t * 8.5) * 0.35 - rightArmPivot.rotation.z) * 0.18;
        headPivot.rotation.z = Math.sin(t * 4.0) * 0.1;
      } else {
        // Sproščena hoja na mestu
        const phase = t * 4.6;
        rootGroup.position.y = Math.abs(Math.sin(phase)) * 0.07;
        leftLegPivot.rotation.x = Math.sin(phase) * 0.44;
        rightLegPivot.rotation.x = -Math.sin(phase) * 0.44;
        leftArmPivot.rotation.x = -Math.sin(phase) * 0.35;
        rightArmPivot.rotation.x = Math.sin(phase) * 0.35;
        rightArmPivot.rotation.z += (0.06 - rightArmPivot.rotation.z) * 0.12;
        headPivot.rotation.z += (Math.cos(phase) * 0.04 - headPivot.rotation.z) * 0.12;
      }

      // Mežikanje
      const blinkCycle = t % 4.0;
      const isBlinking = blinkCycle > 3.84 && blinkCycle < 3.96;
      if (headMesh && eyeInstances.length > 0) {
        eyeInstances.forEach(({ idx, v }) => {
          dummy.position.set(v.gx * STEP, v.gy * STEP, v.gz * STEP);
          dummy.rotation.set(0, 0, 0);
          dummy.scale.set(1, isBlinking ? 0.12 : 1, 1);
          dummy.updateMatrix();
          headMesh.setMatrixAt(idx, dummy.matrix);
        });
        headMesh.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    animate();

    return {
      triggerWave,
      dispose() {
        cancelAnimationFrame(frameId);
        window.removeEventListener('pointermove', onPointerMove);
        renderer.dispose();
      },
    };
  }

  class RaxdevBotCompanion extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.supabase = null;
      this.user = null;
      this.profile = null;
      this.lang = 'sl';
      this.isExpanded = false;
      this.chatHistory = [];
      this.botController = null;
      this.lastBonusTime = Number(localStorage.getItem('raxdev_last_portal_bonus') || 0);
    }

    async connectedCallback() {
      this.detectLanguage();
      this.renderSkeleton();
      this.attachEvents();
      this.initChatWelcome();

      await Promise.all([
        loadScript('https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js'),
        loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'),
        loadScript('/bot-sdk/raxdev-brain.js?v=7'),
      ]);

      const stage = this.shadowRoot.getElementById('three-bot-stage');
      this.botController = initAstroBuddy3D(stage);

      this.updateUI();
      this.initSupabase();
      await this.syncSessionAndData();
      this.observeLanguageChange();
    }

    detectLanguage() {
      const htmlLang = (document.documentElement.lang || '').toLowerCase();
      const stored = localStorage.getItem('raxdev_lang');
      if (stored === 'sl' || stored === 'en') {
        this.lang = stored;
      } else if (htmlLang.startsWith('en')) {
        this.lang = 'en';
      } else {
        this.lang = 'sl';
      }
    }

    observeLanguageChange() {
      const observer = new MutationObserver(() => {
        const oldLang = this.lang;
        this.detectLanguage();
        if (oldLang !== this.lang) {
          this.updateUI();
          this.initChatWelcome();
        }
      });
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] });
    }

    setLanguage(lang) {
      if (lang !== 'sl' && lang !== 'en') return;
      this.lang = lang;
      localStorage.setItem('raxdev_lang', lang);
      this.updateUI();
      this.initChatWelcome();
    }

    formatNumber(num) {
      if (num == null) return '0';
      if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M';
      if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
      return String(num);
    }

    initSupabase() {
      if (!window.supabase) return;
      this.supabase = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
        auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
      });

      this.supabase.auth.onAuthStateChange(async (event, session) => {
        this.user = session?.user || null;
        if (this.user) {
          if (window.location.search.includes('code=')) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
          await this.fetchOrCreatePlayerState();
          await this.tryAwardPortalBonus();
        } else {
          this.profile = null;
        }
        this.updateUI();
      });
    }

    async syncSessionAndData() {
      if (!this.supabase) return;
      const { data } = await this.supabase.auth.getSession();
      this.user = data?.session?.user || null;
      if (this.user) {
        await this.fetchOrCreatePlayerState();
        await this.tryAwardPortalBonus();
      }
      this.updateUI();
    }

    async fetchOrCreatePlayerState() {
      if (!this.supabase || !this.user) return;
      const { data: profileData } = await this.supabase
        .from('profiles')
        .select('username, coins, gems, xp, level')
        .eq('id', this.user.id)
        .maybeSingle();

      if (profileData) {
        this.profile = profileData;
      } else {
        const fallbackProfile = {
          id: this.user.id,
          username: this.user.user_metadata?.full_name || this.user.email?.split('@')[0] || 'Igralec',
          coins: 250,
          gems: 10,
          xp: 0,
          level: 1,
        };
        this.profile = fallbackProfile;
        await this.supabase.from('profiles').upsert(fallbackProfile);
      }
    }

    async tryAwardPortalBonus() {
      const now = Date.now();
      if (now - this.lastBonusTime < CONFIG.PORTAL_BONUS_COOLDOWN_MS) return;
      try {
        const { data, error } = await this.supabase.rpc('award_portal_bonus', {
          p_source_page: window.location.pathname || '/',
        });
        if (!error && data?.awarded) {
          this.lastBonusTime = now;
          localStorage.setItem('raxdev_last_portal_bonus', String(now));
          if (this.profile && typeof data.new_balance === 'number') {
            this.profile.coins = data.new_balance;
          }
          this.showToast(`+${data.amount || 25} RX!`);
        }
      } catch (_) {}
    }

    async handleGoogleLogin() {
      if (!this.supabase) return;
      const txt = this.shadowRoot.getElementById('ui-btn-login-text');
      if (txt) txt.textContent = this.lang === 'sl' ? 'Povezovanje...' : 'Connecting...';
      const { error } = await this.supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: window.location.origin + window.location.pathname },
      });
      if (error) this.showToast('Error: ' + error.message);
    }

    async handleLogout() {
      if (!this.supabase) return;
      await this.supabase.auth.signOut();
      this.user = null;
      this.profile = null;
      this.updateUI();
      this.showToast(this.lang === 'sl' ? 'Odjavljen' : 'Signed out');
    }

    initChatWelcome() {
      const welcomeMsg =
        this.lang === 'sl'
          ? 'Živijo! Sem RX Bot, tvoj 3D pomočnik na portalu RAXDEV. Kako ti lahko pomagam?'
          : "Hi! I'm RX Bot, your 3D assistant on RAXDEV. How can I help you?";
      this.chatHistory = [{ sender: 'bot', text: welcomeMsg }];
      this.renderChat();
    }

    handleUserMessage(text) {
      if (!text || !text.trim()) return;
      this.chatHistory.push({ sender: 'user', text });
      this.renderChat();

      if (this.botController) this.botController.triggerWave();

      const pickRandom = (arr) => arr[Math.floor(Math.random() * arr.length)];

      const brain = window.RAXDEV_BRAIN?.[this.lang] || {
        fallback:
          this.lang === 'sl'
            ? 'Žal za to vprašanje nimam podatkov. Pomagam lahko pri vprašanjih glede portala RAXDEV in naših aplikacij.'
            : "Sorry, I don't have info on that. I can help with questions about RAXDEV and our apps.",
        entries: [],
      };

      const cleanInput = text
        .toLowerCase()
        .replace(/[čć]/g, 'c')
        .replace(/[š]/g, 's')
        .replace(/[ž]/g, 'z')
        .replace(/[?!.,]/g, '')
        .trim();

      let matchedResponse = null;
      for (const entry of brain.entries) {
        const matches = entry.keywords.some((kw) => {
          const cleanKw = kw.toLowerCase().replace(/[čć]/g, 'c').replace(/[š]/g, 's').replace(/[ž]/g, 'z');
          return cleanInput.includes(cleanKw) || cleanKw.includes(cleanInput);
        });
        if (matches) {
          matchedResponse = Array.isArray(entry.responses)
            ? pickRandom(entry.responses)
            : entry.response;
          break;
        }
      }

      const fallbackReply = Array.isArray(brain.fallback)
        ? pickRandom(brain.fallback)
        : brain.fallback;

      setTimeout(() => {
        this.chatHistory.push({ sender: 'bot', text: matchedResponse || fallbackReply });
        this.renderChat();
      }, 240);
    }

    renderChat() {
      const body = this.shadowRoot.getElementById('chat-body');
      if (!body) return;
      body.innerHTML = this.chatHistory
        .map(
          (msg) => `
        <div class="msg ${msg.sender}">
          <div class="msg-bubble">${msg.text.replace(/\n/g, '<br>')}</div>
        </div>
      `
        )
        .join('');
      body.scrollTop = body.scrollHeight;
    }

    showToast(message) {
      const toast = this.shadowRoot.getElementById('bot-toast');
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('visible');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => toast.classList.remove('visible'), 3200);
    }

    renderSkeleton() {
      this.shadowRoot.innerHTML = `
        <style>
          :host {
            --bg-card: rgba(10, 10, 12, 0.98);
            --border-subtle: rgba(255, 255, 255, 0.12);
            --text-primary: #F5F5F7;
            --text-secondary: #98989D;
            --gold: #FFD60A;
            --accent: #16a34a;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 16px;
            right: 16px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          .bot-orb {
            width: 128px;
            height: 144px;
            background: transparent;
            cursor: pointer;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            filter: drop-shadow(0 14px 22px rgba(0, 0, 0, 0.92));
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          .bot-orb:hover {
            transform: scale(1.06) translateY(-4px);
          }
          #three-bot-stage {
            width: 128px;
            height: 144px;
            pointer-events: none;
          }

          .bot-panel {
            position: absolute;
            bottom: 150px;
            right: 0;
            width: 330px;
            background: var(--bg-card);
            backdrop-filter: blur(22px);
            -webkit-backdrop-filter: blur(22px);
            border: 1px solid var(--border-subtle);
            border-radius: 24px;
            padding: 16px;
            color: var(--text-primary);
            box-shadow: 0 24px 50px rgba(0, 0, 0, 0.98);
            opacity: 0;
            transform: translateY(14px) scale(0.95);
            pointer-events: none;
            transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
            display: flex;
            flex-direction: column;
            gap: 10px;
          }
          .bot-panel.open { opacity: 1; transform: translateY(0) scale(1); pointer-events: auto; }

          .panel-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid rgba(255,255,255,0.08);
            padding-bottom: 10px;
          }
          .header-left { display: flex; align-items: center; gap: 8px; }
          .rx-cube-badge {
            width: 28px;
            height: 28px;
            border-radius: 8px;
            background: linear-gradient(135deg, #22C55E, #15803D);
            color: #fff;
            font-weight: 800;
            font-size: 11px;
            display: flex;
            align-items: center;
            justify-content: center;
            box-shadow: 0 0 12px rgba(34, 197, 94, 0.45);
          }
          .bot-name { font-size: 14px; font-weight: 700; }
          .bot-status { font-size: 10px; color: #22C55E; display: flex; align-items: center; gap: 4px; }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #22C55E; box-shadow: 0 0 6px #22C55E; }

          .header-right { display: flex; align-items: center; gap: 6px; }
          .lang-toggle {
            display: flex;
            gap: 2px;
            background: rgba(255,255,255,0.06);
            padding: 2px;
            border-radius: 8px;
            font-size: 10px;
            font-weight: 700;
          }
          .lang-btn {
            background: none;
            border: none;
            color: var(--text-secondary);
            padding: 3px 6px;
            border-radius: 6px;
            cursor: pointer;
          }
          .lang-btn.active { background: rgba(34, 197, 94, 0.22); color: #4ADE80; }
          .close-btn {
            background: rgba(255,255,255,0.08);
            border: none;
            color: var(--text-secondary);
            width: 24px;
            height: 24px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 12px;
          }

          .chat-box {
            height: 175px;
            overflow-y: auto;
            background: rgba(0, 0, 0, 0.45);
            border-radius: 16px;
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            border: 1px solid rgba(255,255,255,0.05);
          }
          .msg { display: flex; flex-direction: column; width: 100%; }
          .msg.bot { align-items: flex-start; }
          .msg.user { align-items: flex-end; }
          .msg-bubble { max-width: 86%; padding: 8px 12px; border-radius: 14px; font-size: 12px; line-height: 1.4; }
          .bot .msg-bubble { background: rgba(255,255,255,0.08); color: #E5E5EA; border-bottom-left-radius: 4px; }
          .user .msg-bubble { background: #16A34A; color: #fff; border-bottom-right-radius: 4px; }

          .chips-container { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
          .chips-container::-webkit-scrollbar { display: none; }
          .chip-btn {
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            padding: 5px 10px;
            color: #E5E5EA;
            font-size: 10px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
          }
          .chip-btn:hover { background: rgba(34, 197, 94, 0.16); border-color: #22C55E; }

          .input-row {
            display: flex;
            gap: 6px;
            background: rgba(255,255,255,0.06);
            border-radius: 14px;
            padding: 4px;
            border: 1px solid rgba(255,255,255,0.1);
          }
          .chat-input { flex: 1; background: none; border: none; color: #fff; padding: 7px 10px; font-size: 12px; outline: none; }
          .send-btn {
            background: #22C55E;
            border: none;
            color: #052e16;
            border-radius: 10px;
            padding: 0 12px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 800;
          }

          .wallet-section {
            background: #000000;
            border: 1px solid rgba(34, 197, 94, 0.35);
            border-radius: 14px;
            padding: 9px 12px;
          }
          .wallet-info { display: flex; justify-content: space-between; align-items: center; }
          .coin-val { font-size: 14px; font-weight: 800; color: #4ADE80; }
          .lvl-badge {
            font-size: 10px;
            font-weight: 700;
            color: #E7E5E0;
            background: rgba(255, 255, 255, 0.12);
            padding: 3px 8px;
            border-radius: 8px;
          }

          .btn-google {
            width: 100%;
            background: #FFFFFF;
            color: #000000;
            padding: 10px;
            border-radius: 12px;
            border: none;
            font-size: 12px;
            font-weight: 700;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 6px;
          }
          .btn-hq {
            width: 100%;
            background: linear-gradient(135deg, #22C55E, #15803D);
            color: #FFFFFF;
            padding: 10px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 700;
            text-align: center;
            text-decoration: none;
            display: block;
            margin-top: 6px;
          }

          .user-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 6px;
            font-size: 10px;
            color: var(--text-secondary);
          }
          .logout-link { background: none; border: none; color: #FF453A; font-size: 10px; cursor: pointer; padding: 0; }

          .toast {
            position: fixed;
            bottom: 164px;
            right: 16px;
            background: #141418;
            border: 1px solid #22C55E;
            color: #4ADE80;
            padding: 8px 14px;
            border-radius: 12px;
            font-size: 11px;
            font-weight: 600;
            box-shadow: 0 8px 24px rgba(0,0,0,0.9);
            opacity: 0;
            transform: translateY(8px);
            pointer-events: none;
            transition: all 0.25s;
          }
          .toast.visible { opacity: 1; transform: translateY(0); }

          @media (max-width: 420px) {
            :host { bottom: 12px; right: 12px; }
            .bot-panel { width: calc(100vw - 24px); right: 0; }
          }
        </style>

        <div id="bot-toast" class="toast"></div>

        <div id="bot-panel" class="bot-panel" role="dialog" aria-label="RX Bot Assistant">
          <div class="panel-header">
            <div class="header-left">
              <div class="rx-cube-badge">RX</div>
              <div>
                <div class="bot-name" id="ui-bot-name">RX Bot 3D</div>
                <div class="bot-status"><span class="status-dot"></span><span id="ui-status-text">Aktiven</span></div>
              </div>
            </div>
            <div class="header-right">
              <div class="lang-toggle">
                <button class="lang-btn active" id="lang-sl">SL</button>
                <button class="lang-btn" id="lang-en">EN</button>
              </div>
              <button id="btn-close" class="close-btn" title="Zapri">✕</button>
            </div>
          </div>

          <div class="chat-box" id="chat-body"></div>
          <div class="chips-container" id="chips-box"></div>

          <div class="input-row">
            <input type="text" class="chat-input" id="chat-input" placeholder="Vprašaj me kaj o RAXDEV...">
            <button class="send-btn" id="btn-send">➔</button>
          </div>

          <div id="ui-guest-box">
            <button id="btn-google-login" class="btn-google">
              <svg width="14" height="14" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>
              <span id="ui-btn-login-text">Prijava z Google</span>
            </button>
          </div>

          <div id="ui-user-box" style="display: none;">
            <div class="wallet-section">
              <div class="wallet-info">
                <div>
                  <div style="font-size: 9px; color: var(--text-secondary);" id="ui-wallet-lbl">DENARNICA</div>
                  <div class="coin-val" id="ui-coins">0 RX</div>
                </div>
                <div class="lvl-badge" id="ui-level">LVL 1</div>
              </div>
            </div>
            <a href="${CONFIG.COMMAND_CENTER_URL}" class="btn-hq" id="ui-btn-hq">Odpri BotHQ Command Center →</a>
            <div class="user-meta">
              <span id="ui-user-email">Prijavljen</span>
              <button id="btn-logout" class="logout-link">Odjava</button>
            </div>
          </div>
        </div>

        <div id="bot-orb" class="bot-orb" title="RX Bot 3D">
          <div id="three-bot-stage"></div>
        </div>
      `;
    }

    attachEvents() {
      const orb = this.shadowRoot.getElementById('bot-orb');
      const closeBtn = this.shadowRoot.getElementById('btn-close');
      const loginBtn = this.shadowRoot.getElementById('btn-google-login');
      const logoutBtn = this.shadowRoot.getElementById('btn-logout');
      const sendBtn = this.shadowRoot.getElementById('btn-send');
      const chatInput = this.shadowRoot.getElementById('chat-input');
      const langSl = this.shadowRoot.getElementById('lang-sl');
      const langEn = this.shadowRoot.getElementById('lang-en');

      orb.addEventListener('click', () => {
        this.isExpanded = !this.isExpanded;
        this.shadowRoot.getElementById('bot-panel').classList.toggle('open', this.isExpanded);
        if (this.botController) this.botController.triggerWave();
        if (this.isExpanded) setTimeout(() => chatInput.focus(), 150);
      });

      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isExpanded = false;
        this.shadowRoot.getElementById('bot-panel').classList.remove('open');
      });

      loginBtn.addEventListener('click', () => this.handleGoogleLogin());
      if (logoutBtn) logoutBtn.addEventListener('click', () => this.handleLogout());

      sendBtn.addEventListener('click', () => {
        const text = chatInput.value;
        chatInput.value = '';
        this.handleUserMessage(text);
      });

      chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const text = chatInput.value;
          chatInput.value = '';
          this.handleUserMessage(text);
        }
      });

      langSl.addEventListener('click', () => this.setLanguage('sl'));
      langEn.addEventListener('click', () => this.setLanguage('en'));
    }

    updateUI() {
      const brain = window.RAXDEV_BRAIN?.[this.lang] || {
        quickChips: this.lang === 'sl' ? ['Kaj je RAXDEV?', 'Projekti', 'Povej šalo'] : ['What is RAXDEV?', 'Projects', 'Tell a joke'],
        placeholder: this.lang === 'sl' ? 'Vprašaj me kaj o RAXDEV...' : 'Ask me about RAXDEV...',
      };

      const statusEl = this.shadowRoot.getElementById('ui-status-text');
      if (statusEl) statusEl.textContent = this.lang === 'sl' ? 'Aktiven' : 'Online';

      const inputEl = this.shadowRoot.getElementById('chat-input');
      if (inputEl) inputEl.placeholder = brain.placeholder;

      const loginTxt = this.shadowRoot.getElementById('ui-btn-login-text');
      if (loginTxt) loginTxt.textContent = this.lang === 'sl' ? 'Prijava z Google (Sinhroniziraj)' : 'Sign in with Google (Sync)';

      const walletLbl = this.shadowRoot.getElementById('ui-wallet-lbl');
      if (walletLbl) walletLbl.textContent = this.lang === 'sl' ? 'DENARNICA' : 'WALLET';

      const hqBtn = this.shadowRoot.getElementById('ui-btn-hq');
      if (hqBtn) hqBtn.textContent = this.lang === 'sl' ? 'Odpri BotHQ Command Center →' : 'Open BotHQ Command Center →';

      const logoutBtn = this.shadowRoot.getElementById('btn-logout');
      if (logoutBtn) logoutBtn.textContent = this.lang === 'sl' ? 'Odjava' : 'Sign out';

      this.shadowRoot.getElementById('lang-sl').classList.toggle('active', this.lang === 'sl');
      this.shadowRoot.getElementById('lang-en').classList.toggle('active', this.lang === 'en');

      const chipsBox = this.shadowRoot.getElementById('chips-box');
      if (chipsBox) {
        chipsBox.innerHTML = brain.quickChips
          .map((chip) => `<button class="chip-btn" data-text="${chip}">${chip}</button>`)
          .join('');

        chipsBox.querySelectorAll('.chip-btn').forEach((btn) => {
          btn.addEventListener('click', () => this.handleUserMessage(btn.getAttribute('data-text')));
        });
      }

      const guestBox = this.shadowRoot.getElementById('ui-guest-box');
      const userBox = this.shadowRoot.getElementById('ui-user-box');

      if (this.user) {
        guestBox.style.display = 'none';
        userBox.style.display = 'block';
        const coins = this.profile?.coins ?? 250;
        const level = this.profile?.level ?? 1;
        this.shadowRoot.getElementById('ui-coins').textContent = `${this.formatNumber(coins)} RX`;
        this.shadowRoot.getElementById('ui-level').textContent = `LVL ${level}`;
        this.shadowRoot.getElementById('ui-user-email').textContent = this.user.email || 'Prijavljen';
      } else {
        guestBox.style.display = 'block';
        userBox.style.display = 'none';
      }
    }
  }

  customElements.define('raxdev-bot-companion', RaxdevBotCompanion);
})();
