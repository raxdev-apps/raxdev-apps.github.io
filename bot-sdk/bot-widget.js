/**
 * RAXDEV RX Astro-Buddy - Organic Living Mosaic Edition (<raxdev-bot-companion>)
 * Verzija: 11.0.0 (Žive premikajoče se kockice po vzoru RX logotipa + 0% obremenitve telefona + SL/EN klepet + Google Sync)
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
   * Živi mozaik kockic po vzoru glavnega RX logotipa (vsaka kockica rahlo diha in niha posebej)
   */
  function initOrganicMosaicBot(canvas) {
    if (!canvas) return null;
    const ctx = canvas.getContext('2d');
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const logicalW = 64;
    const logicalH = 76;

    canvas.width = logicalW * dpr;
    canvas.height = logicalH * dpr;
    ctx.scale(dpr, dpr);

    // Mreža kockic za RX Astro-Buddyja s kapo in nasmehom
    // C = kapa, V = šilt kape, G = RAXDEV zelena, L = svetla zelena,
    // W = slonokoščena čelada, S = senčena siva, D = temni vizir
    const grid = [
      "......LL......", // 0: gumbek kape
      "....CCCCCC....", // 1: kapa zgoraj
      "...CCCGCCCC...", // 2: kapa + RX znak
      "..CCCCCCCCCC..", // 3: kapa
      "..VVVVVVVVVV..", // 4: šilt kape
      "..WWWWWWWWWW..", // 5: čelo čelade
      ".SWWDDDDDDWWS.", // 6: vizir + slušalke
      ".SWWDLDDLDDWS.", // 7: sijoče zelene oči
      ".SWWDGDDGDDWS.", // 8: oči spodaj
      "..WWDGDDGDWW..", // 9: zelena lička + nasmeh
      "..WWWWWWWWWW..", // 10: brada
      "...SSSSSSSS...", // 11: vrat
      "..WWWWWWWWWW..", // 12: ramena
      ".SWWWGLLGWWWS.", // 13: roke + RX jedro
      ".SWWWGGGGWWWS.", // 14: roke + trup
      "..WWWWWWWWWW..", // 15: pas
      "...SSS..SSS...", // 16: nogi
      "...GGG..GGG..."  // 17: zeleni podplati
    ];

    const palette = {
      W: { top: '#FAF9F5', main: '#E6E4DD', side: '#B8B5AB' },
      S: { top: '#DFDDD5', main: '#C4C1B7', side: '#959288' },
      C: { top: '#434652', main: '#272930', side: '#141519' },
      V: { top: '#2B2B30', main: '#16161A', side: '#09090B' },
      D: { top: '#22252E', main: '#0E1015', side: '#050608' },
      G: { top: '#4ADE80', main: '#22C55E', side: '#15803D' },
      L: { top: '#BBF7D0', main: '#4ADE80', side: '#16A34A' }
    };

    const cubeSize = 3.55;
    const gap = 0.62;
    const step = cubeSize + gap;
    const offsetX = (logicalW - grid[0].length * step + gap) / 2;
    const offsetY = 3.5;

    const voxels = [];
    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        if (ch === '.') continue;

        // Rahlo naključni odtenki na čeladi in trupu, kot pri glavnem RX napisu
        let colorKey = ch;
        if (ch === 'W' && ((r * 7 + c * 11) % 6 === 0)) {
          colorKey = 'S';
        }

        const isEye = (r === 7 || r === 8) && (ch === 'L' || ch === 'G');
        const isVisor = ch === 'D' || ch === 'V' || ch === 'C';
        const isRightArm = (r === 13 || r === 14) && c === 12;

        // Vsaka kocka dobi svojo edinstveno fazo, hitrost in osnovni nagib (kot RX na sredini)
        const seed = r * 17.3 + c * 31.7;
        voxels.push({
          r,
          c,
          bx: offsetX + c * step + cubeSize / 2,
          by: offsetY + r * step + cubeSize / 2,
          colors: palette[colorKey],
          phase: seed,
          speed: 1.8 + (Math.abs(Math.sin(seed)) * 1.4),
          baseAngle: isVisor ? 0 : Math.sin(seed * 1.3) * 0.08,
          ampX: isVisor ? 0.12 : 0.48,
          ampY: isVisor ? 0.15 : 0.55,
          ampRot: isVisor ? 0.01 : 0.075,
          isEye,
          isRightArm,
          // Vektor razpršitve ob dotiku/hoverju
          scatterX: (c - 6.5) * 0.85,
          scatterY: (r - 8.5) * 0.85,
        });
      }
    }

    let scatterAmount = 0;
    let targetScatter = 0;
    let waveTimer = 2.2;
    let rafId = null;
    let isVisible = true;
    const startTime = performance.now();

    function drawRoundedCube(x, y, s, angle, colors, scaleY = 1) {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.scale(1, scaleY);

      const half = s / 2;
      const rad = 0.85;

      // 3D globina (spodnji/desni rob)
      ctx.fillStyle = colors.side;
      ctx.beginPath();
      ctx.roundRect(-half + 0.45, -half + 0.65, s, s, rad);
      ctx.fill();

      // Glavna ploskev kocke
      ctx.fillStyle = colors.main;
      ctx.beginPath();
      ctx.roundRect(-half, -half, s, s, rad);
      ctx.fill();

      // Svetel zgornji rob za mehak 3D odsev
      ctx.fillStyle = colors.top;
      ctx.globalAlpha = 0.78;
      ctx.beginPath();
      ctx.roundRect(-half + 0.35, -half + 0.25, s - 0.7, 0.9, 0.4);
      ctx.fill();

      ctx.restore();
    }

    function render(now) {
      if (!isVisible) return;
      rafId = requestAnimationFrame(render);

      const t = (now - startTime) * 0.001;
      scatterAmount += (targetScatter - scatterAmount) * 0.14;

      ctx.clearRect(0, 0, logicalW, logicalH);

      // Mehka zelena senca spodaj
      const floatY = Math.sin(t * 2.4) * 1.4;
      ctx.save();
      ctx.fillStyle = 'rgba(34, 197, 94, 0.32)';
      ctx.beginPath();
      ctx.ellipse(logicalW / 2, logicalH - 3, 14 - floatY * 0.6, 2.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();

      // Mežikanje oči vsake ~4 sekunde
      const blinkMod = t % 4.1;
      const eyeScaleY = blinkMod > 3.92 && blinkMod < 4.04 ? 0.18 : 1;

      const isWaving = t < waveTimer;

      for (let i = 0; i < voxels.length; i++) {
        const v = voxels[i];

        // Nežno organsko valovanje vsake posamezne kocke (enako kot RX logotip)
        const ox = Math.sin(t * v.speed + v.phase) * v.ampX + v.scatterX * scatterAmount;
        const oy = Math.cos(t * (v.speed * 0.9) + v.phase) * v.ampY + floatY + v.scatterY * scatterAmount;
        let rot = v.baseAngle + Math.sin(t * v.speed + v.phase * 1.4) * v.ampRot + scatterAmount * Math.sin(v.phase) * 0.35;

        let extraX = 0;
        let extraY = 0;
        if (v.isRightArm && isWaving) {
          extraX = 1.4;
          extraY = -1.8 + Math.sin(t * 11) * 0.9;
          rot -= 0.45 + Math.sin(t * 11) * 0.25;
        }

        drawRoundedCube(
          v.bx + ox + extraX,
          v.by + oy + extraY,
          cubeSize,
          rot,
          v.colors,
          v.isEye ? eyeScaleY : 1
        );
      }
    }

    // Pavziraj animacijo, ko zavihek ni viden (prihranek baterije)
    const onVisibility = () => {
      isVisible = !document.hidden;
      if (isVisible) {
        cancelAnimationFrame(rafId);
        rafId = requestAnimationFrame(render);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    rafId = requestAnimationFrame(render);

    return {
      pulseScatter() {
        targetScatter = 1;
        waveTimer = (performance.now() - startTime) * 0.001 + 2.0;
        setTimeout(() => {
          targetScatter = 0;
        }, 240);
      },
      setHover(hovering) {
        targetScatter = hovering ? 0.38 : 0;
      },
      destroy() {
        cancelAnimationFrame(rafId);
        document.removeEventListener('visibilitychange', onVisibility);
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
      this.mosaicCtrl = null;
      this.lastBonusTime = Number(localStorage.getItem('raxdev_last_portal_bonus') || 0);
    }

    connectedCallback() {
      this.detectLanguage();
      this.renderSkeleton();

      const canvas = this.shadowRoot.getElementById('rx-mosaic-canvas');
      this.mosaicCtrl = initOrganicMosaicBot(canvas);

      this.attachEvents();
      this.initChatWelcome();

      const initDeferred = async () => {
        await Promise.all([
          loadScript('/bot-sdk/raxdev-brain.js?v=9'),
          loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'),
        ]);
        this.updateUI();
        this.initSupabase();
        await this.syncSessionAndData();
        this.observeLanguageChange();
      };

      if ('requestIdleCallback' in window) {
        requestIdleCallback(() => initDeferred(), { timeout: 1500 });
      } else {
        setTimeout(initDeferred, 400);
      }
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
          ? 'Živijo! Sem RX Bot, tvoj kockasti pomočnik na portalu RAXDEV. Kako ti lahko pomagam?'
          : "Hi! I'm RX Bot, your voxel assistant on RAXDEV. How can I help you?";
      this.chatHistory = [{ sender: 'bot', text: welcomeMsg }];
      this.renderChat();
    }

    handleUserMessage(text) {
      if (!text || !text.trim()) return;
      this.chatHistory.push({ sender: 'user', text });
      this.renderChat();
      if (this.mosaicCtrl) this.mosaicCtrl.pulseScatter();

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
      }, 200);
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
            --accent: #16a34a;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 14px;
            right: 14px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          .bot-orb {
            width: 64px;
            height: 76px;
            background: transparent;
            cursor: pointer;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            filter: drop-shadow(0 6px 14px rgba(0, 0, 0, 0.88));
          }
          #rx-mosaic-canvas {
            width: 64px;
            height: 76px;
            display: block;
          }

          .bot-panel {
            position: absolute;
            bottom: 84px;
            right: 0;
            width: 320px;
            background: var(--bg-card);
            border: 1px solid var(--border-subtle);
            border-radius: 22px;
            padding: 15px;
            color: var(--text-primary);
            box-shadow: 0 20px 45px rgba(0, 0, 0, 0.96);
            opacity: 0;
            transform: translateY(12px) scale(0.96);
            pointer-events: none;
            transition: opacity 0.2s ease, transform 0.2s ease;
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
            padding-bottom: 9px;
          }
          .header-left { display: flex; align-items: center; gap: 8px; }
          .rx-cube-badge {
            width: 26px;
            height: 26px;
            border-radius: 7px;
            background: linear-gradient(135deg, #22C55E, #15803D);
            color: #fff;
            font-weight: 800;
            font-size: 11px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
          .bot-name { font-size: 13px; font-weight: 700; }
          .bot-status { font-size: 10px; color: #22C55E; display: flex; align-items: center; gap: 4px; }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #22C55E; }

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
            height: 170px;
            overflow-y: auto;
            background: rgba(0, 0, 0, 0.45);
            border-radius: 14px;
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            border: 1px solid rgba(255,255,255,0.05);
          }
          .msg { display: flex; flex-direction: column; width: 100%; }
          .msg.bot { align-items: flex-start; }
          .msg.user { align-items: flex-end; }
          .msg-bubble { max-width: 86%; padding: 8px 11px; border-radius: 13px; font-size: 12px; line-height: 1.4; }
          .bot .msg-bubble { background: rgba(255,255,255,0.08); color: #E5E5EA; border-bottom-left-radius: 4px; }
          .user .msg-bubble { background: #16A34A; color: #fff; border-bottom-right-radius: 4px; }

          .chips-container { display: flex; gap: 6px; overflow-x: auto; padding-bottom: 2px; }
          .chips-container::-webkit-scrollbar { display: none; }
          .chip-btn {
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.1);
            border-radius: 10px;
            padding: 5px 9px;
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
            border-radius: 12px;
            padding: 4px;
            border: 1px solid rgba(255,255,255,0.1);
          }
          .chat-input { flex: 1; background: none; border: none; color: #fff; padding: 6px 9px; font-size: 12px; outline: none; }
          .send-btn {
            background: #22C55E;
            border: none;
            color: #052e16;
            border-radius: 9px;
            padding: 0 11px;
            cursor: pointer;
            font-size: 13px;
            font-weight: 800;
          }

          .wallet-section {
            background: #000000;
            border: 1px solid rgba(34, 197, 94, 0.35);
            border-radius: 12px;
            padding: 8px 11px;
          }
          .wallet-info { display: flex; justify-content: space-between; align-items: center; }
          .coin-val { font-size: 13px; font-weight: 800; color: #4ADE80; }
          .lvl-badge {
            font-size: 10px;
            font-weight: 700;
            color: #E7E5E0;
            background: rgba(255, 255, 255, 0.12);
            padding: 2px 7px;
            border-radius: 7px;
          }

          .btn-google {
            width: 100%;
            background: #FFFFFF;
            color: #000000;
            padding: 9px;
            border-radius: 11px;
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
            padding: 9px;
            border-radius: 11px;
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
            bottom: 92px;
            right: 14px;
            background: #141418;
            border: 1px solid #22C55E;
            color: #4ADE80;
            padding: 7px 12px;
            border-radius: 10px;
            font-size: 11px;
            font-weight: 600;
            opacity: 0;
            transform: translateY(6px);
            pointer-events: none;
            transition: opacity 0.2s, transform 0.2s;
          }
          .toast.visible { opacity: 1; transform: translateY(0); }

          @media (max-width: 480px) {
            :host { bottom: 10px; right: 10px; }
            .bot-orb, #rx-mosaic-canvas { width: 52px; height: 62px; }
            .bot-panel { width: calc(100vw - 20px); bottom: 70px; right: 0; }
          }
        </style>

        <div id="bot-toast" class="toast"></div>

        <div id="bot-panel" class="bot-panel" role="dialog" aria-label="RX Bot Assistant">
          <div class="panel-header">
            <div class="header-left">
              <div class="rx-cube-badge">RX</div>
              <div>
                <div class="bot-name">RX Bot</div>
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

        <div id="bot-orb" class="bot-orb" title="RX Bot">
          <canvas id="rx-mosaic-canvas"></canvas>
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

      orb.addEventListener('pointerenter', () => {
        if (this.mosaicCtrl) this.mosaicCtrl.setHover(true);
      });
      orb.addEventListener('pointerleave', () => {
        if (this.mosaicCtrl) this.mosaicCtrl.setHover(false);
      });

      orb.addEventListener('click', () => {
        this.isExpanded = !this.isExpanded;
        this.shadowRoot.getElementById('bot-panel').classList.toggle('open', this.isExpanded);
        if (this.mosaicCtrl) this.mosaicCtrl.pulseScatter();
        if (this.isExpanded) setTimeout(() => chatInput.focus(), 120);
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
