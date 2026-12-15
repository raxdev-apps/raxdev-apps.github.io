/**
 * RAXDEV BotHQ - Produkcijski Portalni Gradnik (<raxdev-bot-companion>)
 * Verzija: 3.2.0 (Zanesljiva Google OAuth prijava + samodejna obnova profila)
 */
(function () {
  if (customElements.get('raxdev-bot-companion')) return;

  const CONFIG = {
    SUPABASE_URL: 'https://nokzwxurhvsjpsuhzglb.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_jmmwtQ9YNgSALxs2ZfNMug_vLIYUbLO',
    MODELS_BASE_PATH: '/bothq/models/',
    COMMAND_CENTER_URL: '/bothq/',
    PORTAL_BONUS_COOLDOWN_MS: 60000,
  };

  const AGENT_MAP = {
    bozicek: {
      name: 'Božiček Bot',
      file: 'Bozicek_Bot_3D.glb',
      accent: '#FF453A',
      quote: 'Ho-ho! Tvoji agenti pridno zbirajo podatke v ozadju.',
    },
    scout: {
      name: 'Scout Bot',
      file: 'Scout_Bot_3D.glb',
      accent: '#30D158',
      quote: 'Skeniram trende in nove priložnosti za RAXDEV.',
    },
    creator: {
      name: 'Creator Bot',
      file: 'Creator_Bot_3D.glb',
      accent: '#BF5AF2',
      quote: 'Pripravljam nove skripte in vizuale za objavo.',
    },
    manager: {
      name: 'Manager Bot',
      file: 'Manager_Bot_3D.glb',
      accent: '#FF9F0A',
      quote: 'Vsi sistemi delujejo optimalno. Čakam na tvojo odobritev.',
    },
  };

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
      loadScript('https://ajax.googleapis.com/ajax/libs/model-viewer/3.5.0/model-viewer.min.js', 'module'),
      loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'),
    ]);
  }

  class RaxdevBotCompanion extends HTMLElement {
    constructor() {
      super();
      this.attachShadow({ mode: 'open' });
      this.supabase = null;
      this.user = null;
      this.profile = null;
      this.activeAgentKey = 'bozicek';
      this.pendingApprovalsCount = 0;
      this.isExpanded = false;
      this.lastBonusTime = Number(localStorage.getItem('raxdev_last_portal_bonus') || 0);
    }

    async connectedCallback() {
      this.renderSkeleton();
      try {
        await ensureDependencies();
        this.initSupabase();
        await this.syncSessionAndData();
        this.attachEvents();
      } catch (err) {
        console.error('[BotHQ Widget] Napaka:', err);
      }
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
          // Počisti ?code= iz URL vrstice po uspešni Google prijavi
          if (window.location.search.includes('code=')) {
            window.history.replaceState({}, document.title, window.location.pathname);
          }
          await this.fetchOrCreatePlayerState();
          await this.tryAwardPortalBonus();
        } else {
          this.profile = null;
          this.pendingApprovalsCount = 0;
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

      const { data: profileData, error: profileErr } = await this.supabase
        .from('profiles')
        .select('username, coins, gems, active_agent_id, xp, level')
        .eq('id', this.user.id)
        .maybeSingle();

      if (profileData) {
        this.profile = profileData;
      } else {
        // Če profil še ne obstaja, ga nastavi lokalno in poskusi zapisati v bazo
        const fallbackProfile = {
          id: this.user.id,
          username: this.user.user_metadata?.full_name || this.user.email?.split('@')[0] || 'Igralec',
          coins: 250,
          gems: 10,
          active_agent_id: 'bozicek',
          xp: 0,
          level: 1,
        };
        this.profile = fallbackProfile;
        await this.supabase.from('profiles').upsert(fallbackProfile);
      }

      if (this.profile.active_agent_id && AGENT_MAP[this.profile.active_agent_id]) {
        this.activeAgentKey = this.profile.active_agent_id;
      }

      const { count } = await this.supabase
        .from('approvals')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', this.user.id)
        .eq('status', 'pending');

      this.pendingApprovalsCount = count || 0;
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
          this.showToast(`+${data.amount || 25} RX za raziskovanje portala!`);
        }
      } catch (_) {}
    }

    async handleGoogleLogin() {
      if (!this.supabase) return;
      const btn = this.shadowRoot.getElementById('btn-google-login');
      if (btn) btn.textContent = 'Povezovanje z Google...';

      const { error } = await this.supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin + window.location.pathname,
        },
      });
      if (error) {
        this.showToast('Napaka pri prijavi: ' + error.message);
      }
    }

    async handleLogout() {
      if (!this.supabase) return;
      await this.supabase.auth.signOut();
      this.user = null;
      this.profile = null;
      this.updateUI();
      this.showToast('Uspešno odjavljen.');
    }

    async handleSwitchAgent(agentKey) {
      if (!AGENT_MAP[agentKey]) return;
      this.activeAgentKey = agentKey;
      this.updateModelSource();
      this.updateUI();

      if (this.supabase && this.user) {
        await this.supabase
          .from('profiles')
          .update({ active_agent_id: agentKey })
          .eq('id', this.user.id);
      }
    }

    formatNumber(num) {
      if (num == null) return '0';
      if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M';
      if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K';
      return String(num);
    }

    showToast(message) {
      const toast = this.shadowRoot.getElementById('bot-toast');
      if (!toast) return;
      toast.textContent = message;
      toast.classList.add('visible');
      clearTimeout(this._toastTimer);
      this._toastTimer = setTimeout(() => {
        toast.classList.remove('visible');
      }, 3500);
    }

    renderSkeleton() {
      const agent = AGENT_MAP[this.activeAgentKey];
      const modelUrl = `${CONFIG.MODELS_BASE_PATH}${agent.file}`;

      this.shadowRoot.innerHTML = `
        <style>
          :host {
            --bg-card: rgba(12, 12, 16, 0.97);
            --border-subtle: rgba(255, 255, 255, 0.14);
            --text-primary: #F5F5F7;
            --text-secondary: #98989D;
            --gold: #FFD60A;
            --accent: ${agent.accent};
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 14px;
            right: 14px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }
          .bot-orb {
            width: 112px;
            height: 128px;
            background: transparent;
            border: none;
            cursor: pointer;
            position: relative;
            transition: transform 0.25s cubic-bezier(0.34, 1.56, 0.64, 1);
            display: flex;
            align-items: center;
            justify-content: center;
            overflow: visible;
          }
          .bot-orb:hover { transform: scale(1.06) translateY(-4px); }
          model-viewer#orb-viewer {
            width: 112px;
            height: 128px;
            background: transparent;
            pointer-events: none;
            --poster-color: transparent;
            filter: contrast(1.14) saturate(1.16) drop-shadow(0 8px 14px rgba(0, 0, 0, 0.85));
          }
          .badge {
            position: absolute;
            top: 6px;
            right: 8px;
            min-width: 22px;
            height: 22px;
            padding: 0 6px;
            border-radius: 11px;
            background: #FF453A;
            color: #fff;
            font-size: 11px;
            font-weight: 800;
            display: none;
            align-items: center;
            justify-content: center;
            border: 2px solid #000;
            z-index: 3;
          }
          .badge.active { display: flex; }
          .bot-panel {
            position: absolute;
            bottom: 136px;
            right: 0;
            width: 320px;
            background: var(--bg-card);
            backdrop-filter: blur(20px);
            -webkit-backdrop-filter: blur(20px);
            border: 1px solid var(--border-subtle);
            border-radius: 24px;
            padding: 16px;
            color: var(--text-primary);
            box-shadow: 0 24px 48px rgba(0, 0, 0, 0.98);
            opacity: 0;
            transform: translateY(14px) scale(0.95);
            pointer-events: none;
            transition: all 0.25s cubic-bezier(0.22, 1, 0.36, 1);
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
            margin-bottom: 10px;
          }
          .agent-title {
            font-size: 15px;
            font-weight: 700;
            display: flex;
            align-items: center;
            gap: 6px;
          }
          .status-dot {
            width: 8px;
            height: 8px;
            border-radius: 50%;
            background: #30D158;
            box-shadow: 0 0 8px #30D158;
          }
          .close-btn {
            background: rgba(255,255,255,0.08);
            border: none;
            color: var(--text-secondary);
            width: 26px;
            height: 26px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 14px;
          }
          .stage-box {
            width: 100%;
            height: 195px;
            background: radial-gradient(circle at 50% 55%, color-mix(in srgb, var(--accent) 24%, #0c0c10), #000000 85%);
            border-radius: 18px;
            border: 1px solid rgba(255,255,255,0.08);
            position: relative;
            margin-bottom: 12px;
            overflow: hidden;
          }
          model-viewer#stage-viewer {
            width: 100%;
            height: 100%;
            --poster-color: transparent;
            filter: contrast(1.14) saturate(1.16);
          }
          .agent-quote {
            font-size: 12px;
            line-height: 1.4;
            color: var(--text-secondary);
            background: rgba(255,255,255,0.04);
            padding: 8px 10px;
            border-radius: 12px;
            margin-bottom: 12px;
          }
          .agent-switcher {
            display: grid;
            grid-template-columns: repeat(4, 1fr);
            gap: 6px;
            margin-bottom: 12px;
          }
          .switcher-btn {
            background: rgba(255,255,255,0.05);
            border: 1px solid transparent;
            border-radius: 10px;
            padding: 6px 2px;
            color: var(--text-secondary);
            font-size: 10px;
            font-weight: 600;
            cursor: pointer;
            transition: all 0.2s;
          }
          .switcher-btn.active {
            background: rgba(255,255,255,0.12);
            border-color: var(--accent);
            color: #fff;
          }
          .wallet-row {
            display: flex;
            justify-content: space-between;
            align-items: center;
            background: #000000;
            border: 1px solid rgba(255, 214, 10, 0.25);
            border-radius: 14px;
            padding: 10px 12px;
            margin-bottom: 10px;
          }
          .coin-val { font-size: 14px; font-weight: 800; color: var(--gold); }
          .lvl-badge {
            font-size: 11px;
            font-weight: 700;
            color: #64D2FF;
            background: rgba(100, 210, 255, 0.12);
            padding: 3px 8px;
            border-radius: 8px;
          }
          .primary-btn {
            width: 100%;
            padding: 11px;
            border-radius: 14px;
            border: none;
            font-size: 13px;
            font-weight: 700;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            gap: 8px;
            transition: transform 0.15s;
          }
          .primary-btn:active { transform: scale(0.98); }
          .btn-google { background: #FFFFFF; color: #000000; }
          .btn-hq {
            background: linear-gradient(135deg, var(--accent), #0A84FF);
            color: #FFFFFF;
            text-decoration: none;
          }
          .user-meta {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-top: 8px;
            font-size: 11px;
            color: var(--text-secondary);
          }
          .logout-link {
            background: none;
            border: none;
            color: #FF453A;
            font-size: 11px;
            cursor: pointer;
            padding: 0;
          }
          .toast {
            position: fixed;
            bottom: 145px;
            right: 16px;
            background: #141418;
            border: 1px solid var(--gold);
            color: var(--gold);
            padding: 8px 14px;
            border-radius: 12px;
            font-size: 12px;
            font-weight: 600;
            box-shadow: 0 8px 24px rgba(0,0,0,0.9);
            opacity: 0;
            transform: translateY(8px);
            pointer-events: none;
            transition: all 0.25s;
          }
          .toast.visible { opacity: 1; transform: translateY(0); }
          @media (max-width: 420px) {
            :host { bottom: 10px; right: 10px; }
            .bot-panel { width: calc(100vw - 20px); right: 0; }
          }
        </style>

        <div id="bot-toast" class="toast"></div>

        <div id="bot-panel" class="bot-panel" role="dialog" aria-label="BotHQ Komandni Center">
          <div class="panel-header">
            <div class="agent-title">
              <span class="status-dot"></span>
              <span id="ui-agent-name">${agent.name}</span>
            </div>
            <button id="btn-close" class="close-btn" title="Zapri">✕</button>
          </div>

          <div class="stage-box">
            <model-viewer
              id="stage-viewer"
              src="${modelUrl}"
              alt="${agent.name}"
              auto-rotate
              rotation-per-second="20deg"
              camera-controls
              disable-zoom
              camera-orbit="0deg 80deg 105%"
              camera-target="auto auto auto"
              field-of-view="26deg"
              tone-mapping="neutral"
              shadow-intensity="1.2"
              shadow-softness="0.8"
              exposure="0.68"
              render-scale="2"
            ></model-viewer>
          </div>

          <div id="ui-agent-quote" class="agent-quote">"${agent.quote}"</div>

          <div class="agent-switcher" id="ui-switcher">
            <button class="switcher-btn active" data-agent="bozicek">Božiček</button>
            <button class="switcher-btn" data-agent="scout">Scout</button>
            <button class="switcher-btn" data-agent="creator">Creator</button>
            <button class="switcher-btn" data-agent="manager">Manager</button>
          </div>

          <div id="ui-guest-box">
            <button id="btn-google-login" class="primary-btn btn-google">
              <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"/><path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"/></svg>
              Prijava z Google (Sinhroniziraj BotHQ)
            </button>
          </div>

          <div id="ui-user-box" style="display: none;">
            <div class="wallet-row">
              <div>
                <div style="font-size: 10px; color: var(--text-secondary);">DENARNICA</div>
                <div class="coin-val" id="ui-coins">0 RX</div>
              </div>
              <div class="lvl-badge" id="ui-level">LVL 1</div>
            </div>
            <a href="${CONFIG.COMMAND_CENTER_URL}" class="primary-btn btn-hq">
              Odpri BotHQ Komandni Center →
            </a>
            <div class="user-meta">
              <span id="ui-user-email">Prijavljen</span>
              <button id="btn-logout" class="logout-link">Odjava</button>
            </div>
          </div>
        </div>

        <div id="bot-orb" class="bot-orb" title="Odpri BotHQ Agenta">
          <div id="ui-badge" class="badge">0</div>
          <model-viewer
            id="orb-viewer"
            src="${modelUrl}"
            alt="RAXDEV Agent"
            auto-rotate
            rotation-per-second="24deg"
            interaction-prompt="none"
            camera-orbit="0deg 80deg 108%"
            camera-target="auto auto auto"
            field-of-view="26deg"
            tone-mapping="neutral"
            shadow-intensity="1.2"
            exposure="0.68"
            render-scale="2"
          ></model-viewer>
        </div>
      `;
    }

    attachEvents() {
      const orb = this.shadowRoot.getElementById('bot-orb');
      const closeBtn = this.shadowRoot.getElementById('btn-close');
      const loginBtn = this.shadowRoot.getElementById('btn-google-login');
      const logoutBtn = this.shadowRoot.getElementById('btn-logout');
      const switcherBtns = this.shadowRoot.querySelectorAll('.switcher-btn');

      orb.addEventListener('click', () => {
        this.isExpanded = !this.isExpanded;
        this.shadowRoot.getElementById('bot-panel').classList.toggle('open', this.isExpanded);
      });

      closeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.isExpanded = false;
        this.shadowRoot.getElementById('bot-panel').classList.remove('open');
      });

      loginBtn.addEventListener('click', () => this.handleGoogleLogin());
      if (logoutBtn) logoutBtn.addEventListener('click', () => this.handleLogout());

      switcherBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const key = btn.getAttribute('data-agent');
          this.handleSwitchAgent(key);
        });
      });
    }

    updateModelSource() {
      const agent = AGENT_MAP[this.activeAgentKey];
      const modelUrl = `${CONFIG.MODELS_BASE_PATH}${agent.file}`;

      this.style.setProperty('--accent', agent.accent);

      const orbViewer = this.shadowRoot.getElementById('orb-viewer');
      const stageViewer = this.shadowRoot.getElementById('stage-viewer');
      if (orbViewer && orbViewer.getAttribute('src') !== modelUrl) {
        orbViewer.setAttribute('src', modelUrl);
      }
      if (stageViewer && stageViewer.getAttribute('src') !== modelUrl) {
        stageViewer.setAttribute('src', modelUrl);
      }
    }

    updateUI() {
      const agent = AGENT_MAP[this.activeAgentKey];
      this.updateModelSource();

      const nameEl = this.shadowRoot.getElementById('ui-agent-name');
      const quoteEl = this.shadowRoot.getElementById('ui-agent-quote');
      if (nameEl) nameEl.textContent = agent.name;
      if (quoteEl) quoteEl.textContent = `"${agent.quote}"`;

      this.shadowRoot.querySelectorAll('.switcher-btn').forEach((btn) => {
        btn.classList.toggle('active', btn.getAttribute('data-agent') === this.activeAgentKey);
      });

      const badgeEl = this.shadowRoot.getElementById('ui-badge');
      if (badgeEl) {
        badgeEl.textContent = String(this.pendingApprovalsCount);
        badgeEl.classList.toggle('active', this.pendingApprovalsCount > 0);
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
