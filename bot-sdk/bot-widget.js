/**
 * RAXDEV RX Bot - Voxel 3D Cube Edition (<raxdev-bot-companion>)
 * Verzija: 6.0.0 (Mehak Voxel RX Bot iz kockic + Offline SL/EN klepet + Google Sync)
 */
(function () {
  if (customElements.get('raxdev-bot-companion')) return;

  const CONFIG = {
    SUPABASE_URL: 'https://nokzwxurhvsjpsuhzglb.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_jmmwtQ9YNgSALxs2ZfNMug_vLIYUbLO',
    COMMAND_CENTER_URL: '/bothq/',
    PORTAL_BONUS_COOLDOWN_MS: 60000,
  };

  /**
   * Generator mehkega 3D Voxel RX Bota iz kockic (po vzoru RX / RAXDEV mozaika)
   * Barve:
   * W = topla svetlo siva / slonokoščena kocka (#E7E5E0)
   * S = senčena siva kocka (#C7C4BC)
   * D = temni vizir (#18181B)
   * G = RAXDEV zelena kocka (#22C55E)
   * L = svetla RAXDEV zelena kocka (#4ADE80)
   */
  function getVoxelBotSvg(uid) {
    const grid = [
      "......LL......", // 0: antena vrh
      "......GG......", // 1: antena steber
      "...WWWWWWWW...", // 2: vrh glave
      "..WWWWWWWWWW..", // 3: glava
      ".GWWDDDDDDWWG.", // 4: ušesa + vizir zgoraj
      ".GWWDDLLDDWWG.", // 5: ušesa + sijoče zelene oči
      "..WWDDGGDDWW..", // 6: oči spodaj
      "..WWWWWWWWWW..", // 7: brada
      "...SSSSSSSS...", // 8: vrat
      "..WWWWWWWWWW..", // 9: ramena
      ".SWWWGLLGWWWS.", // 10: roke + RX jedro
      ".SWWWGGGGWWWS.", // 11: roke + trebuh
      "..WWWWWWWWWW..", // 12: spodnji del trupa
      "...SSS..SSS...", // 13: nogi
      "...WWW..WWW..."  // 14: stopala
    ];

    const colors = {
      W: { top: '#F5F4F0', main: '#DFDDD6', side: '#B8B5AC' },
      S: { top: '#D6D3CB', main: '#BDB9B0', side: '#969288' },
      D: { top: '#27272A', main: '#141417', side: '#09090B' },
      G: { top: '#4ADE80', main: '#22C55E', side: '#15803D' },
      L: { top: '#86EFAC', main: '#4ADE80', side: '#16A34A' }
    };

    const size = 7.4;
    const gap = 1.1;
    const step = size + gap;
    const offsetX = 6;
    const offsetY = 4;

    let cubesSvg = '';

    for (let r = 0; r < grid.length; r++) {
      for (let c = 0; c < grid[r].length; c++) {
        const ch = grid[r][c];
        if (ch === '.') continue;

        const palette = colors[ch];
        const x = offsetX + c * step;
        const y = offsetY + r * step;

        // Rahla organska rotacija posamezne kockice (kot pri RX logotipu)
        const rot = ((r * 7 + c * 13) % 5) - 2;
        const isEye = (r === 5 || r === 6) && (ch === 'L' || ch === 'G');
        const eyeClass = isEye ? ' class="voxel-eye"' : '';

        cubesSvg += `
          <g${eyeClass} transform="translate(${x + size / 2}, ${y + size / 2}) rotate(${rot}) translate(${-size / 2}, ${-size / 2})">
            <!-- 3D globina spodaj/desno -->
            <rect x="0.8" y="1.2" width="${size}" height="${size}" rx="1.8" fill="${palette.side}"/>
            <!-- Glavna ploskev kocke -->
            <rect x="0" y="0" width="${size}" height="${size}" rx="1.8" fill="${palette.main}"/>
            <!-- Svetel zgornji rob za mehak 3D občutek -->
            <rect x="0.6" y="0.4" width="${size - 1.2}" height="1.6" rx="0.8" fill="${palette.top}" opacity="0.85"/>
          </g>
        `;
      }
    }

    return `
      <svg viewBox="0 0 132 142" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
        <!-- Mehka zelena senca lebdenja pod nogami -->
        <ellipse cx="66" cy="136" rx="32" ry="5" fill="rgba(34, 197, 94, 0.32)"/>
        ${cubesSvg}
      </svg>
    `;
  }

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
        loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'),
        loadScript('/bot-sdk/raxdev-brain.js?v=4'),
      ]);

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
          ? 'Živijo! Sem RX Bot, tvoj kockasti pomočnik na portalu RAXDEV. Kako ti lahko pomagam?'
          : "Hi! I'm RX Bot, your voxel assistant on RAXDEV. How can I help you?";
      this.chatHistory = [{ sender: 'bot', text: welcomeMsg }];
      this.renderChat();
    }

    handleUserMessage(text) {
      if (!text || !text.trim()) return;
      this.chatHistory.push({ sender: 'user', text });
      this.renderChat();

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
          matchedResponse = entry.response;
          break;
        }
      }

      setTimeout(() => {
        this.chatHistory.push({ sender: 'bot', text: matchedResponse || brain.fallback });
        this.renderChat();
      }, 250);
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
            --accent: #22C55E;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 22px;
            right: 22px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          /* Prosto lebdeči Voxel RX Bot brez odrezanih robov */
          .bot-orb {
            width: 88px;
            height: 96px;
            background: transparent;
            cursor: pointer;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: floatBob 3.2s ease-in-out infinite;
            filter: drop-shadow(0 12px 20px rgba(0, 0, 0, 0.9));
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
          }
          .bot-orb:hover {
            transform: scale(1.08) translateY(-4px);
            animation-play-state: paused;
          }

          @keyframes floatBob {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-7px); }
          }

          /* Živahno mežikanje zelenih voxel oči */
          .voxel-eye {
            animation: voxelBlink 4.2s infinite;
          }
          @keyframes voxelBlink {
            0%, 92%, 100% { opacity: 1; }
            95% { opacity: 0.15; }
          }

          .bot-panel {
            position: absolute;
            bottom: 108px;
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
          .bot-mini-avatar { width: 32px; height: 34px; }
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
            bottom: 126px;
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
            :host { bottom: 16px; right: 16px; }
            .bot-panel { width: calc(100vw - 32px); right: 0; }
          }
        </style>

        <div id="bot-toast" class="toast"></div>

        <div id="bot-panel" class="bot-panel" role="dialog" aria-label="RX Bot Assistant">
          <div class="panel-header">
            <div class="header-left">
              <div class="bot-mini-avatar">${getVoxelBotSvg('mini')}</div>
              <div>
                <div class="bot-name" id="ui-bot-name">RX Bot</div>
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

        <div id="bot-orb" class="bot-orb" title="RX Bot Assistant">
          ${getVoxelBotSvg('main')}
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
