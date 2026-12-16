(function () {
  'use strict';

  var EV_WA = '554735146031';
  var EV_PHONE_DISPLAY = '(47) 3514-6031';
  var EV_MAPS =
    'https://www.google.com/maps/dir/?api=1&destination=Av.+Brasil,+3524+-+Barra+Sul,+Balne%C3%A1rio+Cambori%C3%BA+-+SC';

  window.dataLayer = window.dataLayer || [];

  function $(id) {
    return document.getElementById(id);
  }

  function params() {
    var p = {};
    var q = window.location.search.replace(/^\?/, '').split('&');
    var i;
    for (i = 0; i < q.length; i++) {
      if (!q[i]) continue;
      var pair = q[i].split('=');
      p[decodeURIComponent(pair[0])] = decodeURIComponent(pair[1] || '');
    }
    return p;
  }

  function persistAttribution() {
    var p = params();
    var keys = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'gclid',
      'fbclid',
      'gbraid',
      'wbraid'
    ];
    var i;
    var key;
    for (i = 0; i < keys.length; i++) {
      key = keys[i];
      if (p[key]) {
        try {
          localStorage.setItem('ev_' + key, p[key]);
        } catch (e) {}
      }
    }
  }

  function getAttribution() {
    var out = params();
    var keys = [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'gclid',
      'fbclid',
      'gbraid',
      'wbraid'
    ];
    var i;
    var key;
    var val;
    for (i = 0; i < keys.length; i++) {
      key = keys[i];
      if (!out[key]) {
        try {
          val = localStorage.getItem('ev_' + key);
          if (val) out[key] = val;
        } catch (e) {}
      }
    }
    return out;
  }

  function pushEvent(name, extra) {
    var payload = { event: name };
    var k;
    if (extra) {
      for (k in extra) {
        if (Object.prototype.hasOwnProperty.call(extra, k)) {
          payload[k] = extra[k];
        }
      }
    }
    window.dataLayer.push(payload);
  }

  function digits(v) {
    return String(v || '').replace(/\D/g, '');
  }

  function waMessage(lang, lead, intent) {
    var isEs = lang === 'es';
    var name = lead && lead.nome ? lead.nome : '';
    if (intent === 'delivery') {
      return isEs
        ? 'Hola, soy ' +
            (name || '') +
            '. Quiero pedir delivery del Empório Vitório por WhatsApp.'
        : 'Olá, sou ' +
            (name || '') +
            '. Quero pedir delivery no Empório Vitório pelo WhatsApp.';
    }
    if (intent === 'wine') {
      return isEs
        ? 'Hola, soy ' +
            (name || '') +
            '. Quiero recomendaciones de vinos en el Empório Vitório.'
        : 'Olá, sou ' +
            (name || '') +
            '. Quero recomendações de vinhos no Empório Vitório.';
    }
    return isEs
      ? 'Hola, soy ' +
          (name || '') +
          '. Vine por la página del Empório Vitório y quiero hablar con el equipo.'
      : 'Olá, sou ' +
          (name || '') +
          '. Vim pela página do Empório Vitório e quero falar com a equipe.';
  }

  function waUrl(lang, lead, intent) {
    return (
      'https://wa.me/' +
      EV_WA +
      '?text=' +
      encodeURIComponent(waMessage(lang, lead, intent))
    );
  }

  var currentLang = 'pt';
  var currentIntent = 'geral';
  var lastLead = null;

  function getLang() {
    return currentLang;
  }

  function setLang(lang) {
    currentLang = lang === 'es' ? 'es' : 'pt';
    document.documentElement.lang = currentLang === 'es' ? 'es' : 'pt-BR';
    var nodes = document.querySelectorAll('[data-i18n]');
    var i;
    var node;
    var key;
    var dict = window.EV_I18N || {};
    for (i = 0; i < nodes.length; i++) {
      node = nodes[i];
      key = node.getAttribute('data-i18n');
      if (dict[currentLang] && dict[currentLang][key]) {
        node.textContent = dict[currentLang][key];
      }
    }
    var toggles = document.querySelectorAll('[data-lang-btn]');
    for (i = 0; i < toggles.length; i++) {
      toggles[i].classList.toggle('is-active', toggles[i].getAttribute('data-lang-btn') === currentLang);
    }
    try {
      localStorage.setItem('ev_lang', currentLang);
    } catch (e) {}
  }

  function openModal(intent) {
    currentIntent = intent || 'geral';
    var overlay = $('ev-overlay');
    var form = $('ev-form');
    var success = $('ev-success');
    if (!overlay) return;
    if (form) form.style.display = 'block';
    if (success) success.style.display = 'none';
    if ($('ev-nome')) $('ev-nome').value = '';
    if ($('ev-telefone')) $('ev-telefone').value = '';
    overlay.classList.add('ev-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeModal() {
    var overlay = $('ev-overlay');
    if (!overlay) return;
    overlay.classList.remove('ev-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function goWhatsApp(lead, intent) {
    pushEvent('whatsapp', {
      event_category: 'engagement',
      event_label: intent || 'geral',
      page_language: getLang()
    });
    window.open(waUrl(getLang(), lead, intent), '_blank', 'noopener');
  }

  function goCall() {
    pushEvent('ev_call_click', {
      event_category: 'engagement',
      phone: EV_PHONE_DISPLAY
    });
    window.location.href = 'tel:+554735146031';
  }

  function goRoute() {
    pushEvent('ev_route_click', {
      event_category: 'engagement',
      destination: 'Av. Brasil 3524 BC'
    });
    window.open(EV_MAPS, '_blank', 'noopener');
  }

  function bindClicks() {
    var waNodes = document.querySelectorAll('[data-ev-wa]');
    var i;
    for (i = 0; i < waNodes.length; i++) {
      waNodes[i].addEventListener('click', function (e) {
        e.preventDefault();
        openModal(this.getAttribute('data-ev-wa') || 'geral');
      });
    }
    var callNodes = document.querySelectorAll('[data-ev-call]');
    for (i = 0; i < callNodes.length; i++) {
      callNodes[i].addEventListener('click', function (e) {
        e.preventDefault();
        goCall();
      });
    }
    var routeNodes = document.querySelectorAll('[data-ev-route]');
    for (i = 0; i < routeNodes.length; i++) {
      routeNodes[i].addEventListener('click', function (e) {
        e.preventDefault();
        goRoute();
      });
    }
    var langNodes = document.querySelectorAll('[data-lang-btn]');
    for (i = 0; i < langNodes.length; i++) {
      langNodes[i].addEventListener('click', function (e) {
        e.preventDefault();
        setLang(this.getAttribute('data-lang-btn'));
      });
    }
    if ($('ev-overlay')) {
      $('ev-overlay').addEventListener('click', function (e) {
        if (e.target === $('ev-overlay')) closeModal();
      });
    }
    if ($('ev-close')) {
      $('ev-close').addEventListener('click', function (e) {
        e.preventDefault();
        closeModal();
      });
    }
    if ($('ev-form')) {
      $('ev-form').addEventListener('submit', onSubmit);
    }
    if ($('ev-skip')) {
      $('ev-skip').addEventListener('click', function (e) {
        e.preventDefault();
        goWhatsApp(null, currentIntent);
        closeModal();
      });
    }
  }

  function onSubmit(e) {
    e.preventDefault();
    var nome = $('ev-nome');
    var tel = $('ev-telefone');
    var ok = true;
    if (nome) nome.classList.remove('ev-error');
    if (tel) tel.classList.remove('ev-error');
    if (!nome || !nome.value.trim()) {
      if (nome) nome.classList.add('ev-error');
      ok = false;
    }
    if (!tel || digits(tel.value).length < 10) {
      if (tel) tel.classList.add('ev-error');
      ok = false;
    }
    if (!ok) return;

    var p = getAttribution();
    var lead = {
      lead_id: 'ev_' + Date.now(),
      created_at: new Date().toISOString(),
      nome: nome.value.trim(),
      telefone: tel.value.trim(),
      telefone_digits: digits(tel.value),
      intent: currentIntent,
      page_language: getLang(),
      page_url: location.href,
      page_path: location.pathname,
      user_agent: navigator.userAgent,
      origem: 'lp_emporio_vitorio',
      utm_source: p.utm_source || '',
      utm_medium: p.utm_medium || '',
      utm_campaign: p.utm_campaign || '',
      utm_content: p.utm_content || '',
      utm_term: p.utm_term || '',
      gclid: p.gclid || '',
      fbclid: p.fbclid || ''
    };
    lastLead = lead;

    pushEvent('generate_lead', {
      event_category: 'lead',
      event_label: currentIntent,
      page_language: getLang()
    });

    goWhatsApp(lead, currentIntent);
    closeModal();
  }

  function initSticky() {
    var bar = $('ev-sticky');
    if (!bar) return;
    window.addEventListener(
      'scroll',
      function () {
        bar.classList.toggle('is-visible', window.scrollY > 420);
      },
      { passive: true }
    );
  }

  function initReveal() {
    if (!('IntersectionObserver' in window)) return;
    var obs = new IntersectionObserver(
      function (entries) {
        var i;
        for (i = 0; i < entries.length; i++) {
          if (entries[i].isIntersecting) {
            entries[i].target.classList.add('is-in');
            obs.unobserve(entries[i].target);
          }
        }
      },
      { threshold: 0.12 }
    );
    var nodes = document.querySelectorAll('.ev-reveal');
    var j;
    for (j = 0; j < nodes.length; j++) {
      obs.observe(nodes[j]);
    }
  }

  function initFaq() {
    var items = document.querySelectorAll('.ev-faq-item');
    var i;
    for (i = 0; i < items.length; i++) {
      items[i].querySelector('.ev-faq-q').addEventListener('click', function () {
        var item = this.parentNode;
        var open = item.classList.contains('is-open');
        var all = document.querySelectorAll('.ev-faq-item');
        var j;
        for (j = 0; j < all.length; j++) {
          all[j].classList.remove('is-open');
        }
        if (!open) item.classList.add('is-open');
      });
    }
  }

  function init() {
    persistAttribution();
    try {
      var saved = localStorage.getItem('ev_lang');
      if (saved === 'es' || saved === 'pt') currentLang = saved;
    } catch (e) {}
    setLang(currentLang);
    bindClicks();
    initSticky();
    initReveal();
    initFaq();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  window.evOpenModal = openModal;
  window.evCloseModal = closeModal;
  window.evSetLang = setLang;
  window.evTrackingHealth = function () {
    return {
      loaded: true,
      version: 'ev-tracking-v1.0.0',
      whatsapp: EV_WA,
      gtm: 'GTM-PLB74RLX',
      events: ['whatsapp', 'ev_call_click', 'ev_route_click', 'generate_lead']
    };
  };
})();
