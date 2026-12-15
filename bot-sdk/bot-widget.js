/**
 * RAXDEV BotHQ - Produkcijski Portalni Gradnik (<raxdev-bot-companion>)
 * Verzija: 5.0.0 (Mehak celoletni RX Bot vgrajen v kodo + Offline SL/EN klepet + Google Sync)
 */
(function () {
  if (customElements.get('raxdev-bot-companion')) return;

  const CONFIG = {
    SUPABASE_URL: 'https://nokzwxurhvsjpsuhzglb.supabase.co',
    SUPABASE_ANON_KEY: 'sb_publishable_jmmwtQ9YNgSALxs2ZfNMug_vLIYUbLO',
    COMMAND_CENTER_URL: '/bothq/',
    PORTAL_BONUS_COOLDOWN_MS: 60000,
  };

  // Mehak, zaobljen Pixar/Nintendo RX Bot (čist SVG s 3D senčenjem, deluje takoj brez zunanjih slik)
  const CUTE_BOT_SVG = `
    <svg viewBox="0 0 120 130" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bodyGrad" cx="38%" cy="28%" r="70%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="55%" stop-color="#E5E7EB"/>
          <stop offset="100%" stop-color="#9CA3AF"/>
        </radialGradient>
        <radialGradient id="headGrad" cx="35%" cy="25%" r="75%">
          <stop offset="0%" stop-color="#FFFFFF"/>
          <stop offset="60%" stop-color="#F3F4F6"/>
          <stop offset="100%" stop-color="#B0B7C3"/>
        </radialGradient>
        <linearGradient id="visorGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stop-color="#1E293B"/>
          <stop offset="100%" stop-color="#05070B"/>
        </linearGradient>
        <radialGradient id="eyeGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#7DD3FC"/>
          <stop offset="65%" stop-color="#0EA5E9"/>
          <stop offset="100%" stop-color="#0284C7"/>
        </radialGradient>
        <radialGradient id="hoverGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="rgba(56, 189, 248, 0.55)"/>
          <stop offset="100%" stop-color="rgba(56, 189, 248, 0)"/>
        </radialGradient>
      </defs>

      <!-- Spodnji lebdeči sij -->
      <ellipse cx="60" cy="118" rx="28" ry="6" fill="url(#hoverGlow)"/>

      <!-- Mehka ušeska / slušalke -->
      <rect x="16" y="42" width="12" height="24" rx="6" fill="#38BDF8"/>
      <rect x="92" y="42" width="12" height="24" rx="6" fill="#38BDF8"/>

      <!-- Antena na vrhu -->
      <line x1="60" y1="22" x2="60" y2="11" stroke="#CBD5E1" stroke-width="4" stroke-linecap="round"/>
      <circle cx="60" cy="9" r="5" fill="#38BDF8"/>

      <!-- Mehko zaobljeno telo -->
      <rect x="34" y="76" width="52" height="34" rx="17" fill="url(#bodyGrad)"/>
      <!-- RX jedro na prsih -->
      <circle cx="60" cy="93" r="9" fill="#0F172A"/>
      <circle cx="60" cy="93" r="5" fill="#38BDF8"/>

      <!-- Mehki zaobljeni roki -->
      <rect x="20" y="79" width="12" height="22" rx="6" transform="rotate(14 26 90)" fill="url(#bodyGrad)"/>
      <rect x="88" y="79" width="12" height="22" rx="6" transform="rotate(-14 94 90)" fill="url(#bodyGrad)"/>

      <!-- Velika mehka glava -->
      <rect x="22" y="20" width="76" height="58" rx="28" fill="url(#headGrad)"/>

      <!-- Temen steklen vizir -->
      <rect x="30" y="31" width="60" height="36" rx="18" fill="url(#visorGrad)"/>
      <!-- Odsev na vizirju -->
      <path d="M 38 36 Q 60 32 82 36" stroke="rgba(255,255,255,0.22)" stroke-width="2.5" stroke-linecap="round" fill="none"/>

      <!-- Velike sijoče oči (z animacijo mežikanja) -->
      <g class="bot-eyes">
        <circle cx="46" cy="49" r="7.5" fill="url(#eyeGlow)"/>
        <circle cx="43.5" cy="46.5" r="2.5" fill="#FFFFFF"/>
        <circle cx="74" cy="49" r="7.5" fill="url(#eyeGlow)"/>
        <circle cx="71.5" cy="46.5" r="2.5" fill="#FFFFFF"/>
      </g>

      <!-- Prijazen nasmeh -->
      <path d="M 54 57 Q 60 62 66 57" stroke="#38BDF8" stroke-width="2.5" stroke-linecap="round" fill="none"/>
    </svg>
  `;

  function loadScript(src, type = 'text/javascript') {
    return new Promise((resolve) => {
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; } const script = document.createElement('script'); script.src = src; script.type = type; script.async = true; script.onload = resolve; script.onerror = resolve; document.head.appendChild(script); }); }  async function ensureDependencies() { await Promise.all([ loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'), loadScript('/bot-sdk/raxdev-brain.js?v=2'), ]); }  class RaxdevBotCompanion extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); this.supabase = null; this.user = null; this.profile = null; this.lang = 'sl'; this.isExpanded = false; this.chatHistory = []; this.lastBonusTime = Number(localStorage.getItem('raxdev_last_portal_bonus') \vert{}\vert{} 0); }  async connectedCallback() { this.detectLanguage(); this.renderSkeleton(); this.attachEvents(); this.initChatWelcome();  try { await ensureDependencies(); this.updateUI(); this.initSupabase(); await this.syncSessionAndData(); this.observeLanguageChange(); } catch (err) { console.error('[BotHQ Widget] Napaka:', err); } }  detectLanguage() { const htmlLang = document.documentElement.lang?.toLowerCase(); const stored = localStorage.getItem('raxdev_lang'); if (stored === 'sl' \vert{}\vert{} stored === 'en') { this.lang = stored; } else if (htmlLang && htmlLang.startsWith('en')) { this.lang = 'en'; } else { this.lang = 'sl'; } }  observeLanguageChange() { const observer = new MutationObserver(() => { const oldLang = this.lang; this.detectLanguage(); if (oldLang !== this.lang) { this.updateUI(); this.initChatWelcome(); } }); observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); }  setLanguage(lang) { if (lang !== 'sl' && lang !== 'en') return; this.lang = lang; localStorage.setItem('raxdev_lang', lang); this.updateUI(); this.initChatWelcome(); }  formatNumber(num) { if (num == null) return '0'; if (num >= 1_000_000) return (num / 1_000_000).toFixed(2) + 'M'; if (num >= 1_000) return (num / 1_000).toFixed(1) + 'K'; return String(num); }  initSupabase() { if (!window.supabase) return; this.supabase = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, }, });  this.supabase.auth.onAuthStateChange(async (event, session) => { this.user = session?.user \vert{}\vert{} null; if (this.user) { if (window.location.search.includes('code=')) { window.history.replaceState({}, document.title, window.location.pathname); } await this.fetchOrCreatePlayerState(); await this.tryAwardPortalBonus(); } else { this.profile = null; } this.updateUI(); }); }  async syncSessionAndData() { if (!this.supabase) return; const { data } = await this.supabase.auth.getSession(); this.user = data?.session?.user \vert{}\vert{} null;  if (this.user) { await this.fetchOrCreatePlayerState(); await this.tryAwardPortalBonus(); } this.updateUI(); }  async fetchOrCreatePlayerState() { if (!this.supabase \vert{}\vert{} !this.user) return;  const { data: profileData } = await this.supabase .from('profiles') .select('username, coins, gems, xp, level') .eq('id', this.user.id) .maybeSingle();  if (profileData) { this.profile = profileData; } else { const fallbackProfile = { id: this.user.id, username: this.user.user_metadata?.full_name \vert{}\vert{} this.user.email?.split('@')[0] \vert{}\vert{} 'Igralec', coins: 250, gems: 10, xp: 0, level: 1, }; this.profile = fallbackProfile; await this.supabase.from('profiles').upsert(fallbackProfile); } }  async tryAwardPortalBonus() { const now = Date.now(); if (now - this.lastBonusTime < CONFIG.PORTAL_BONUS_COOLDOWN_MS) return;  try { const { data, error } = await this.supabase.rpc('award_portal_bonus', { p_source_page: window.location.pathname \vert{}\vert{} '/', });  if (!error && data?.awarded) { this.lastBonusTime = now; localStorage.setItem('raxdev_last_portal_bonus', String(now)); if (this.profile && typeof data.new_balance === 'number') { this.profile.coins = data.new_balance; } this.showToast(`+${data.amount || 25} RX!`);
        }
      } catch (_) {}
    }

    async handleGoogleLogin() {
      if (!this.supabase) return;
      const txt = this.shadowRoot.getElementById('ui-btn-login-text');
      if (txt) txt.textContent = this.lang === 'sl' ? 'Povezovanje...' : 'Connecting...';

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
      const welcomeMsg =
        this.lang === 'sl'
          ? 'Živijo! Sem RX Bot, tvoj pomočnik na portalu RAXDEV. Kako ti lahko pomagam?'
          : "Hi! I'm RX Bot, your RAXDEV assistant. How can I help you?";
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
          const cleanKw = kw
            .toLowerCase()
            .replace(/[čć]/g, 'c')
            .replace(/[š]/g, 's')
            .replace(/[ž]/g, 'z');
          return cleanInput.includes(cleanKw) || cleanKw.includes(cleanInput);
        });
        if (matches) {
          matchedResponse = entry.response;
          break;
        }
      }

      const finalResponse = matchedResponse || brain.fallback;

      setTimeout(() => {
        this.chatHistory.push({ sender: 'bot', text: finalResponse });
        this.renderChat();
      }, 280);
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
            --bg-card: rgba(10, 10, 14, 0.98);
            --border-subtle: rgba(255, 255, 255, 0.12);
            --text-primary: #F5F5F7;
            --text-secondary: #98989D;
            --gold: #FFD60A;
            --accent: #0EA5E9;
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
            position: fixed;
            bottom: 16px;
            right: 16px;
            z-index: 99999;
            user-select: none;
          }
          * { box-sizing: border-box; }

          /* Prosto lebdeč mehak RX Bot brez okvirja in ozadja */
          .bot-orb {
            width: 82px;
            height: 90px;
            background: transparent;
            cursor: pointer;
            position: relative;
            display: flex;
            align-items: center;
            justify-content: center;
            animation: floatBob 3.2s ease-in-out infinite;
            filter: drop-shadow(0 10px 18px rgba(0, 0, 0, 0.85));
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

          /* Nežno mežikanje oči */
          .bot-eyes {
            transform-origin: 60px 49px;
            animation: blinkEyes 4.5s infinite;
          }
          @keyframes blinkEyes {
            0%, 94%, 100% { transform: scaleY(1); }
            97% { transform: scaleY(0.12); }
          }

          .bot-panel {
            position: absolute;
            bottom: 102px;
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
            width: 30px;
            height: 32px;
          }
          .bot-name { font-size: 14px; font-weight: 700; }
          .bot-status { font-size: 10px; color: #30D158; display: flex; align-items: center; gap: 4px; }
          .status-dot { width: 6px; height: 6px; border-radius: 50%; background: #30D158; }

          .header-right {
            display: flex;
            align-items: center;
            gap: 6px;
          }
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
          .lang-btn.active {
            background: rgba(255,255,255,0.16);
            color: #fff;
          }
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
          .msg-bubble {
            max-width: 86%;
            padding: 8px 12px;
            border-radius: 14px;
            font-size: 12px;
            line-height: 1.4;
          }
          .bot .msg-bubble {
            background: rgba(255,255,255,0.08);
            color: #E5E5EA;
            border-bottom-left-radius: 4px;
          }
          .user .msg-bubble {
            background: var(--accent);
            color: #fff;
            border-bottom-right-radius: 4px;
          }

          .chips-container {
            display: flex;
            gap: 6px;
            overflow-x: auto;
            padding-bottom: 2px;
          }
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
            transition: all 0.15s;
          }
          .chip-btn:hover { background: rgba(255,255,255,0.14); border-color: var(--accent); }

          .input-row {
            display: flex;
            gap: 6px;
            background: rgba(255,255,255,0.06);
            border-radius: 14px;
            padding: 4px;
            border: 1px solid rgba(255,255,255,0.1);
          }
          .chat-input {
            flex: 1;
            background: none;
            border: none;
            color: #fff;
            padding: 7px 10px;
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

          .wallet-section {
            background: #000000;
            border: 1px solid rgba(255, 214, 10, 0.25);
            border-radius: 14px;
            padding: 9px 12px;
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
