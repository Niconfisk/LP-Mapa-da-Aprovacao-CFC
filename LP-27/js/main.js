(() => {
  'use strict';

  document.documentElement.classList.add('js-ready');

  const OFFER_CONFIG = {
    priceNumber: 27.00,
    priceFormatted: 'R$ 27,00',
    priceShort: 'R$ 27',
    installments: '6x de R$ 5,22',
    guaranteeDays: 7
  };

  window.CFC_OFFER_CONFIG = OFFER_CONFIG;

  const PREVIEW_PAGES = [
    {
      src: 'assets/img/preview-edital-regras.webp?v=c4206d24',
      alt: 'Página 3 do Mapa da Aprovação CFC: regras oficiais do Edital 3/2026',
      title: 'Página 3 · Regras Oficiais do Edital 3/2026',
      text: 'Resumo conferido do edital publicado em 05/10/2026: 50 questões (A–D), aprovação com 25 pontos, calculadoras permitidas (HP 12C, Casio FX-82MS) e horários oficiais.'
    },
    {
      src: 'assets/img/preview-plano-14dias.webp?v=233abd8d',
      alt: 'Página 4 do Mapa da Aprovação CFC: plano estratégico e cronograma de 14 dias',
      title: 'Página 4 · Prioridades e Cronograma de 14 Dias',
      text: 'Classificação das 13 matérias em Prioridade Alta, Média e Manutenção com roteiro diário de reta final, revisão espaçada e adaptação para 4 semanas.'
    },
    {
      src: 'assets/img/preview-conteudo-resolvido.webp?v=68287343',
      alt: 'Página 6 do Mapa da Aprovação CFC: Contabilidade Geral com tabelas e exemplos resolvidos',
      title: 'Página 6 · Tabelas Comparativas e Exemplos Resolvidos',
      text: 'Teoria objetiva direta ao ponto com quadros de regras, fórmulas em destaque e cálculos conferidos passo a passo para evitar pegadinhas clássicas.'
    },
    {
      src: 'assets/img/preview-simulado-gabarito.webp?v=71fd1cc5',
      alt: 'Página 47 do Mapa da Aprovação CFC: gabarito comentado e Rota de Retorno Imediato',
      title: 'Página 47 · Gabarito Comentado e Rota de Retorno',
      text: 'Correção comentada das 15 questões do simulado integrado com a Rota de Retorno Imediato: errou uma questão, volta direto para a página exata do conceito.'
    },
    {
      src: 'assets/img/preview-bonus1-formulas.webp?v=850f95f7',
      alt: 'Página 1 do Bônus 1: Painel mestre de fórmulas essenciais para revisão de véspera',
      title: 'Bônus 1 · Kit de Véspera Imprimível (Painel de Fórmulas)',
      text: 'Folha de revisão ativa para as últimas 48 horas antes da prova, reunindo fórmulas essenciais, glossário de siglas, 12 armadilhas recorrentes e checklist das 24h.'
    },
    {
      src: 'assets/img/preview-bonus2-tracker.webp?v=c4ffa3a3',
      alt: 'Página 1 do Bônus 2: Tracker da Reta Final (8 Dias) e Meta dos 25 Pontos',
      title: 'Bônus 2 · Tracker da Reta Final (8 Dias) + Meta dos 25 Pontos',
      text: 'Cronograma imprimível com caixas de marcação por bloco de estudo e tabela estratégica para planejar seus 25+ acertos por disciplina.'
    }
  ];

  function syncOfferConfig() {
    document.querySelectorAll('[data-offer-price]').forEach((el) => {
      el.textContent = OFFER_CONFIG.priceFormatted;
    });
    document.querySelectorAll('[data-offer-price-short]').forEach((el) => {
      el.textContent = OFFER_CONFIG.priceShort;
    });
    document.querySelectorAll('[data-offer-installments]').forEach((el) => {
      el.textContent = OFFER_CONFIG.installments;
    });
    document.querySelectorAll('[data-offer-guarantee]').forEach((el) => {
      el.textContent = `Garantia incondicional de ${OFFER_CONFIG.guaranteeDays} dias`;
    });
  }

  function initShowcaseAndLightbox() {
    const imgEl = document.getElementById('showcase-img');
    const titleEl = document.getElementById('showcase-caption-title');
    const textEl = document.getElementById('showcase-caption-text');
    const counterEl = document.getElementById('preview-counter');
    const tabs = Array.from(document.querySelectorAll('[data-preview-index]'));
    const prevBtn = document.getElementById('prev-preview-btn');
    const nextBtn = document.getElementById('next-preview-btn');
    const swipeZone = document.getElementById('showcase-swipe-zone');

    const dialog = document.getElementById('page-lightbox');
    const openLightboxBtn = document.getElementById('open-lightbox-btn');
    const closeLightboxBtn = document.getElementById('lightbox-close-btn');
    const lbImg = document.getElementById('lightbox-img');
    const lbTitle = document.getElementById('lightbox-title');
    const lbCounter = document.getElementById('lightbox-counter');
    const lbPrev = document.getElementById('lightbox-prev-btn');
    const lbNext = document.getElementById('lightbox-next-btn');

    if (!imgEl || !tabs.length) return;

    // A primeira página da galeria só baixa quando o visitante chega perto dela
    const loadFirstPage = () => {
      if (!imgEl.dataset.src) return;
      imgEl.src = imgEl.dataset.src;
      delete imgEl.dataset.src;
    };
    if (typeof IntersectionObserver === 'function') {
      const firstPageObserver = new IntersectionObserver((entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        loadFirstPage();
        firstPageObserver.disconnect();
      }, { rootMargin: '200px 0px' });
      firstPageObserver.observe(imgEl);
    } else {
      loadFirstPage();
    }

    let currentIndex = 0;
    let lastFocused = null;

    function renderPreview(index) {
      currentIndex = (index + PREVIEW_PAGES.length) % PREVIEW_PAGES.length;
      const item = PREVIEW_PAGES[currentIndex];

      delete imgEl.dataset.src;
      imgEl.src = item.src;
      imgEl.alt = item.alt;
      if (titleEl) titleEl.textContent = item.title;
      if (textEl) textEl.textContent = item.text;
      if (counterEl) counterEl.textContent = `${currentIndex + 1} de ${PREVIEW_PAGES.length}`;

      tabs.forEach((tab, idx) => {
        const active = idx === currentIndex;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', String(active));
      });

      if (dialog && dialog.open && lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.alt;
        if (lbTitle) lbTitle.textContent = item.title;
        if (lbCounter) lbCounter.textContent = `${currentIndex + 1} de ${PREVIEW_PAGES.length}`;
      }
    }

    tabs.forEach((tab) => {
      tab.addEventListener('click', () => {
        const idx = Number(tab.getAttribute('data-preview-index'));
        renderPreview(idx);
      });
    });

    if (prevBtn) prevBtn.addEventListener('click', () => renderPreview(currentIndex - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => renderPreview(currentIndex + 1));

    if (swipeZone) {
      let touchStartX = 0;
      swipeZone.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches[0].clientX;
      }, { passive: true });
      swipeZone.addEventListener('touchend', (e) => {
        const deltaX = e.changedTouches[0].clientX - touchStartX;
        if (Math.abs(deltaX) > 42) {
          renderPreview(deltaX < 0 ? currentIndex + 1 : currentIndex - 1);
        }
      }, { passive: true });
    }

    function openLightbox(index) {
      if (!dialog || typeof dialog.showModal !== 'function') return;
      lastFocused = document.activeElement;
      if (typeof index === 'number') renderPreview(index);
      const item = PREVIEW_PAGES[currentIndex];
      if (lbImg) {
        lbImg.src = item.src;
        lbImg.alt = item.alt;
      }
      if (lbTitle) lbTitle.textContent = item.title;
      if (lbCounter) lbCounter.textContent = `${currentIndex + 1} de ${PREVIEW_PAGES.length}`;
      dialog.showModal();
    }

    function closeLightbox() {
      if (!dialog) return;
      dialog.close();
      if (lastFocused && typeof lastFocused.focus === 'function') {
        lastFocused.focus();
      }
    }

    if (openLightboxBtn) openLightboxBtn.addEventListener('click', () => openLightbox(currentIndex));
    if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
    if (lbPrev) lbPrev.addEventListener('click', () => renderPreview(currentIndex - 1));
    if (lbNext) lbNext.addEventListener('click', () => renderPreview(currentIndex + 1));

    document.querySelectorAll('[data-open-lightbox]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-open-lightbox'));
        openLightbox(idx);
      });
    });

    if (dialog) {
      dialog.addEventListener('click', (e) => {
        if (e.target === dialog) closeLightbox();
      });
    }
  }

  function initSimulator() {
    const outTotal = document.getElementById('sim-total');
    const outAlta = document.getElementById('sim-alta');
    const outMedia = document.getElementById('sim-media');
    const outManutencao = document.getElementById('sim-manutencao');
    const statusEl = document.getElementById('sim-status');
    const gaugeFill = document.getElementById('sim-gauge-fill');
    const recEl = document.getElementById('sim-recommendation');
    const presetBtns = Array.from(document.querySelectorAll('[data-preset]'));
    const stepBtns = Array.from(document.querySelectorAll('[data-step]'));

    if (!outTotal || !outAlta || !outMedia || !outManutencao) return;

    const BOUNDS = {
      alta: { min: 0, max: 24 },
      media: { min: 0, max: 18 },
      manutencao: { min: 0, max: 12 }
    };

    const PRESETS = {
      equilibrada: { alta: 12, media: 10, manutencao: 6 },
      contabeis: { alta: 15, media: 8, manutencao: 5 },
      rapido: { alta: 10, media: 11, manutencao: 6 }
    };

    const state = { alta: 12, media: 10, manutencao: 6 };

    function render() {
      const total = state.alta + state.media + state.manutencao;
      outAlta.textContent = String(state.alta);
      outMedia.textContent = String(state.media);
      outManutencao.textContent = String(state.manutencao);
      outTotal.textContent = String(total);

      if (gaugeFill) {
        const pct = Math.min(100, Math.round((total / 50) * 100));
        gaugeFill.style.width = `${pct}%`;
      }

      if (statusEl) {
        if (total >= 25) {
          const diff = total - 25;
          statusEl.className = 'score-status is-pass';
          statusEl.textContent = diff === 0
            ? 'Meta exata da aprovação atingida (25 de 50 acertos).'
            : `Meta atingida com +${diff} ponto${diff > 1 ? 's' : ''} de margem acima da linha de corte.`;
        } else {
          const missing = 25 - total;
          statusEl.className = 'score-status is-below';
          statusEl.textContent = `Faltam ${missing} ponto${missing > 1 ? 's' : ''} para atingir o mínimo oficial de 25 acertos.`;
        }
      }

      if (recEl) {
        if (total < 25) {
          recEl.textContent = 'Ajuste prioritário: reforce Contabilidade Geral, Custos e Gerencial (p. 5–12) ou garanta pontos diretos em Ética (p. 30–32) e Português (p. 39–41).';
        } else if (state.alta >= 14) {
          recEl.textContent = 'Plano indicado no guia: priorize os blocos de Contabilidade Geral, Custos, Gerencial e Setor Público (p. 5–15) e valide no simulado da p. 45.';
        } else {
          recEl.textContent = 'Plano indicado no guia: comece pelos blocos de Contabilidade Geral e Custos (p. 5–10) e consolide Ética, NBC e Português na reta final.';
        }
      }
    }

    presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const key = btn.getAttribute('data-preset');
        const preset = PRESETS[key];
        if (!preset) return;
        state.alta = preset.alta;
        state.media = preset.media;
        state.manutencao = preset.manutencao;
        presetBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        render();
      });
    });

    stepBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const field = btn.getAttribute('data-step');
        const dir = Number(btn.getAttribute('data-dir'));
        if (!field || !(field in state)) return;
        const limit = BOUNDS[field];
        const nextVal = Math.max(limit.min, Math.min(limit.max, state[field] + dir));
        const otherSum = (state.alta + state.media + state.manutencao) - state[field];
        if (otherSum + nextVal <= 50) {
          state[field] = nextVal;
          presetBtns.forEach((b) => b.classList.remove('is-active'));
          render();
        }
      });
    });

    render();
  }

  function initSubjectsFilter() {
    const filterBtns = Array.from(document.querySelectorAll('[data-filter]'));
    const rows = Array.from(document.querySelectorAll('#subjects-tbody tr'));
    if (!filterBtns.length || !rows.length) return;

    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-filter');
        filterBtns.forEach((b) => {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-pressed', String(active));
        });

        rows.forEach((row) => {
          const priority = row.getAttribute('data-priority');
          row.hidden = target !== 'all' && priority !== target;
        });
      });
    });
  }

  function initRevealAndMotion() {
    const reveals = Array.from(document.querySelectorAll('.reveal'));
    if (!reveals.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduceMotion || typeof IntersectionObserver !== 'function') {
      reveals.forEach((el) => el.classList.add('is-visible'));
      return;
    }

    const isMobile = window.matchMedia('(max-width: 767px)').matches;

    const animateIn = (el) => {
      if (el.dataset.animated === '1') return;
      el.dataset.animated = '1';
      el.classList.add('is-visible');
      if (typeof el.animate !== 'function') return;
      // No celular o topo aparece direto, sem esmaecer o que já foi pintado
      if (isMobile && el.closest('.hero-media, .hero-copy, .hero')) return;

      let delay = 0;
      if (el.classList.contains('delay-1')) delay = 60;
      else if (el.classList.contains('delay-2')) delay = 120;
      else if (el.classList.contains('delay-3')) delay = 180;

      el.animate(
        [
          { opacity: 0.15, transform: 'translate3d(0, 18px, 0)' },
          { opacity: 1, transform: 'translate3d(0, 0, 0)' }
        ],
        {
          duration: 520,
          delay,
          easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
          fill: 'both'
        }
      );
    };

    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            animateIn(entry.target);
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.05, rootMargin: '80px 0px 80px 0px' }
    );

    reveals.forEach((el) => observer.observe(el));
  }

  function initHeroVsl() {
    const video = document.getElementById('hero-vsl-video');
    const overlay = document.getElementById('vsl-sound-overlay');

    if (!video || !overlay) return;

    // O vídeo só baixa quando a pessoa toca: a primeira tela fica leve
    // e o texto do topo é o que aparece primeiro.
    let unmuted = false;
    const firedMilestones = new Set();

    overlay.addEventListener('click', () => {
      unmuted = true;
      video.currentTime = 0;
      video.muted = false;
      video.loop = false;
      video.controls = true;
      video.play().catch(() => {});

      overlay.classList.add('is-hidden');
      overlay.setAttribute('aria-hidden', 'true');
      overlay.tabIndex = -1;

      document.dispatchEvent(new CustomEvent('cfc:vsl-unmute'));
    });

    video.addEventListener('timeupdate', () => {
      if (!unmuted || video.muted || !video.duration) return;
      const pct = (video.currentTime / video.duration) * 100;
      [50, 90].forEach((milestone) => {
        if (pct >= milestone && !firedMilestones.has(milestone)) {
          firedMilestones.add(milestone);
          document.dispatchEvent(new CustomEvent('cfc:vsl-progress', {
            detail: { percent: milestone }
          }));
        }
      });
    });
  }

  // Dias até a prova (13/12/2026, 10h de Brasília), contados pelo calendário de Brasília.
  // Depois do início da prova o <head> já marcou a página como pós-prova.
  const EXAM_START = Date.UTC(2026, 11, 13, 13, 0, 0); // 10h BRT = 13h UTC
  function daysUntilExam(now) {
    const brtMidnight = (t) => Math.floor((t - 3 * 3600000) / 86400000);
    return brtMidnight(EXAM_START) - brtMidnight(now);
  }

  function initExamCountdown() {
    const now = Date.now();
    if (now >= EXAM_START) return;
    const days = daysUntilExam(now);
    let label;
    if (days <= 0) label = 'é hoje, às 10h';
    else if (days === 1) label = 'é amanhã';
    else label = `faltam ${days} dias`;
    document.querySelectorAll('[data-days-left]').forEach((el) => {
      el.textContent = label;
    });
  }

  // Destaca na navbar a seção que está na tela
  function initSectionNav() {
    const nav = document.querySelector('.header-nav');
    if (!nav) return;
    const items = Array.from(nav.querySelectorAll('a[href^="#"]'))
      .map((link) => ({ link, section: document.querySelector(link.getAttribute('href')) }))
      .filter((item) => item.section);
    let current;
    let scheduled = false;

    const update = () => {
      scheduled = false;
      const line = window.innerHeight * 0.4;
      const active = items.find(({ section }) => {
        const box = section.getBoundingClientRect();
        return box.top <= line && box.bottom > line;
      });
      if (active === current) return;
      if (current) current.link.removeAttribute('aria-current');
      current = active;
      if (!current) return;
      current.link.setAttribute('aria-current', 'location');
      // em telas estreitas, traz o item ativo para o meio da barra
      nav.scrollLeft = current.link.offsetLeft - (nav.clientWidth - current.link.offsetWidth) / 2;
    };

    const schedule = () => {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(update);
    };

    window.addEventListener('scroll', schedule, { passive: true });
    window.addEventListener('resize', schedule);
    schedule();
  }

  document.addEventListener('DOMContentLoaded', () => {
    initSectionNav();
    syncOfferConfig();
    initExamCountdown();
    initHeroVsl();
    initShowcaseAndLightbox();
    initSimulator();
    initSubjectsFilter();
    initRevealAndMotion();
  });
})();
