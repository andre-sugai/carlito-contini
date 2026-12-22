(function () {
  'use strict';

  var AUTOPLAY_INTERVAL_MS = 4000;
  var FADE_DURATION_MS = 160;
  var SWIPE_THRESHOLD_PX = 40;

  function ready(fn) {
    if (document.readyState !== 'loading') {
      fn();
    } else {
      document.addEventListener('DOMContentLoaded', fn);
    }
  }

  ready(function () {
    var featuredImg = document.getElementById('featured-image');
    var captionTitle = document.getElementById('caption-title');
    var captionDesc = document.getElementById('caption-desc');
    var frameCounter = document.getElementById('frame-counter');
    var btnPrev = document.getElementById('btn-prev');
    var btnNext = document.getElementById('btn-next');
    var btnAutoplay = document.getElementById('btn-autoplay');
    var btnAutoplayLabel = document.getElementById('btn-autoplay-label');
    var btnAutoplayIcon = document.getElementById('btn-autoplay-icon');
    var stripPrev = document.getElementById('strip-prev');
    var stripNext = document.getElementById('strip-next');
    var thumbsTrack = document.getElementById('thumbs-track');
    var stageMedia = document.getElementById('stage-media');

    if (!featuredImg || !thumbsTrack) {
      return;
    }

    var thumbButtons = Array.prototype.slice.call(
      thumbsTrack.querySelectorAll('.thumb-btn')
    );
    var total = thumbButtons.length;
    if (total === 0) {
      return;
    }

    var slides = thumbButtons.map(function (btn, idx) {
      return {
        index: idx,
        btn: btn,
        src: btn.getAttribute('data-src'),
        title: btn.getAttribute('data-title') || '',
        desc: btn.getAttribute('data-desc') || '',
        alt: btn.getAttribute('data-alt') || ('Frame ' + (idx + 1))
      };
    });

    var currentIndex = 0;
    var isPlaying = true;
    var timerId = null;
    var transitionToken = 0;
    var prefersReducedMotion = window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    function formatCounter(idx) {
      var num = String(idx + 1).padStart(2, '0');
      var tot = String(total).padStart(2, '0');
      return num + ' / ' + tot;
    }

    function preloadImage(src) {
      if (!src) return;
      var img = new Image();
      img.src = src;
    }

    function centerThumb(btn, smooth) {
      if (!btn) return;
      var trackWidth = thumbsTrack.clientWidth;
      var targetLeft = btn.offsetLeft - (trackWidth / 2) + (btn.offsetWidth / 2);
      var maxScroll = Math.max(0, thumbsTrack.scrollWidth - trackWidth);
      var clamped = Math.max(0, Math.min(targetLeft, maxScroll));

      if (typeof thumbsTrack.scrollTo === 'function') {
        thumbsTrack.scrollTo({
          left: clamped,
          behavior: smooth && !prefersReducedMotion ? 'smooth' : 'auto'
        });
      } else {
        thumbsTrack.scrollLeft = clamped;
      }
    }

    function updateAutoplayUI() {
      if (!btnAutoplay) return;
      var pauseLabel = btnAutoplay.getAttribute('data-label-pause') || 'PAUSAR';
      var playLabel = btnAutoplay.getAttribute('data-label-play') || 'REPRODUZIR';
      var pauseAria = btnAutoplay.getAttribute('data-aria-pause') || 'Pausar apresentação automática';
      var playAria = btnAutoplay.getAttribute('data-aria-play') || 'Iniciar apresentação automática';

      btnAutoplay.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      btnAutoplay.setAttribute('aria-label', isPlaying ? pauseAria : playAria);

      if (btnAutoplayLabel) {
        btnAutoplayLabel.textContent = isPlaying ? pauseLabel : playLabel;
      }

      if (btnAutoplayIcon) {
        btnAutoplayIcon.innerHTML = isPlaying
          ? '<rect x="6" y="5" width="4" height="14"></rect><rect x="14" y="5" width="4" height="14"></rect>'
          : '<polygon points="7,5 19,12 7,19"></polygon>';
      }
    }

    function stopTimer() {
      if (timerId !== null) {
        clearInterval(timerId);
        timerId = null;
      }
    }

    function startTimer() {
      stopTimer();
      if (!isPlaying || document.hidden) return;
      timerId = setInterval(function () {
        showFrame(currentIndex + 1, { scrollThumb: true, userInitiated: false });
      }, AUTOPLAY_INTERVAL_MS);
    }

    function setAutoplay(nextState) {
      isPlaying = Boolean(nextState);
      updateAutoplayUI();
      if (isPlaying) {
        startTimer();
      } else {
        stopTimer();
      }
    }

    function showFrame(rawIndex, options) {
      var opts = options || {};
      var nextIndex = ((rawIndex % total) + total) % total;
      var slide = slides[nextIndex];
      if (!slide) return;

      currentIndex = nextIndex;
      var token = ++transitionToken;

      // Atualiza estado ativo das miniaturas imediatamente
      thumbButtons.forEach(function (btn, idx) {
        var active = idx === nextIndex;
        btn.classList.toggle('is-active', active);
        if (active) {
          btn.setAttribute('aria-current', 'true');
        } else {
          btn.removeAttribute('aria-current');
        }
      });

      if (opts.scrollThumb !== false) {
        centerThumb(slide.btn, true);
      }

      if (captionTitle) captionTitle.textContent = slide.title;
      if (captionDesc) captionDesc.textContent = slide.desc;
      if (frameCounter) frameCounter.textContent = formatCounter(nextIndex);

      if (opts.userInitiated && isPlaying) {
        startTimer();
      }

      // Pré-carrega o próximo frame para navegação instantânea
      var upcoming = slides[(nextIndex + 1) % total];
      if (upcoming) {
        preloadImage(upcoming.src);
      }

      if (featuredImg.getAttribute('src') === slide.src) {
        featuredImg.alt = slide.alt;
        featuredImg.classList.remove('is-fading');
        return;
      }

      var loader = new Image();
      loader.onload = function () {
        if (token !== transitionToken) return;
        if (prefersReducedMotion) {
          featuredImg.src = slide.src;
          featuredImg.alt = slide.alt;
          featuredImg.classList.remove('is-fading');
          return;
        }
        featuredImg.classList.add('is-fading');
        setTimeout(function () {
          if (token !== transitionToken) return;
          featuredImg.src = slide.src;
          featuredImg.alt = slide.alt;
          featuredImg.classList.remove('is-fading');
        }, FADE_DURATION_MS / 2);
      };
      loader.onerror = function () {
        if (token !== transitionToken) return;
        featuredImg.src = slide.src;
        featuredImg.alt = slide.alt;
        featuredImg.classList.remove('is-fading');
      };
      loader.src = slide.src;
    }

    // Eventos das miniaturas
    thumbButtons.forEach(function (btn, idx) {
      btn.addEventListener('click', function () {
        showFrame(idx, { scrollThumb: true, userInitiated: true });
      });
    });

    // Botões Anterior / Próximo do palco
    if (btnPrev) {
      btnPrev.addEventListener('click', function () {
        showFrame(currentIndex - 1, { scrollThumb: true, userInitiated: true });
      });
    }

    if (btnNext) {
      btnNext.addEventListener('click', function () {
        showFrame(currentIndex + 1, { scrollThumb: true, userInitiated: true });
      });
    }

    // Botão Play / Pause
    if (btnAutoplay) {
      btnAutoplay.addEventListener('click', function () {
        setAutoplay(!isPlaying);
      });
    }

    // Botões de rolagem da barra de miniaturas
    function scrollStrip(direction) {
      var step = Math.max(200, Math.round(thumbsTrack.clientWidth * 0.7)) * direction;
      if (typeof thumbsTrack.scrollBy === 'function') {
        thumbsTrack.scrollBy({
          left: step,
          behavior: prefersReducedMotion ? 'auto' : 'smooth'
        });
      } else {
        thumbsTrack.scrollLeft += step;
      }
    }

    if (stripPrev) {
      stripPrev.addEventListener('click', function () {
        scrollStrip(-1);
      });
    }

    if (stripNext) {
      stripNext.addEventListener('click', function () {
        scrollStrip(1);
      });
    }

    // Gestos touch (swipe horizontal no palco)
    if (stageMedia) {
      var touchStartX = 0;
      var touchStartY = 0;

      stageMedia.addEventListener('touchstart', function (e) {
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        touchStartX = e.changedTouches[0].clientX;
        touchStartY = e.changedTouches[0].clientY;
      }, { passive: true });

      stageMedia.addEventListener('touchend', function (e) {
        if (!e.changedTouches || e.changedTouches.length === 0) return;
        var dx = e.changedTouches[0].clientX - touchStartX;
        var dy = e.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) >= SWIPE_THRESHOLD_PX && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) {
            showFrame(currentIndex + 1, { scrollThumb: true, userInitiated: true });
          } else {
            showFrame(currentIndex - 1, { scrollThumb: true, userInitiated: true });
          }
        }
      }, { passive: true });
    }

    // Menu mobile drawer
    var mobileNav = document.getElementById('mobile-nav');
    var mobileToggle = document.getElementById('mobile-menu-toggle');
    var mobileClose = document.getElementById('mobile-nav-close');
    var submenuToggle = document.getElementById('mobile-submenu-toggle');
    var submenuList = document.getElementById('mobile-nav-submenu');

    function setMobileMenu(open) {
      if (!mobileNav || !mobileToggle) return;
      mobileNav.classList.toggle('is-open', open);
      mobileNav.setAttribute('aria-hidden', open ? 'false' : 'true');
      mobileToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (open && mobileClose) {
        mobileClose.focus();
      } else if (!open && document.activeElement && mobileNav.contains(document.activeElement)) {
        mobileToggle.focus();
      }
    }

    if (mobileToggle && mobileNav) {
      mobileToggle.addEventListener('click', function () {
        setMobileMenu(!mobileNav.classList.contains('is-open'));
      });
    }

    if (mobileClose) {
      mobileClose.addEventListener('click', function () {
        setMobileMenu(false);
      });
    }

    if (submenuToggle && submenuList) {
      submenuToggle.addEventListener('click', function () {
        var expanded = submenuToggle.getAttribute('aria-expanded') === 'true';
        submenuToggle.setAttribute('aria-expanded', expanded ? 'false' : 'true');
        submenuList.classList.toggle('is-open', !expanded);
      });
    }

    // Atalhos de teclado
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobileNav && mobileNav.classList.contains('is-open')) {
        setMobileMenu(false);
        return;
      }

      if (mobileNav && mobileNav.classList.contains('is-open')) {
        return;
      }

      var tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showFrame(currentIndex - 1, { scrollThumb: true, userInitiated: true });
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showFrame(currentIndex + 1, { scrollThumb: true, userInitiated: true });
      } else if (e.key === 'Home') {
        e.preventDefault();
        showFrame(0, { scrollThumb: true, userInitiated: true });
      } else if (e.key === 'End') {
        e.preventDefault();
        showFrame(total - 1, { scrollThumb: true, userInitiated: true });
      } else if (e.key === ' ' && tag !== 'button' && tag !== 'a') {
        e.preventDefault();
        setAutoplay(!isPlaying);
      }
    });

    // Pausa timer quando a aba estiver oculta
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        stopTimer();
      } else if (isPlaying) {
        startTimer();
      }
    });

    // Inicializa estado inicial
    updateAutoplayUI();
    showFrame(0, { scrollThumb: false, userInitiated: false });
    startTimer();
  });
})();
