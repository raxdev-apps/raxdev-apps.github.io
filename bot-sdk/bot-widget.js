/**
 * RAXDEV BotHQ - Produkcijski Portalni Gradnik (<raxdev-bot-companion>)
 * Verzija: 4.0.0 (Ultra-luškan mehak Božiček Bot + Offline dvojezični klepet SL/EN + RX denarnica)
 */
(function () {
  if (customElements.get('raxdev-bot-companion')) return;

  const CONFIG = {
    SUPABASE_URL: 'https://nokzwxurhvsjpsuhzglb.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_jmmwtQ9YNgSALxs2ZfNMug_vLIYUbLO',
    COMMAND_CENTER_URL: '/bothq/',
    PORTAL_BONUS_COOLDOWN_MS: 60000,
    AVATAR_IMG: 'https://images.generated.photos/ or repo path' // or reference 8n5YdL8KrDVkLuQj.png
  };

  const AVATAR_URL = 'https://raw.githubusercontent.com/raxdev-apps/raxdev-apps.github.io/main/bot-sdk/bozicek-cute.png';

  function loadScript(src, type = 'text/javascript') {
    return new Promise((resolve, reject) => {
      if (document.querySelector(`script[src="${src}"]`)) {
        resolve();
        return;
      }
      const script = document.createElement('script');
      script.src = src;
      script.type = type;
      script.async = true;
      script.onload = resolve;
      script.onerror = reject;
      document.head.appendChild(script);
    });
  }

  async function ensureDependencies() {
    await Promise.all([
      loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'),
      loadScript('/bot-sdk/raxdev-brain.js?v=1')
    ]);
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
      try {
        await ensureDependencies();
        this.initSupabase();
        await this.syncSessionAndData();
        this.initChatWelcome();
        this.attachEvents();
        this.observeLanguageChange();
      } catch (err) {
        console.error('[BotHQ Widget] Napaka:', err);
      }
    }

    detectLanguage() {
      const htmlLang = document.documentElement.lang?.toLowerCase();
      const stored = localStorage.getItem('raxdev_lang');
      if (stored === 'sl' || stored === 'en') {
        this.lang = stored;
      } else if (htmlLang && (htmlLang.startsWith('sl') || htmlLang.startsWith('en'))) {
        this.lang = htmlLang.startsWith('sl') ? 'sl' : 'en';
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

    initSupabase() {
      if (!window.supabase) return;
      this.supabase = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, {
        auth: {
          persistSession: true,
          autoRefreshToken: true,
          detectSessionInUrl: true,
        },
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
      const btn = this.shadowRoot.getElementById('btn-google-login');
      if (btn) btn.textContent = this.lang === 'sl' ? 'Povezovanje...' : 'Connecting...';

      const { error } = await this.supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname,
        },
      });
      if (error) {
        this.showToast('Error: ' + error.message);
      }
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
      const welcomeMsg = this.lang === 'sl' 
        ? "Živijo! Sem Božiček Bot, tvoj asistent na RAXDEV. Kako ti lahko pomagam danes?"
        : "Hello! I'm Santa Bot, your RAXDEV assistant. How can I help you today?";
      this.chatHistory = [{ sender: 'bot', text: welcomeMsg }];
      this.renderChat();
    }

    handleUserMessage(text) {
      if (!text.trim()) return;
      this.chatHistory.push({ sender: 'user', text });
      this.renderChat();

      const brain = window.RAXDEV_BRAIN?.[this.lang] || { fallback: "...", entries: [] };
      
      // Iskanje odgovora
      const cleanInput = text.toLowerCase()
        .replace(/[čć]/g, 'c').replace(/[š]/g, 's').replace(/[ž]/g, 'z')
        .replace(/[?!.]/g, '')
        .trim();

      let matchedResponse = null;

      for (const entry of brain.entries) {
        const matches = entry.keywords.some(kw => {
          const cleanKw = kw.replace(/[čć]/g, 'c').replace(/[š]/g, 's').replace(/[ž]/g, 'z');
          return cleanInput.includes(cleanKw) || cleanKw.includes(cleanInput);
        });
        if (matches) {
          matchedResponse = entry.response;
          break;
        }
      }

      const finalResponse = matchedResponse || brain.fallback;

      // Simulacija tipkanja
      setTimeout(() => {
        this.chatHistory.push({ sender: 'bot', text: finalResponse });
        this.renderChat();
      }, 350);
    }

    renderChat() {
      const body = this.shadowRoot.getElementById('chat-body');
      if (!body) return;
      body.innerHTML = this.chatHistory.map(msg => `
        <div class="msg ${msg.sender}">
          <div class="msg-bubble">${msg.text.replace(/\n/g, '<br>')}</div>
        </div>
      `).join('');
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
            --bg-card: rgba(10, 10, 14, 0.98);
            --border-subtle: rgba(255, 255, 255, 0.12);
            --text-primary: #F5F5F7;
            --text-secondary: #98989D;
            --gold: #FFD60A;
            --accent: #FF453A;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 16px;
            right: 16px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          /* Luštkan prosto lebdeči Božiček Bot s senco in nežnim lebdenjem */
          .bot-orb {
            width: 86px;
            height: 94px;
            background: transparent;
            cursor: pointer;
            position: relative;
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            animation: floatBob 3.2s ease-in-out infinite;
          }
          .bot-orb:hover {
            transform: scale(1.08) translateY(-4px);
            animation-play-state: paused;
          }
          .bot-img {
            width: 100%;
            height: 100%;
            object-fit: contain;
            filter: drop-shadow(0 10px 16px rgba(0, 0, 0, 0.75)) drop-shadow(0 0 10px rgba(255, 69, 58, 0.25));
          }

          @keyframes floatBob {
            0%, 100% { transform: translateY(0); }
            50% { transform: translateY(-7px); }
          }

          .badge {
            position: absolute;
            top: 4px;
            right: 6px;
            background: #FF453A;
            color: #fff;
            font-size: 10px;
            font-weight: 800;
            min-width: 18px;
            height: 18px;
            border-radius: 9px;
            display: flex;
            align-items: center;
            justify-content: center;
            border: 2px solid #000;
            box-shadow: 0 2px 6px rgba(255,69,58,0.5);
          }

          /* Komandna kartica */
          .bot-panel {
            position: absolute;
            bottom: 106px;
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
          .bot-panel.open {
            opacity: 1;
            transform: translateY(0) scale(1);
            pointer-events: auto;
          }

          .panel-header {
            display: flex;
            align-items: center;
            justify-content: space-between;
            border-bottom: 1px solid rgba(255,255,255,0.08);
            padding-bottom: 10px;
          }
          .header-left {
            display: flex;
            align-items: center;
            gap: 8px;
          }
          .bot-mini-avatar {
            width: 28px;
            height: 28px;
            border-radius: 50%;
            background: rgba(255,69,58,0.12);
            object-fit: contain;
          }
          .bot-name { font-size: 14px; font-weight: 700; }
          .bot-status { font-size: 10px; color: #30D158; display: flex; align-items: center; gap: 4px; }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #30D158; }

          .lang-toggle {
            display: flex;
            gap: 4px;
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
          .lang-btn.active {
            background: rgba(255,255,255,0.14);
            color: #fff;
          }

          /* Klepetalnik */
          .chat-box {
            height: 180px;
            overflow-y: auto;
            background: rgba(0, 0, 0, 0.35);
            border-radius: 16px;
            padding: 10px;
            display: flex;
            flex-direction: column;
            gap: 8px;
            border: 1px solid rgba(255,255,255,0.04);
          }
          .msg { display: flex; flex-direction: column; width: 100%; }
          .msg.bot { align-items: flex-start; }
          .msg.user { align-items: flex-end; }
          .msg-bubble {
            max-width: 85%;
            padding: 8px 12px;
            border-radius: 14px;
            font-size: 12px;
            line-height: 1.4;
          }
          .bot .msg-bubble {
            background: rgba(255,255,255,0.07);
            color: #E5E5EA;
            border-bottom-left-radius: 4px;
          }
          .user .msg-bubble {
            background: var(--accent);
            color: #fff;
            border-bottom-right-radius: 4px;
          }

          /* Hitri gumbi (Quick Chips) */
          .chips-container {
            display: flex;
            gap: 6px;
            overflow-x: auto;
            padding-bottom: 4px;
          }
          .chips-container::-webkit-scrollbar { display: none; }
          .chip-btn {
            background: rgba(255,255,255,0.06);
            border: 1px solid rgba(255,255,255,0.08);
            border-radius: 10px;
            padding: 5px 10px;
            color: #E5E5EA;
            font-size: 10px;
            font-weight: 600;
            white-space: nowrap;
            cursor: pointer;
            transition: all 0.15s;
          }
          .chip-btn:hover { background: rgba(255,255,255,0.12); border-color: var(--accent); }

          /* Vnosno polje */
          .input-row {
            display: flex;
            gap: 6px;
            background: rgba(255,255,255,0.05);
            border-radius: 14px;
            padding: 4px;
            border: 1px solid rgba(255,255,255,0.08);
          }
          .chat-input {
            flex: 1;
            background: none;
            border: none;
            color: #fff;
            padding: 8px 10px;
            font-size: 12px;
            outline: none;
          }
          .send-btn {
            background: var(--accent);
            border: none;
            color: #fff;
            border-radius: 10px;
            padding: 0 12px;
            cursor: pointer;
            font-size: 12px;
            font-weight: 700;
          }

          /* Denarnica / Google prijava */
          .wallet-section {
            background: #000000;
            border: 1px solid rgba(255, 214, 10, 0.2);
            border-radius: 16px;
            padding: 10px 12px;
            margin-top: 4px;
          }
          .wallet-info {
            display: flex;
            justify-content: space-between;
            align-items: center;
          }
          .coin-val { font-size: 14px; font-weight: 800; color: var(--gold); }
          .lvl-badge {
            font-size: 10px;
            font-weight: 700;
            color: #64D2FF;
            background: rgba(100, 210, 255, 0.12);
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
            background: linear-gradient(135deg, var(--accent), #0A84FF);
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
          .logout-link {
            background: none;
            border: none;
            color: #FF453A;
            font-size: 10px;
            cursor: pointer;
            padding: 0;
          }

          .toast {
            position: fixed;
            bottom: 125px;
            right: 16px;
            background: #141418;
            border: 1px solid var(--gold);
            color: var(--gold);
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
        </style>

        <div id="bot-toast" class="toast"></div>

        <div id="bot-panel" class="bot-panel" role="dialog" aria-label="BotHQ Companion">
          <div class="panel-header">
            <div class="header-left">
              <img src="${AVATAR_URL}" class="bot-mini-avatar" alt="Bot">
              <div>
                <div class="bot-name" id="ui-bot-name">Božiček Bot</div>
                <div class="bot-status"><span class="status-dot"></span><span id="ui-status-text">Online</span></div>
              </div>
            </div>
            <div class="lang-toggle">
              <button class="lang-btn" id="lang-sl">SL</button>
              <button class="lang-btn" id="lang-en">EN</button>
            </div>
          </div>

          <!-- Offline Chat -->
          <div class="chat-box" id="chat-body"></div>

          <!-- Quick Chips -->
          <div class="chips-container" id="chips-box"></div>

          <!-- Chat Input -->
          <div class="input-row">
            <input type="text" class="chat-input" id="chat-input" placeholder="Vprašaj me kaj o RAXDEV...">
            <button class="send-btn" id="btn-send">➔</button>
          </div>

          <!-- Google Login / Wallet -->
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

        <!-- Prosto lebdeči ultra-lušten Božiček Bot -->
        <div id="bot-orb" class="bot-orb" title="BotHQ Assistant">
          <img src="${AVATAR_URL}" class="bot-img" alt="Božiček Bot">
        </div>
      `;
    }

    attachEvents() {
      const orb = this.shadowRoot.getElementById('bot-orb');
      const loginBtn = this.shadowRoot.getElementById('btn-google-login');
      const logoutBtn = this.shadowRoot.getElementById('btn-logout');
      const sendBtn = this.shadowRoot.getElementById('btn-send');
      const chatInput = this.shadowRoot.getElementById('chat-input');
      const langSl = this.shadowRoot.getElementById('lang-sl');
      const langEn = this.shadowRoot.getElementById('lang-en');

      orb.addEventListener('click', () => {
        this.isExpanded = !this.isExpanded;
        this.shadowRoot.getElementById('bot-panel').classList.toggle('open', this.isExpanded);
        if (this.isExpanded) {
          setTimeout(() => chatInput.focus(), 150);
        }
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
      const brain = window.RAXDEV_BRAIN?.[this.lang] || { quickChips: [], placeholder: "..." };

      const nameEl = this.shadowRoot.getElementById('ui-bot-name');
      if (nameEl) nameEl.textContent = this.lang === 'sl' ? 'Božiček Bot' : 'Santa Bot';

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

      // Lang buttons active state
      this.shadowRoot.getElementById('lang-sl').classList.toggle('active', this.lang === 'sl');
      this.shadowRoot.getElementById('lang-en').classList.toggle('active', this.lang === 'en');

      // Quick Chips
      const chipsBox = this.shadowRoot.getElementById('chips-box');
      if (chipsBox) {
        chipsBox.innerHTML = brain.quickChips.map(chip => `
          <button class="chip-btn" data-text="${chip}">${chip}</button>
        `).join('');

        chipsBox.querySelectorAll('.chip-btn').forEach(btn => {
          btn.addEventListener('click', () => {
            this.handleUserMessage(btn.getAttribute('data-text'));
          });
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
