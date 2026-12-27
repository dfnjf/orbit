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

    renderModelOptions();
    renderMessage();
    renderCount();
    renderPrice();
  }

  /* ---------------- 价格：CR450AF 1299，-J +500，(S) +200，预订七五折 ---------------- */
  var BASE_PRICE = 1299;
  var J_SURCHARGE = 500;
  var S_SURCHARGE = 200;
  var PREORDER_RATE = 0.75;
  var USD_RATE = 6.7;      // 1 美元 ≈ 6.7 元人民币（2026-12-27 中间价，可按需调整）
  var USD_EXTRA = 10;      // 切到英文时，美元价格额外加 10 美元

  function modelOriginalPrice(model) {
    return BASE_PRICE
      + (model.indexOf('-J') !== -1 ? J_SURCHARGE : 0)
      + (model.indexOf('(S)') !== -1 ? S_SURCHARGE : 0);
  }

  function formatPrice(amount) {
    if (lang === 'en') {
      var usd = Math.round((amount / USD_RATE + USD_EXTRA) * 100) / 100;
      return '$' + usd.toFixed(2);
    }
    return '¥' + Number(amount.toFixed(2)).toString();
  }

  // 在型号选项后标出预订价（跳过占位项，随当前语言切换币种）
  function renderModelOptions() {
    $$('#model option[value]').forEach(function (opt) {
      if (!opt.value) return;
      opt.textContent = opt.value + ' · ' + formatPrice(modelOriginalPrice(opt.value) * PREORDER_RATE);
    });
  }

  function renderPrice() {
    var sel = $('#model');
    var line = $('#priceLine');
    var orig = $('#priceOriginal');
    var pre = $('#pricePreorder');
    if (!sel || !line || !orig || !pre) return;
    var model = sel.value;
    if (!model) {
      line.hidden = true;
      return;
    }
    var original = modelOriginalPrice(model);
    var preorder = original * PREORDER_RATE;
    orig.textContent = t('form.priceOriginal').replace('{price}', formatPrice(original));
    pre.textContent = t('form.pricePreorder').replace('{price}', formatPrice(preorder));
    line.hidden = false;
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
        renderPrice();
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

    var modelSel = $('#model');
    if (modelSel) modelSel.addEventListener('change', renderPrice);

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
