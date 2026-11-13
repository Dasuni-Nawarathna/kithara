/**
 * Kithara — Sri Lanka, Drawn from Memory
 * Core JS Engine  |  app.js  |  v1.0
 *
 * Runs on every page. No external dependencies.
 *
 * Features:
 *  1.  Preloader (first visit via sessionStorage)
 *  2.  Page-transition curtain
 *  3.  Full-screen nav overlay
 *  4.  Scroll-reveal (IntersectionObserver)
 *  5.  Custom cursor (hover-capable devices only)
 *  6.  Header transparent → solid on scroll
 *  7.  Split-word headline animation
 *  8.  Parallax (data-depth, reduced-motion aware)
 *  9.  Draggable destination reel
 * 10.  Counter animation
 * 11.  Marquee (seamless tile, reduced-motion aware)
 * 12.  WhatsApp floating button (visible after 300 px scroll)
 * 13.  Active nav link
 * 14.  Best-time matrix tab switching
 * 15.  Mood / traveller selector
 */

/* ============================================================
   HELPER UTILITIES  (defined first — never call before define)
   ============================================================ */

/**
 * Returns true when the user prefers reduced motion.
 * @returns {boolean}
 */
function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Safely remove the page curtain regardless of state.
 */
function removeCurtain() {
  try {
    var curtain = document.querySelector('.page-curtain');
    if (curtain) {
      curtain.classList.remove('curtain-in');
      curtain.classList.add('curtain-done');
    }
  } catch (e) {
    // silently ignore — curtain removal must never crash
  }
}

/**
 * Linear interpolation helper for counter animation.
 * @param {number} start
 * @param {number} end
 * @param {number} t  — progress 0…1
 * @returns {number}
 */
function lerp(start, end, t) {
  return start + (end - start) * t;
}

/**
 * Ease-out cubic.
 * @param {number} t  — 0…1
 * @returns {number}
 */
function easeOut(t) {
  return 1 - Math.pow(1 - t, 3);
}

/* ============================================================
   1. PRELOADER
   ============================================================ */
function initPreloader() {
  var preloader = document.getElementById('preloader');
  if (!preloader) return;

  // Only show on first visit this session
  if (sessionStorage.getItem('kithara_visited')) {
    preloader.style.display = 'none';
    return;
  }

  // The preloader is visible. Animate the K letter.
  var kLetter = preloader.querySelector('.preloader-k');
  if (kLetter) {
    // The CSS class .k-animate is added immediately to start the draw animation
    kLetter.classList.add('k-animate');
  }

  // On window load: fade out and set the visited flag
  window.addEventListener('load', function () {
    preloader.classList.add('preloader-fade');
    // After CSS transition (600 ms), hide and set flag
    setTimeout(function () {
      preloader.style.display = 'none';
      sessionStorage.setItem('kithara_visited', '1');
    }, 650);
  });
}

/* ============================================================
   2. PAGE-TRANSITION CURTAIN
   ============================================================ */
function initPageCurtain() {
  // A. Remove curtain that was set by the previous navigation
  removeCurtain();

  // B. Intercept internal link clicks
  document.addEventListener('click', function (e) {
    // Walk up from target to find an anchor
    var el = e.target;
    while (el && el.tagName !== 'A') {
      el = el.parentElement;
    }
    if (!el) return;

    // Skip external, hash, new-tab, and admin links
    var href = el.getAttribute('href') || '';
    if (
      !href ||
      href.startsWith('#') ||
      href.startsWith('mailto:') ||
      href.startsWith('tel:') ||
      href.startsWith('wa.me') ||
      href.startsWith('http') ||          // external
      el.getAttribute('target') === '_blank' ||
      href.startsWith('/admin')
    ) return;

    // Only same-origin navigation
    try {
      var dest = new URL(href, window.location.origin);
      if (dest.origin !== window.location.origin) return;

      e.preventDefault();

      var curtain = document.querySelector('.page-curtain');
      if (!curtain) {
        window.location.href = href;
        return;
      }

      curtain.classList.remove('curtain-done');
      curtain.classList.add('curtain-in');

      setTimeout(function () {
        window.location.href = href;
      }, 400);

    } catch (err) {
      // Something went wrong — navigate directly and clean up
      removeCurtain();
      window.location.href = href;
    }
  });

  // C. Fallback: always clear curtain on window load
  window.addEventListener('load', removeCurtain);
}

/* ============================================================
   3. FULL-SCREEN NAV OVERLAY
   ============================================================ */
function initNavOverlay() {
  var toggle  = document.getElementById('nav-toggle');
  var overlay = document.getElementById('nav-overlay');
  var closeBtn = document.getElementById('nav-close');
  if (!toggle || !overlay) return;

  var navLinks = overlay.querySelectorAll('a');

  function openNav() {
    document.body.classList.add('nav-open');
    overlay.setAttribute('aria-hidden', 'false');
    toggle.setAttribute('aria-expanded', 'true');

    // Stagger-animate nav links
    navLinks.forEach(function (link, i) {
      link.style.transitionDelay = (i * 60) + 'ms';
      link.classList.add('link-visible');
    });
  }

  function closeNav() {
    document.body.classList.remove('nav-open');
    overlay.setAttribute('aria-hidden', 'true');
    toggle.setAttribute('aria-expanded', 'false');

    navLinks.forEach(function (link) {
      link.style.transitionDelay = '0ms';
      link.classList.remove('link-visible');
    });
  }

  toggle.addEventListener('click', openNav);

  if (closeBtn) closeBtn.addEventListener('click', closeNav);

  // Close on Escape key
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
      closeNav();
    }
  });

  // Close when a nav link is clicked
  navLinks.forEach(function (link) {
    link.addEventListener('click', closeNav);
  });
}

/* ============================================================
   4. SCROLL REVEAL (IntersectionObserver)
   ============================================================ */
function initScrollReveal() {
  var revealEls = document.querySelectorAll('.reveal');
  if (!revealEls.length) return;

  if (!('IntersectionObserver' in window)) {
    // Fallback: show everything immediately
    revealEls.forEach(function (el) { el.classList.add('revealed'); });
    return;
  }

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
        // Trigger counter if applicable
        if (entry.target.classList.contains('counter')) {
          animateCounter(entry.target);
        }
      }
    });
  }, {
    threshold: 0.20   // 20 % visible
  });

  revealEls.forEach(function (el) { observer.observe(el); });
}

/* ============================================================
   5. CUSTOM CURSOR
   ============================================================ */
function initCustomCursor() {
  // Only on devices that support hover (desktops)
  if (!window.matchMedia('(hover: hover)').matches) return;

  var dot = document.createElement('div');
  dot.className = 'cursor-dot';
  dot.setAttribute('aria-hidden', 'true');
  document.body.appendChild(dot);

  var mouseX = 0, mouseY = 0;
  var rafPending = false;

  document.addEventListener('mousemove', function (e) {
    mouseX = e.clientX;
    mouseY = e.clientY;

    if (!rafPending) {
      rafPending = true;
      requestAnimationFrame(function () {
        dot.style.transform = 'translate(' + mouseX + 'px, ' + mouseY + 'px)';
        rafPending = false;
      });
    }
  });

  // Interactive targets
  var interactiveSelectors = 'a, button, [role="button"], input, label, select, textarea, .dest-card, .mood-btn';

  document.addEventListener('mouseover', function (e) {
    if (e.target.closest(interactiveSelectors)) {
      dot.classList.add('cursor-active');
    }
  });

  document.addEventListener('mouseout', function (e) {
    if (e.target.closest(interactiveSelectors)) {
      dot.classList.remove('cursor-active');
    }
  });

  // Hide when leaving window
  document.addEventListener('mouseleave', function () {
    dot.style.opacity = '0';
  });
  document.addEventListener('mouseenter', function () {
    dot.style.opacity = '1';
  });
}

/* ============================================================
   6. HEADER TRANSPARENT → SOLID
   ============================================================ */
function initHeaderScroll() {
  var header = document.getElementById('site-header');
  if (!header) return;

  var THRESHOLD = 80;
  var ticking = false;

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(function () {
        if (window.scrollY > THRESHOLD) {
          header.classList.add('header-scrolled');
        } else {
          header.classList.remove('header-scrolled');
        }
        ticking = false;
      });
      ticking = true;
    }
  }, { passive: true });
}

/* ============================================================
   7. SPLIT-WORD HEADLINE ANIMATION
   ============================================================ */
function initSplitWords() {
  var elements = document.querySelectorAll('.split-word');
  if (!elements.length) return;

  elements.forEach(function (el) {
    // Preserve any HTML structure by working with text nodes
    var html = el.innerHTML;
    // Split by whitespace, preserve line breaks
    var wrapped = html
      .split(/(<br\s*\/?>|\n)/)
      .map(function (chunk) {
        // If chunk is a tag or empty, keep as-is
        if (!chunk || /^</.test(chunk) || chunk === '\n') return chunk;
        // Split words in this chunk
        return chunk.replace(/(\S+)/g, function (word) {
          return '<span class="word-wrap"><span class="word-inner">' + word + '</span></span>';
        });
      })
      .join('');
    el.innerHTML = wrapped;
  });
}

/* ============================================================
   8. PARALLAX (data-depth, RAF throttled, reduced-motion aware)
   ============================================================ */
function initParallax() {
  if (prefersReducedMotion()) return;

  var parallaxEls = document.querySelectorAll('[data-depth]');
  if (!parallaxEls.length) return;

  var ticking = false;

  function updateParallax() {
    var scrollY = window.scrollY;
    parallaxEls.forEach(function (el) {
      var depth = parseFloat(el.getAttribute('data-depth')) || 0;
      var offset = scrollY * depth;
      el.style.transform = 'translateY(' + offset + 'px)';
    });
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(updateParallax);
      ticking = true;
    }
  }, { passive: true });
}

/* ============================================================
   9. DRAGGABLE DESTINATION REEL
   ============================================================ */
function initDestReel() {
  var track = document.querySelector('.dest-reel-track');
  if (!track) return;

  var isDragging    = false;
  var startX        = 0;
  var startScroll   = 0;
  var dragDistance  = 0;
  var DRAG_THRESHOLD = 5; // px before we consider it a drag

  // — MOUSE —
  track.addEventListener('mousedown', function (e) {
    isDragging   = true;
    startX       = e.pageX - track.offsetLeft;
    startScroll  = track.scrollLeft;
    dragDistance = 0;
    track.classList.add('is-dragging');
    e.preventDefault(); // prevent text selection
  });

  document.addEventListener('mousemove', function (e) {
    if (!isDragging) return;
    var x = e.pageX - track.offsetLeft;
    var walk = x - startX;
    dragDistance = Math.abs(walk);
    track.scrollLeft = startScroll - walk;
  });

  document.addEventListener('mouseup', function () {
    if (!isDragging) return;
    isDragging = false;
    track.classList.remove('is-dragging');
  });

  // Suppress click after a drag
  track.addEventListener('click', function (e) {
    if (dragDistance > DRAG_THRESHOLD) {
      e.preventDefault();
      e.stopPropagation();
    }
  }, true);

  // — TOUCH —
  var touchStartX   = 0;
  var touchScroll   = 0;
  var touchDragDist = 0;

  track.addEventListener('touchstart', function (e) {
    touchStartX   = e.touches[0].pageX;
    touchScroll   = track.scrollLeft;
    touchDragDist = 0;
    track.classList.add('is-dragging');
  }, { passive: true });

  track.addEventListener('touchmove', function (e) {
    var x    = e.touches[0].pageX;
    var walk = x - touchStartX;
    touchDragDist = Math.abs(walk);
    track.scrollLeft = touchScroll - walk;
  }, { passive: true });

  track.addEventListener('touchend', function () {
    track.classList.remove('is-dragging');
  });
}

/* ============================================================
   10. COUNTER ANIMATION
   ============================================================ */
function animateCounter(el) {
  if (el.dataset.counted) return; // already animated
  el.dataset.counted = '1';

  var rawTarget = el.getAttribute('data-target') || '0';
  // Parse numeric part (e.g. "47+", "4.9/5", "830+")
  var numericMatch = rawTarget.match(/[\d.]+/);
  if (!numericMatch) return;

  var target   = parseFloat(numericMatch[0]);
  var suffix   = rawTarget.replace(/^[\d.]+/, ''); // "+", "/5", " years", etc.
  var isFloat  = rawTarget.indexOf('.') !== -1;
  var duration = 1500; // ms
  var startTime = null;

  function step(timestamp) {
    if (!startTime) startTime = timestamp;
    var elapsed  = timestamp - startTime;
    var progress = Math.min(elapsed / duration, 1);
    var value    = lerp(0, target, easeOut(progress));

    el.textContent = (isFloat ? value.toFixed(1) : Math.round(value)) + suffix;

    if (progress < 1) {
      requestAnimationFrame(step);
    } else {
      el.textContent = rawTarget; // ensure exact final value
    }
  }

  requestAnimationFrame(step);
}

/* ============================================================
   11. MARQUEE  (seamless, reduced-motion aware)
   ============================================================ */
function initMarquee() {
  var tracks = document.querySelectorAll('.marquee-track');
  if (!tracks.length) return;

  tracks.forEach(function (track) {
    // Clone content to fill and tile seamlessly
    var original = track.innerHTML;
    // We add one clone; CSS width is 200% so the tile is seamless
    track.innerHTML = original + original;

    if (prefersReducedMotion()) return;

    var SPEED    = 40;    // px per second
    var position = 0;
    var halfW    = track.scrollWidth / 2; // width of one tile
    var lastTime = null;

    function marqueeStep(timestamp) {
      if (!lastTime) lastTime = timestamp;
      var delta = timestamp - lastTime;
      lastTime = timestamp;

      position -= (SPEED * delta) / 1000;

      // Reset when first tile has fully scrolled out
      if (Math.abs(position) >= halfW) {
        position += halfW;
      }

      track.style.transform = 'translateX(' + position + 'px)';
      requestAnimationFrame(marqueeStep);
    }

    requestAnimationFrame(marqueeStep);
  });
}

/* ============================================================
   12. WHATSAPP FLOATING BUTTON
   ============================================================ */
function initWhatsAppButton() {
  var btn = document.querySelector('.whatsapp-float');
  if (!btn) return;

  var THRESHOLD = 300;
  var ticking   = false;

  function checkScroll() {
    if (window.scrollY > THRESHOLD) {
      btn.classList.add('wa-visible');
    } else {
      btn.classList.remove('wa-visible');
    }
    ticking = false;
  }

  window.addEventListener('scroll', function () {
    if (!ticking) {
      requestAnimationFrame(checkScroll);
      ticking = true;
    }
  }, { passive: true });
}

/* ============================================================
   13. ACTIVE NAV LINK
   ============================================================ */
function initActiveNav() {
  var currentPath = window.location.pathname.replace(/\/$/, '') || '/';
  var navLinks = document.querySelectorAll('#nav-overlay a, #site-header nav a');

  navLinks.forEach(function (link) {
    var linkPath = (link.getAttribute('href') || '').replace(/\/$/, '') || '/';
    if (linkPath === currentPath) {
      link.classList.add('nav-active');
      link.setAttribute('aria-current', 'page');
    }
  });
}

/* ============================================================
   14. BEST-TIME MATRIX — TAB SWITCHING
   ============================================================ */
function initBestTimeMatrix() {
  var section = document.querySelector('.best-time-section, [data-section="best-time"]');
  if (!section) return;

  var tabs   = section.querySelectorAll('.bt-tab');
  var panels = section.querySelectorAll('.bt-panel');

  if (!tabs.length || !panels.length) return;

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var target = tab.getAttribute('data-tab');

      tabs.forEach(function (t) {
        t.classList.remove('bt-tab--active');
        t.setAttribute('aria-selected', 'false');
      });
      panels.forEach(function (p) {
        p.classList.remove('bt-panel--active');
        p.setAttribute('hidden', '');
      });

      tab.classList.add('bt-tab--active');
      tab.setAttribute('aria-selected', 'true');

      var panel = section.querySelector('[data-panel="' + target + '"]');
      if (panel) {
        panel.classList.add('bt-panel--active');
        panel.removeAttribute('hidden');
      }
    });
  });

  // Activate first tab by default
  if (tabs[0]) tabs[0].click();
}

/* ============================================================
   15. MOOD / TRAVELLER SELECTOR
   ============================================================ */
function initMoodSelector() {
  var selector = document.querySelector('.mood-selector');
  if (!selector) return;

  var buttons = selector.querySelectorAll('.mood-btn');
  if (!buttons.length) return;

  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var mood = btn.getAttribute('data-mood');
      if (!mood) return;

      // Update active state on buttons
      buttons.forEach(function (b) {
        b.classList.remove('mood-btn--active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('mood-btn--active');
      btn.setAttribute('aria-pressed', 'true');

      // Add mood class and data attribute to body
      // Remove any previous mood-* class
      document.body.className = document.body.className
        .replace(/\bmood-\S+/g, '')
        .trim();
      document.body.classList.add('mood-active', 'mood-' + mood);
      document.body.setAttribute('data-mood', mood);

      // Swap hero background via CSS custom property if hero element present
      var heroRight = document.querySelector('.hero-right[data-mood-imgs]');
      if (heroRight) {
        var imgs = JSON.parse(heroRight.getAttribute('data-mood-imgs') || '{}');
        if (imgs[mood]) {
          heroRight.style.setProperty('--mood-img', 'url("' + imgs[mood] + '")');
        }
      }

      // Filter destination cards if .dest-reel-track is present
      var destCards = document.querySelectorAll('.dest-card[data-mood]');
      if (destCards.length) {
        destCards.forEach(function (card) {
          if (card.getAttribute('data-mood') === mood) {
            card.classList.remove('dest-card--muted');
            card.classList.add('dest-card--highlighted');
          } else {
            card.classList.add('dest-card--muted');
            card.classList.remove('dest-card--highlighted');
          }
        });
      }

      // Update featured-mood section if it exists
      var featuredSection = document.querySelector('.mood-featured');
      if (featuredSection && window.SITE_DATA) {
        var matched = window.SITE_DATA.destinations.filter(function (d) {
          return d.mood === mood;
        }).slice(0, 2);

        featuredSection.innerHTML = matched.map(function (d) {
          return [
            '<div class="mood-feat-card">',
            '  <img src="' + d.img + '" alt="' + d.name + '" loading="lazy">',
            '  <div class="mood-feat-body">',
            '    <span class="mood-feat-region">' + d.region + '</span>',
            '    <h3 class="mood-feat-name">' + d.name + '</h3>',
            '    <p class="mood-feat-tagline">' + d.tagline + '</p>',
            '    <a class="btn-text" href="/destination?id=' + d.id + '">Explore ' + d.name + ' →</a>',
            '  </div>',
            '</div>'
          ].join('\n');
        }).join('');
      }
    });
  });
}

/* ============================================================
   HERO PHOTO CROSSFADE CYCLE
   ============================================================ */
function initHeroCycler() {
  var heroRight = document.querySelector('.hero-right');
  if (!heroRight) return;

  var imgs = heroRight.querySelectorAll('.hero-photo');
  if (imgs.length < 2) return;

  var current = 0;
  imgs[current].classList.add('hero-photo--active');

  if (prefersReducedMotion()) return;

  setInterval(function () {
    imgs[current].classList.remove('hero-photo--active');
    current = (current + 1) % imgs.length;
    imgs[current].classList.add('hero-photo--active');
  }, 4000);
}

/* ============================================================
   BOOT — DOMContentLoaded
   ============================================================ */
document.addEventListener('DOMContentLoaded', function () {
  try {
    // Order matters: curtain first so it removes itself ASAP
    initPageCurtain();
    initPreloader();
    initSplitWords();
    initNavOverlay();
    initActiveNav();
    initScrollReveal();
    initCustomCursor();
    initHeaderScroll();
    initParallax();
    initDestReel();
    initMarquee();
    initWhatsAppButton();
    initBestTimeMatrix();
    initMoodSelector();
    initHeroCycler();

  } catch (err) {
    // Critical catch: always remove curtain so users are never trapped
    console.error('[Kithara] Boot error:', err);
    removeCurtain();
  }
});

/* ============================================================
   WINDOW LOAD — extra curtain safety net
   ============================================================ */
window.addEventListener('load', function () {
  removeCurtain();
});
