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
      if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; } const script = document.createElement('script'); script.src = src; script.type = type; script.async = true; script.onload = resolve; script.onerror = reject; document.head.appendChild(script); }); }  async function ensureDependencies() { await Promise.all([ loadScript('https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2'), loadScript('/bot-sdk/raxdev-brain.js?v=1') ]); }  class RaxdevBotCompanion extends HTMLElement { constructor() { super(); this.attachShadow({ mode: 'open' }); this.supabase = null; this.user = null; this.profile = null; this.lang = 'sl'; this.isExpanded = false; this.chatHistory = []; this.lastBonusTime = Number(localStorage.getItem('raxdev_last_portal_bonus') \vert{}\vert{} 0); }  async connectedCallback() { this.detectLanguage(); this.renderSkeleton(); try { await ensureDependencies(); this.initSupabase(); await this.syncSessionAndData(); this.initChatWelcome(); this.attachEvents(); this.observeLanguageChange(); } catch (err) { console.error('[BotHQ Widget] Napaka:', err); } }  detectLanguage() { const htmlLang = document.documentElement.lang?.toLowerCase(); const stored = localStorage.getItem('raxdev_lang'); if (stored === 'sl' \vert{}\vert{} stored === 'en') { this.lang = stored; } else if (htmlLang && (htmlLang.startsWith('sl') \vert{}\vert{} htmlLang.startsWith('en'))) { this.lang = htmlLang.startsWith('sl') ? 'sl' : 'en'; } else { this.lang = 'sl'; } }  observeLanguageChange() { const observer = new MutationObserver(() => { const oldLang = this.lang; this.detectLanguage(); if (oldLang !== this.lang) { this.updateUI(); this.initChatWelcome(); } }); observer.observe(document.documentElement, { attributes: true, attributeFilter: ['lang'] }); }  setLanguage(lang) { if (lang !== 'sl' && lang !== 'en') return; this.lang = lang; localStorage.setItem('raxdev_lang', lang); this.updateUI(); this.initChatWelcome(); }  initSupabase() { if (!window.supabase) return; this.supabase = window.supabase.createClient(CONFIG.SUPABASE_URL, CONFIG.SUPABASE_ANON_KEY, { auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true, }, });  this.supabase.auth.onAuthStateChange(async (event, session) => { this.user = session?.user \vert{}\vert{} null; if (this.user) { if (window.location.search.includes('code=')) { window.history.replaceState({}, document.title, window.location.pathname); } await this.fetchOrCreatePlayerState(); await this.tryAwardPortalBonus(); } else { this.profile = null; } this.updateUI(); }); }  async syncSessionAndData() { if (!this.supabase) return; const { data } = await this.supabase.auth.getSession(); this.user = data?.session?.user \vert{}\vert{} null;  if (this.user) { await this.fetchOrCreatePlayerState(); await this.tryAwardPortalBonus(); } this.updateUI(); }  async fetchOrCreatePlayerState() { if (!this.supabase \vert{}\vert{} !this.user) return;  const { data: profileData } = await this.supabase .from('profiles') .select('username, coins, gems, xp, level') .eq('id', this.user.id) .maybeSingle();  if (profileData) { this.profile = profileData; } else { const fallbackProfile = { id: this.user.id, username: this.user.user_metadata?.full_name \vert{}\vert{} this.user.email?.split('@')[0] \vert{}\vert{} 'Igralec', coins: 250, gems: 10, xp: 0, level: 1, }; this.profile = fallbackProfile; await this.supabase.from('profiles').upsert(fallbackProfile); } }  async tryAwardPortalBonus() { const now = Date.now(); if (now - this.lastBonusTime < CONFIG.PORTAL_BONUS_COOLDOWN_MS) return;  try { const { data, error } = await this.supabase.rpc('award_portal_bonus', { p_source_page: window.location.pathname \vert{}\vert{} '/', });  if (!error && data?.awarded) { this.lastBonusTime = now; localStorage.setItem('raxdev_last_portal_bonus', String(now)); if (this.profile && typeof data.new_balance === 'number') { this.profile.coins = data.new_balance; } this.showToast(`+${data.amount || 25} RX!`);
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
            padding
