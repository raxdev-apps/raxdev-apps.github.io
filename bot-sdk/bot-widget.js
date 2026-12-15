/**
 * RAXDEV RX Bot - Ultra HD Micro-Voxel 3D Edition (<raxdev-bot-companion>)
 * Verzija: 8.0.0 (2000+ mikro-kockic z InstancedMesh, bogata smaragdna zelena, SL/EN humor klepet)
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
   * Zgradi High-Detail 3D Micro-Voxel RX Bota (4x manjše kockice, 2000+ vokselov, bogata zelena)
   */
  function initThreeVoxelBot(container) {
    if (!window.THREE || !container) return null;
    const THREE = window.THREE;

    const width = container.clientWidth || 120;
    const height = container.clientHeight || 134;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, width / height, 0.1, 100);
    camera.position.set(0, 0.6, 19.5);
    camera.lookAt(0, -0.2, 0);

    const renderer = new THREE.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2.5));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Uravnotežena studijska osvetlitev (ne prežge zelenih in belih kock)
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.72);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 1.05);
    keyLight.position.set(8, 14, 12);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xd1fae5, 0.45);
    fillLight.position.set(-10, -4, 8);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x10b981, 0.85);
    rimLight.position.set(-6, 8, -10);
    scene.add(rimLight);

    // Zaobljena mikro-kocka (4x manjša od prejšnje)
    function createMicroCubeGeometry(size, radius) {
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

    const step = 0.21; // 4x manjši korak za visoko gostoto detajlov
    const cubeGeo = createMicroCubeGeometry(0.188, 0.036);

    // Bogate, nasičene barve brez prežiganja v belo
    const PALETTE = {
      white: new THREE.Color(0xe5e3dc),     // topla slonokoščena
      silver: new THREE.Color(0xb4b1a6),    // senčena siva
      darkSilver: new THREE.Color(0x78766e),// temnejši kovinski spoji
      visor: new THREE.Color(0x111318),     // globoko črn vizir
      green: new THREE.Color(0x16a34a),     // nasičena RAXDEV zelena
      brightGreen: new THREE.Color(0x22c55e),// živahna zelena za oči in RX znak
      glint: new THREE.Color(0xffffff),     // čisti bel odsev v očesu
    };

    const voxelMat = new THREE.MeshStandardMaterial({
      roughness: 0.34,
      metalness: 0.14,
    });

    // Zbiralniki za posamezne dele telesa (za tekočo animacijo)
    const parts = {
      head: [],
      body: [],
      leftArm: [],
      rightArm: [],
    };

    function pushVoxel(partName, gx, gy, gz, color, isEye = false, jitter = true) {
      parts[partName].push({ gx, gy, gz, color, isEye, jitter });
    }

    // =========================================================================
    // 1. GLAVA (Visoka ločljivost: 21 x 14 x 15 mikro-kockic)
    // =========================================================================
    for (let y = 0; y <= 13; y++) {
      for (let x = -10; x <= 10; x++) {
        for (let z = -6; z <= 7; z++) {
          // Zaobljena elipsoidna oblika glave (brez ostrih robov)
          const nx = x / 10.4;
          const ny = (y - 6.5) / 6.8;
          const nz = (z - 0.5) / 6.8;
          const dist = nx * nx + ny * ny + nz * nz;
          if (dist > 1.08) continue;

          // Vdolbina za sprednji vizir (z >= 5, x od -8 do 8, y od 3 do 10)
          const inVisorX = Math.abs(x) <= 7;
          const inVisorY = y >= 3 && y <= 10;
          const isVisorFront = z >= 6 && inVisorX && inVisorY;

          if (isVisorFront) {
            // Zaobljeni vogali vizirja
            if (Math.abs(x) === 7 && (y === 3 || y === 10)) {
              pushVoxel('head', x, y, z, PALETTE.silver, false, false);
              continue;
            }

            // Levo oko (x od -5 do -3, y od 5 do 8) in desno oko (x od 3 do 5, y od 5 do 8)
            const isLeftEye = x >= -5 && x <= -3 && y >= 5 && y <= 8;
            const isRightEye = x >= 3 && x <= 5 && y >= 5 && y <= 8;

            if (isLeftEye || isRightEye) {
              // Bel odsevni piksel v zgornjem levem kotu vsakega očesa
              const isGlint = (x === -5 || x === 3) && y === 8;
              const eyeColor = isGlint
                ? PALETTE.glint
                : y >= 7
                ? PALETTE.brightGreen
                : PALETTE.green;
              pushVoxel('head', x, y, z + 0.15, eyeColor, true, false);
            } else if (Math.abs(x) <= 1 && y === 4) {
              // Majhen prijazen zelen nasmeh
              pushVoxel('head', x, y, z + 0.1, PALETTE.green, false, false);
            } else {
              pushVoxel('head', x, y, z, PALETTE.visor, false, false);
            }
          } else {
            // Mozaik glave z naključnimi zelenimi kockicami (kot RX logotip)
            const hash = Math.abs((x * 19 + y * 37 + z * 13) % 23);
            let col = PALETTE.white;
            if (hash === 0) col = PALETTE.green;
            else if (hash % 4 === 0) col = PALETTE.silver;
            pushVoxel('head', x, y, z, col, false, true);
          }
        }
      }
    }

    // Slušalke ob straneh glave (x = ±11 in ±12)
    [-11, 11].forEach((sx) => {
      const dir = Math.sign(sx);
      for (let y = 5; y <= 8; y++) {
        for (let z = -1; z <= 2; z++) {
          pushVoxel('head', sx, y, z, PALETTE.darkSilver, false, false);
          if ((y === 6 || y === 7) && (z === 0 || z === 1)) {
            pushVoxel('head', sx + dir, y, z, PALETTE.green, false, false);
          }
        }
      }
    });

    // Dvojna antena na vrhu glave
    for (let y = 14; y <= 17; y++) {
      pushVoxel('head', 0, y, 0, y >= 16 ? PALETTE.brightGreen : PALETTE.silver, false, false);
    }
    pushVoxel('head', -1, 17, 0, PALETTE.green, false, false);
    pushVoxel('head', 1, 17, 0, PALETTE.green, false, false);

    // =========================================================================
    // 2. VRAT IN TRUP (15 x 11 x 10 mikro-kockic)
    // =========================================================================
    // Kovinski vrat
    for (let x = -3; x <= 3; x++) {
      for (let z = -2; z <= 2; z++) {
        pushVoxel('body', x, -1, z, PALETTE.darkSilver, false, false);
      }
    }

    // Glavni trup z zaobljenimi rameni
    for (let y = -11; y <= -2; y++) {
      for (let x = -7; x <= 7; x++) {
        for (let z = -4; z <= 5; z++) {
          const nx = x / 7.5;
          const ny = (y + 6.5) / 5.2;
          const nz = (z - 0.5) / 5.0;
          if (nx * nx + ny * ny + nz * nz > 1.12) continue;

          // Sprednji prsni zaslon z natančnim znakom "RX" iz zelenih mikro-kockic
          if (z >= 4 && Math.abs(x) <= 5 && y >= -9 && y <= -4) {
            // Črka R (x od -4 do -2, y od -8 do -5)
            const isR =
              (x === -4 && y >= -8 && y <= -5) ||
              (x === -3 && (y === -5 || y === -7)) ||
              (x === -2 && (y === -5 || y === -6 || y === -8));

            // Črka X (x od 1 do 4, y od -8 do -5)
            const isX =
              ((x === 1 || x === 4) && (y === -5 || y === -8)) ||
              ((x === 2 || x === 3) && (y === -6 || y === -7));

            if (isR || isX) {
              pushVoxel('body', x, y, z + 0.15, PALETTE.brightGreen, false, false);
            } else {
              pushVoxel('body', x, y, z, PALETTE.visor, false, false);
            }
          } else {
            const hash = Math.abs((x * 13 + y * 29 + z * 17) % 19);
            let col = PALETTE.white;
            if (hash === 0) col = PALETTE.green;
            else if (hash % 3 === 0) col = PALETTE.silver;
            pushVoxel('body', x, y, z, col, false, true);
          }
        }
      }
    }

    // Lebdeči pogonski obroč spodaj
    for (let x = -4; x <= 4; x++) {
      for (let z = -2; z <= 3; z++) {
        if (x * x + z * z > 18) continue;
        const isReactor = (x === -2 || x === 0 || x === 2) && Math.abs(z) <= 1;
        pushVoxel('body', x, -12, z, isReactor ? PALETTE.green : PALETTE.darkSilver, false, false);
      }
    }

    // =========================================================================
    // 3. LEVA IN DESNA 3D ROKA (z ramenskim sklepom in zeleno konico)
    // =========================================================================
    for (let y = -9; y <= -3; y++) {
      for (let z = 0; z <= 2; z++) {
        const isTip = y <= -8;
        const isShoulder = y === -3;
        const col = isTip ? PALETTE.green : isShoulder ? PALETTE.darkSilver : PALETTE.white;
        pushVoxel('leftArm', -9, y, z, col, false, !isTip);
        pushVoxel('leftArm', -10, y, z, col, false, !isTip);
        pushVoxel('rightArm', 9, y, z, col, false, !isTip);
        pushVoxel('rightArm', 10, y, z, col, false, !isTip);
      }
    }

    // Ustvari InstancedMesh za vsako skupino (ultra hitro 60fps izrisovanje)
    const botGroup = new THREE.Group();
    const dummy = new THREE.Object3D();
    const groupMeshes = {};
    const eyeInstances = [];

    Object.keys(parts).forEach((name) => {
      const list = parts[name];
      const instMesh = new THREE.InstancedMesh(cubeGeo, voxelMat, list.length);
      list.forEach((v, idx) => {
        dummy.position.set(v.gx * step, v.gy * step, v.gz * step);
        if (v.jitter) {
          dummy.rotation.set(
            Math.sin(v.gx * 1.7 + v.gy) * 0.05,
            Math.cos(v.gy * 1.3 + v.gz) * 0.05,
            Math.sin(v.gx + v.gz * 1.9) * 0.05
          );
        } else {
          dummy.rotation.set(0, 0, 0);
        }
        dummy.scale.set(1, 1, 1);
        dummy.updateMatrix();
        instMesh.setMatrixAt(idx, dummy.matrix);
        instMesh.setColorAt(idx, v.color);

        if (v.isEye) {
          eyeInstances.push({ instMesh, idx, v });
        }
      });
      instMesh.instanceMatrix.needsUpdate = true;
      if (instMesh.instanceColor) instMesh.instanceColor.needsUpdate = true;
      groupMeshes[name] = instMesh;
      botGroup.add(instMesh);
    });

    scene.add(botGroup);

    // Sledenje miški / dotiku
    let targetRotY = -0.22;
    let targetRotX = 0.08;
    const onPointerMove = (e) => {
      const rect = renderer.domElement.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dx = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      const dy = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
      targetRotY = dx * 0.55;
      targetRotX = dy * 0.35;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    const clock = new THREE.Clock();
    let frameId;
    function animate() {
      frameId = requestAnimationFrame(animate);
      const t = clock.getElapsedTime();

      // Nežno 3D lebdenje
      botGroup.position.y = Math.sin(t * 2.3) * 0.32;

      // Mehko obračanje proti kazalcu
      const idleYaw = Math.sin(t * 1.1) * 0.18;
      botGroup.rotation.y += (targetRotY + idleYaw - botGroup.rotation.y) * 0.06;
      botGroup.rotation.x += (targetRotX - botGroup.rotation.x) * 0.06;

      // Nežno nihanje rok
      groupMeshes.leftArm.rotation.x = Math.sin(t * 2.3 + 0.4) * 0.14;
      groupMeshes.rightArm.rotation.x = -Math.sin(t * 2.3 + 0.4) * 0.14;

      // Mežikanje zelenih mikro-oči vsake 4.2 sekunde
      const blinkCycle = t % 4.2;
      const isBlinking = blinkCycle > 4.02 && blinkCycle < 4.14;
      eyeInstances.forEach(({ instMesh, idx, v }) => {
        dummy.position.set(v.gx * step, v.gy * step, v.gz * step);
        dummy.rotation.set(0, 0, 0);
        dummy.scale.set(1, isBlinking ? 0.12 : 1, 1);
        dummy.updateMatrix();
        instMesh.setMatrixAt(idx, dummy.matrix);
      });
      if (eyeInstances.length > 0) {
        groupMeshes.head.instanceMatrix.needsUpdate = true;
      }

      renderer.render(scene, camera);
    }
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener('pointermove', onPointerMove);
      renderer.dispose();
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
        loadScript('/bot-sdk/raxdev-brain.js?v=6'),
      ]);

      const stage = this.shadowRoot.getElementById('three-bot-stage');
      initThreeVoxelBot(stage);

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
          ? 'Živijo! Sem RX Bot, tvoj HD 3D pomočnik na portalu RAXDEV. Kako ti lahko pomagam?'
          : "Hi! I'm RX Bot, your HD 3D assistant on RAXDEV. How can I help you?";
      this.chatHistory = [{ sender: 'bot', text: welcomeMsg }];
      this.renderChat();
    }

    handleUserMessage(text) {
      if (!text || !text.trim()) return;
      this.chatHistory.push({ sender: 'user', text });
      this.renderChat();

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
            bottom: 18px;
            right: 18px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          .bot-orb {
            width: 120px;
            height: 134px;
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
            transform: scale(1.07) translateY(-4px);
          }
          #three-bot-stage {
            width: 120px;
            height: 134px;
            pointer-events: none;
          }

          .bot-panel {
            position: absolute;
            bottom: 142px;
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
            bottom: 156px;
            right: 22px;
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
            :host { bottom: 14px; right: 14px; }
            .bot-panel { width: calc(100vw - 28px); right: 0; }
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
        quickChips: this.lang === 'sl' ? ['Kaj je RAXDEV?', 'Projekti', 'BotHQ'] : ['What is RAXDEV?', 'Projects', 'BotHQ'],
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
