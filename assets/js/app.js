// ============================================================
// Orbit 预订页脚本：中英切换 + 提交邮箱到 Supabase + 实时预订人数
// 不依赖任何第三方库，纯浏览器 fetch 调 Supabase 的 REST 接口。
// ============================================================
(function () {
  'use strict';

  var cfg = window.SITE_CONFIG || {};
  var I18N = window.SITE_I18N || { zh: {}, en: {} };
  var SUPPORTED = ['zh', 'en'];
  var STORAGE_KEY = 'orbit.lang';
  var EMAIL_RE = /^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------------- 语言 ---------------- */
  var lang = detectLang();

  function detectLang() {
    try {
      var saved = localStorage.getItem(STORAGE_KEY);
      if (SUPPORTED.indexOf(saved) !== -1) return saved;
    } catch (e) { /* 隐私模式下 localStorage 可能不可用 */ }
    var nav = (navigator.language || 'zh').toLowerCase();
    return nav.indexOf('zh') === 0 ? 'zh' : 'en';
  }

  function t(key) {
    var dict = I18N[lang] || {};
    return dict[key] != null ? dict[key] : key;
  }

  function applyLang(next) {
    lang = next;
    document.documentElement.lang = lang === 'zh' ? 'zh-CN' : 'en';
    document.title = t('meta.title');

    var desc = $('meta[name="description"]');
    if (desc) desc.setAttribute('content', t('meta.description'));

    $$('[data-i18n]').forEach(function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    $$('[data-i18n-placeholder]').forEach(function (el) {
      el.setAttribute('placeholder', t(el.getAttribute('data-i18n-placeholder')));
    });

    var toggle = $('#langToggle');
    if (toggle) {
      toggle.textContent = lang === 'zh' ? 'EN' : '中文';
      toggle.setAttribute('aria-label', lang === 'zh' ? 'Switch to English' : '切换到中文');
    }

    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* ignore */ }

    renderMessage();
    renderCount();
  }

  /* ---------------- 状态提示 ---------------- */
  var lastMsg = null; // { key, type, vars }

  function setMessage(key, type, vars) {
    lastMsg = key ? { key: key, type: type || 'info', vars: vars || {} } : null;
    renderMessage();
  }

  function renderMessage() {
    var box = $('#formMsg');
    if (!box) return;
    if (!lastMsg) {
      box.textContent = '';
      box.className = 'form-msg';
      return;
    }
    var text = t(lastMsg.key);
    Object.keys(lastMsg.vars).forEach(function (k) {
      text = text.replace('{' + k + '}', lastMsg.vars[k]);
    });
    box.textContent = text;
    box.className = 'form-msg ' + lastMsg.type;
  }

  /* ---------------- 预订人数 ---------------- */
  var count = null;

  function renderCount() {
    var badge = $('#countBadge');
    var text = $('#countText');
    if (!badge || !text) return;
    if (count === null) {
      badge.hidden = true;
      return;
    }
    badge.hidden = false;
    if (count === 0) {
      text.textContent = t('count.zero');
    } else {
      var locale = lang === 'zh' ? 'zh-CN' : 'en-US';
      text.textContent = t('count.some').replace('{n}', Number(count).toLocaleString(locale));
    }
  }

  /* ---------------- Supabase 接口 ---------------- */
  function isConfigured() {
    return Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey);
  }

  function api(path) {
    return String(cfg.supabaseUrl).replace(/\/+$/, '') + path;
  }

  function headers() {
    return {
      apikey: cfg.supabaseAnonKey,
      Authorization: 'Bearer ' + cfg.supabaseAnonKey,
      'Content-Type': 'application/json'
    };
  }

  // 写入一行预订（邮箱 + 型号）。返回 'ok' | 'duplicate'；其他情况抛错。
  function submitEmail(email, model) {
    return fetch(api('/rest/v1/waitlist'), {
      method: 'POST',
      headers: Object.assign(headers(), { Prefer: 'return=minimal' }),
      body: JSON.stringify({ email: email, locale: lang, source: 'landing', model: model })
    }).then(function (res) {
      if (res.status === 409) return 'duplicate'; // 邮箱唯一约束冲突
      if (!res.ok) throw new Error('HTTP ' + res.status);
      return 'ok';
    });
  }

  // 读取预订总人数（只返回数字，不含任何邮箱）。失败时返回 null，静默隐藏。
  function fetchCount() {
    return fetch(api('/rest/v1/rpc/waitlist_count'), {
      method: 'POST',
      headers: headers(),
      body: '{}'
    }).then(function (res) {
      if (!res.ok) return null;
      return res.json();
    }).then(function (data) {
      return typeof data === 'number' ? data : null;
    }).catch(function () {
      return null;
    });
  }

  function refreshCount() {
    if (!isConfigured()) return;
    fetchCount().then(function (n) {
      if (n !== null) {
        count = n;
        renderCount();
      }
    });
  }

  /* ---------------- 表单提交 ---------------- */
  function onSubmit(e) {
    e.preventDefault();

    var form = e.currentTarget;
    var input = $('#email');
    var modelSel = $('#model');
    var btn = $('#submitBtn');
    var hp = $('#company');
    var label = $('.btn-label', btn);

    // 蜜罐：隐藏字段被填了说明是机器人，假装成功但不发请求
    if (hp && hp.value.trim() !== '') {
      setMessage('form.success', 'ok');
      return;
    }

    var model = modelSel ? modelSel.value : '';
    if (!model) {
      setMessage('form.modelRequired', 'err');
      if (modelSel) modelSel.focus();
      return;
    }

    var email = (input.value || '').trim().toLowerCase();
    if (email.length > 254 || !EMAIL_RE.test(email)) {
      setMessage('form.invalid', 'err');
      input.focus();
      return;
    }

    if (!isConfigured()) {
      setMessage('form.unconfigured', 'err');
      return;
    }

    btn.disabled = true;
    if (label) label.textContent = t('form.buttonLoading');
    setMessage(null);

    submitEmail(email, model).then(function (result) {
      if (result === 'ok') {
        setMessage('form.success', 'ok');
        form.reset();
        refreshCount();
      } else {
        setMessage('form.duplicate', 'info');
      }
    }).catch(function () {
      setMessage(navigator.onLine === false ? 'form.network' : 'form.error', 'err');
    }).then(function () {
      btn.disabled = false;
      if (label) label.textContent = t('form.button');
    });
  }

  /* ---------------- 初始化 ---------------- */
  function init() {
    var year = $('#year');
    if (year) year.textContent = String(new Date().getFullYear());

    if (cfg.githubUrl) {
      $$('#githubLink, #githubLink2').forEach(function (a) { a.href = cfg.githubUrl; });
    }

    applyLang(lang);

    var toggle = $('#langToggle');
    if (toggle) {
      toggle.addEventListener('click', function () {
        applyLang(lang === 'zh' ? 'en' : 'zh');
      });
    }

    var form = $('#waitlistForm');
    if (form) form.addEventListener('submit', onSubmit);

    if (isConfigured()) {
      refreshCount();
    } else if (window.console && console.info) {
      console.info('[Orbit] 尚未配置 Supabase：请在 assets/js/config.js 填入 supabaseUrl 和 supabaseAnonKey，步骤见 README.md');
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
