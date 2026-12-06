(() => {
  'use strict';

  const TRACKING_CONFIG = {
    pixelId: '1141751535392540',
    checkoutUrl: 'https://pay.cakto.com.br/hwmr96g_1391662',
    currency: 'BRL',
    value: 47.00,
    contentName: 'Mapa da Aprovacao CFC 3/2026',
    passthroughParams: [
      'utm_source',
      'utm_medium',
      'utm_campaign',
      'utm_content',
      'utm_term',
      'fbclid',
      'sck',
      'src'
    ]
  };

  window.CFC_TRACKING_CONFIG = TRACKING_CONFIG;

  function buildCheckoutUrl(baseUrl) {
    try {
      const target = new URL(baseUrl);
      const currentParams = new URLSearchParams(window.location.search);
      TRACKING_CONFIG.passthroughParams.forEach((param) => {
        const val = currentParams.get(param);
        if (val && !target.searchParams.has(param)) {
          target.searchParams.set(param, val);
        }
      });
      return target.toString();
    } catch {
      return baseUrl;
    }
  }

  function safeFbq(method, eventName, params) {
    if (typeof window.fbq === 'function') {
      window.fbq(method, eventName, params);
    }
  }

  function safeClarity(...args) {
    if (typeof window.clarity === 'function') {
      window.clarity(...args);
    }
  }

  function initCheckoutLinks() {
    const finalUrl = buildCheckoutUrl(TRACKING_CONFIG.checkoutUrl);
    const ctas = document.querySelectorAll('[data-checkout-cta]');

    ctas.forEach((cta) => {
      cta.setAttribute('href', finalUrl);

      cta.addEventListener('click', (event) => {
        const location = cta.getAttribute('data-checkout-cta') || 'unknown';
        safeClarity('event', `cta_${location}`);
        safeFbq('track', 'InitiateCheckout', {
          content_name: TRACKING_CONFIG.contentName,
          content_type: 'product',
          currency: TRACKING_CONFIG.currency,
          value: TRACKING_CONFIG.value,
          cta_location: location
        });

        // Pequeno atraso garante envio do beacon em navegadores in-app mobile (Instagram/Facebook)
        if (!event.metaKey && !event.ctrlKey && !event.shiftKey && cta.target !== '_blank') {
          event.preventDefault();
          const destination = cta.getAttribute('href') || finalUrl;
          window.setTimeout(() => {
            window.location.assign(destination);
          }, 120);
        }
      });
    });
  }

  function initViewContentObserver() {
    const targets = document.querySelectorAll('[data-track-viewcontent]');
    if (!targets.length || typeof IntersectionObserver !== 'function') return;

    let tracked = false;
    const observer = new IntersectionObserver(
      (entries) => {
        if (tracked) return;
        const visible = entries.some((entry) => entry.isIntersecting);
        if (visible) {
          tracked = true;
          safeFbq('track', 'ViewContent', {
            content_name: TRACKING_CONFIG.contentName,
            content_category: 'Infoproduto CFC',
            currency: TRACKING_CONFIG.currency,
            value: TRACKING_CONFIG.value
          });
          observer.disconnect();
        }
      },
      { threshold: 0.25 }
    );

    targets.forEach((el) => observer.observe(el));
  }

  function initVslTracking() {
    document.addEventListener('cfc:vsl-unmute', () => {
      safeClarity('event', 'vsl_play');
      safeFbq('trackCustom', 'VSLUnmute', {
        content_name: TRACKING_CONFIG.contentName
      });
    });

    document.addEventListener('cfc:vsl-progress', (event) => {
      const percent = event.detail && event.detail.percent;
      if (!percent) return;
      safeFbq('trackCustom', 'VSLProgress', {
        content_name: TRACKING_CONFIG.contentName,
        percent
      });
    });
  }

  // Rolagem real (25/50/75/90%) e seção alcançada, para comparar com a versão anterior
  function initScrollDepth() {
    const marks = [25, 50, 75, 90];
    const fired = new Set();
    let scheduled = false;
    const check = () => {
      scheduled = false;
      const doc = document.documentElement;
      const max = doc.scrollHeight - window.innerHeight;
      if (max <= 0) return;
      const pct = (window.scrollY / max) * 100;
      marks.forEach((m) => {
        if (pct >= m && !fired.has(m)) {
          fired.add(m);
          safeClarity('event', `scroll_${m}`);
        }
      });
      if (fired.size === marks.length) window.removeEventListener('scroll', onScroll);
    };
    const onScroll = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(check);
    };
    window.addEventListener('scroll', onScroll, { passive: true });

    if (typeof IntersectionObserver !== 'function') return;
    const seen = new Set();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        const id = entry.target.id;
        if (entry.isIntersecting && id && !seen.has(id)) {
          seen.add(id);
          safeClarity('event', `viu_${id}`);
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0, rootMargin: '-45% 0px -45% 0px' });
    document.querySelectorAll('main section[id]').forEach((el) => io.observe(el));
  }

  document.addEventListener('DOMContentLoaded', () => {
    initScrollDepth();
    initCheckoutLinks();
    initViewContentObserver();
    initVslTracking();
  });
})();
