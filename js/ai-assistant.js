/**
 * Shared Client-Side Scientific AI Assistant (Tier 2 + Tier 3 BYOK)
 * - Tier 2 (Zero API Key): Generates & copies a publication-grade structured prompt for ChatGPT / Gemini / Claude.
 * - Tier 3 (Optional BYOK): Direct browser-to-API call using the user's own Gemini or OpenAI key stored ONLY in localStorage.
 */
(function (global) {
  const STORAGE_KEY_PROVIDER = 'polyinsight_ai_provider';
  const STORAGE_KEY_APIKEY = 'polyinsight_ai_apikey';

  const AI_I18N = {
    en: {
      hdr: '🤖 Deep AI Discussion & Q&A (Tier 2: Free Prompt • Tier 3: Optional Live AI)',
      copyPrompt: '📋 Copy AI Prompt (No API Needed)',
      copied: '✓ Prompt Copied! Paste into ChatGPT / Gemini / Claude',
      toggleKey: '🔑 Live AI Settings (Optional)',
      providerLbl: 'AI Provider',
      keyLbl: 'Your Personal API Key (Optional)',
      keyPh: 'Paste Gemini (AIza...) or OpenAI (sk-...) key',
      saveKey: 'Save Locally',
      clearKey: 'Clear Key',
      savedMsg: '✓ Saved in your browser only.',
      privacyNote:
        '🔒 <strong>100% Private:</strong> Your API key is stored <em>only</em> in your own browser (<code>localStorage</code>) and sent directly to Google/OpenAI — no backend server, nobody else can see it. ' +
        '⚡ <strong>Get a free Gemini key in ~30 sec:</strong> <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:#7dd3fc;">aistudio.google.com/apikey</a> (or OpenAI: <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" style="color:#7dd3fc;">platform.openai.com</a>).',
      askPh: 'Optional custom question (e.g., "Why did Tg shift?" or "How to answer a reviewer?")',
      runAi: '✨ Generate Live AI Scientific Discussion',
      running: '⏳ Analyzing your experimental metrics...',
      noKeyErr: 'No API key saved yet. Either click "Copy AI Prompt" above (free, no key needed) OR open "Live AI Settings" to paste your own Gemini/OpenAI key.'
    },
    tr: {
      hdr: '🤖 Derin AI Tartışma & Soru-Cevap (Katman 2: Ücretsiz Prompt • Katman 3: Opsiyonel Canlı AI)',
      copyPrompt: '📋 AI Promptu Kopyala (API Gerekmez)',
      copied: '✓ Kopyalandı! ChatGPT / Gemini / Claude\'a yapıştırın',
      toggleKey: '🔑 Canlı AI Ayarları (Opsiyonel)',
      providerLbl: 'Yapay Zeka Sağlayıcısı',
      keyLbl: 'Kişisel API Anahtarınız (Opsiyonel)',
      keyPh: 'Gemini (AIza...) veya OpenAI (sk-...) anahtarınızı yapıştırın',
      saveKey: 'Tarayıcıya Kaydet',
      clearKey: 'Anahtarı Sil',
      savedMsg: '✓ Sadece kendi tarayıcınıza kaydedildi.',
      privacyNote:
        '🔒 <strong>%100 Gizli:</strong> API anahtarınız <em>sadece</em> kendi tarayıcınızda (<code>localStorage</code>) saklanır ve doğrudan Google/OpenAI\'a gider — hiçbir sunucuya gönderilmez, sizden başka kimse göremez. ' +
        '⚡ <strong>30 saniyede ücretsiz Gemini anahtarı alın:</strong> <a href="https://aistudio.google.com/apikey" target="_blank" rel="noopener" style="color:#7dd3fc;">aistudio.google.com/apikey</a> (veya OpenAI: <a href="https://platform.openai.com/api-keys" target="_blank" rel="noopener" style="color:#7dd3fc;">platform.openai.com</a>).',
      askPh: 'İsteğe bağlı özel soru (ör. "Tg neden kaydı?" veya "Hakem sorusuna nasıl cevap veririm?")',
      runAi: '✨ Canlı AI Bilimsel Yorumu Üret',
      running: '⏳ Deneysel verileriniz bilimsel olarak analiz ediliyor...',
      noKeyErr: 'Henüz API anahtarı girilmedi. API\'siz ücretsiz kullanım için yukarıdan "AI Promptu Kopyala"ya tıklayın veya "Canlı AI Ayarları"ndan kendi Gemini/OpenAI anahtarınızı girin.'
    }
  };

  function mountAIAssistant(containerId, getLang, buildPromptFn) {
    const host = document.getElementById(containerId);
    if (!host) return { sync: () => {} };

    host.innerHTML = `
      <div style="margin-top:12px;background:#091021;border:1px solid #2b3f6e;border-radius:12px;padding:12px 14px;">
        <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:8px;">
          <strong id="aiBoxHdr" style="font-size:0.8rem;color:#c7d2fe;"></strong>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button id="aiCopyPromptBtn" class="primary" style="font-size:0.75rem;padding:6px 10px;"></button>
            <button id="aiToggleKeyBtn" style="font-size:0.75rem;padding:6px 10px;"></button>
          </div>
        </div>

        <div id="aiKeyDrawer" style="display:none;background:#060b16;border:1px dashed #3b528a;border-radius:10px;padding:10px 12px;margin-bottom:9px;">
          <div style="display:grid;grid-template-columns:160px 1fr auto auto;gap:7px;align-items:end;margin-bottom:7px;">
            <div>
              <label id="aiProvLbl" style="display:block;font-size:0.7rem;color:#94a3b8;margin-bottom:3px;"></label>
              <select id="aiProvSel" style="width:100%;background:#111c36;color:#fff;border:1px solid #324578;border-radius:7px;padding:6px;font-size:0.76rem;">
                <option value="gemini">Google Gemini (Free Tier)</option>
                <option value="openai">OpenAI (GPT-4o-mini)</option>
              </select>
            </div>
            <div>
              <label id="aiKeyLbl" style="display:block;font-size:0.7rem;color:#94a3b8;margin-bottom:3px;"></label>
              <input id="aiKeyInp" type="password" style="width:100%;background:#111c36;color:#fff;border:1px solid #324578;border-radius:7px;padding:6px 8px;font-size:0.76rem;" />
            </div>
            <button id="aiSaveKeyBtn" class="primary" style="padding:6px 10px;font-size:0.74rem;"></button>
            <button id="aiClearKeyBtn" style="padding:6px 10px;font-size:0.74rem;"></button>
          </div>
          <div id="aiPrivacyNote" style="font-size:0.72rem;line-height:1.45;color:#cbd5e1;"></div>
          <div id="aiSaveStatus" style="font-size:0.72rem;color:#34d399;margin-top:4px;"></div>
        </div>

        <div style="display:flex;gap:7px;flex-wrap:wrap;align-items:center;">
          <input id="aiQuestionInp" type="text" style="flex:1;min-width:220px;background:#0c1428;color:#fff;border:1px solid #2b3f6e;border-radius:8px;padding:7px 10px;font-size:0.78rem;" />
          <button id="aiRunBtn" style="background:linear-gradient(135deg,#6366f1,#0ea5e9);border-color:#818cf8;color:#fff;padding:7px 13px;font-size:0.78rem;"></button>
        </div>

        <div id="aiOutputBox" style="display:none;margin-top:10px;background:#060a15;border:1px solid #2c4070;border-radius:10px;padding:11px 13px;font-size:0.8rem;line-height:1.6;color:#e2e8f0;white-space:pre-wrap;"></div>
      </div>
    `;

    const provSel = host.querySelector('#aiProvSel');
    const keyInp = host.querySelector('#aiKeyInp');
    const drawer = host.querySelector('#aiKeyDrawer');
    const statusEl = host.querySelector('#aiSaveStatus');
    const outBox = host.querySelector('#aiOutputBox');
    const qInp = host.querySelector('#aiQuestionInp');

    provSel.value = localStorage.getItem(STORAGE_KEY_PROVIDER) || 'gemini';
    keyInp.value = localStorage.getItem(STORAGE_KEY_APIKEY) || '';

    function sync() {
      const t = AI_I18N[getLang()] || AI_I18N.en;
      host.querySelector('#aiBoxHdr').textContent = t.hdr;
      host.querySelector('#aiCopyPromptBtn').textContent = t.copyPrompt;
      host.querySelector('#aiToggleKeyBtn').textContent = t.toggleKey;
      host.querySelector('#aiProvLbl').textContent = t.providerLbl;
      host.querySelector('#aiKeyLbl').textContent = t.keyLbl;
      keyInp.placeholder = t.keyPh;
      host.querySelector('#aiSaveKeyBtn').textContent = t.saveKey;
      host.querySelector('#aiClearKeyBtn').textContent = t.clearKey;
      host.querySelector('#aiPrivacyNote').innerHTML = t.privacyNote;
      qInp.placeholder = t.askPh;
      host.querySelector('#aiRunBtn').textContent = t.runAi;
    }

    host.querySelector('#aiToggleKeyBtn').addEventListener('click', () => {
      drawer.style.display = drawer.style.display === 'none' ? 'block' : 'none';
    });

    host.querySelector('#aiSaveKeyBtn').addEventListener('click', () => {
      localStorage.setItem(STORAGE_KEY_PROVIDER, provSel.value);
      localStorage.setItem(STORAGE_KEY_APIKEY, keyInp.value.trim());
      statusEl.textContent = (AI_I18N[getLang()] || AI_I18N.en).savedMsg;
      setTimeout(() => { statusEl.textContent = ''; }, 2500);
    });

    host.querySelector('#aiClearKeyBtn').addEventListener('click', () => {
      localStorage.removeItem(STORAGE_KEY_APIKEY);
      keyInp.value = '';
      statusEl.textContent = 'Cleared.';
      setTimeout(() => { statusEl.textContent = ''; }, 1800);
    });

    host.querySelector('#aiCopyPromptBtn').addEventListener('click', e => {
      const prompt = buildPromptFn(qInp.value.trim());
      navigator.clipboard?.writeText(prompt);
      const t = AI_I18N[getLang()] || AI_I18N.en;
      e.target.textContent = t.copied;
      setTimeout(() => { e.target.textContent = t.copyPrompt; }, 2200);
    });

    host.querySelector('#aiRunBtn').addEventListener('click', async () => {
      const t = AI_I18N[getLang()] || AI_I18N.en;
      const apiKey = (keyInp.value || localStorage.getItem(STORAGE_KEY_APIKEY) || '').trim();
      const provider = provSel.value;
      if (!apiKey) {
        drawer.style.display = 'block';
        outBox.style.display = 'block';
        outBox.textContent = t.noKeyErr;
        return;
      }

      outBox.style.display = 'block';
      outBox.textContent = t.running;
      const fullPrompt = buildPromptFn(qInp.value.trim());

      try {
        let answer = '';
        if (provider === 'gemini') {
          const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
          const res = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ contents: [{ parts: [{ text: fullPrompt }] }] })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
          answer = data.candidates?.[0]?.content?.parts?.[0]?.text || 'No response returned.';
        } else {
          const res = await fetch('https://api.openai.com/v1/chat/completions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
            body: JSON.stringify({
              model: 'gpt-4o-mini',
              messages: [
                { role: 'system', content: 'You are a senior polymer & materials science professor helping interpret experimental characterization data concisely and rigorously.' },
                { role: 'user', content: fullPrompt }
              ]
            })
          });
          const data = await res.json();
          if (!res.ok) throw new Error(data.error?.message || `HTTP ${res.status}`);
          answer = data.choices?.[0]?.message?.content || 'No response returned.';
        }
        outBox.textContent = answer;
      } catch (err) {
        outBox.textContent = `⚠️ API Error: ${err.message}\n\n(Tip: Check your API key or use "Copy AI Prompt" above for free without any API key.)`;
      }
    });

    sync();
    return { sync };
  }

  global.mountScientificAI = mountAIAssistant;
})(window);
