(function () {
  'use strict';

  document.addEventListener('DOMContentLoaded', function () {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ----------------------------------------------------------------------
       1. ENTRY CURTAIN (PRELOADER)
       ---------------------------------------------------------------------- */
    const preloader = document.getElementById('preloader');
    const videoA = document.querySelector('.hero-video-a');
    const videoB = document.querySelector('.hero-video-b');
    let preloaderDismissed = false;

    function dismissPreloader() {
      if (!preloader || preloaderDismissed) return;
      preloaderDismissed = true;
      preloader.classList.add('is-done');
      window.setTimeout(function () {
        preloader.style.display = 'none';
      }, 750);
    }

    if (videoA) {
      if (videoA.readyState >= 3) {
        window.setTimeout(dismissPreloader, 400);
      } else {
        videoA.addEventListener(
          'canplay',
          function () {
            window.setTimeout(dismissPreloader, 400);
          },
          { once: true }
        );
      }
    }
    window.setTimeout(dismissPreloader, 1200);

    /* ----------------------------------------------------------------------
       2. SEAMLESS DUAL-VIDEO CROSSFADE LOOP
       ---------------------------------------------------------------------- */
    if (!prefersReducedMotion && videoA && videoB) {
      let activeVideo = videoA;
      let standbyVideo = videoB;
      let isCrossfading = false;

      activeVideo.play().catch(function () {});

      function triggerCrossfade() {
        if (isCrossfading) return;
        isCrossfading = true;

        standbyVideo.currentTime = 0;
        standbyVideo.play().catch(function () {});
        standbyVideo.classList.add('is-active');
        activeVideo.classList.remove('is-active');

        const outgoing = activeVideo;
        const incoming = standbyVideo;

        window.setTimeout(function () {
          outgoing.pause();
          activeVideo = incoming;
          standbyVideo = outgoing;
          isCrossfading = false;
        }, 1200);
      }

      function handleTimeUpdate(event) {
        const vid = event.currentTarget;
        if (vid !== activeVideo || isCrossfading) return;
        if (Number.isFinite(vid.duration) && vid.duration > 2) {
          if (vid.duration - vid.currentTime <= 1.25) {
            triggerCrossfade();
          }
        }
      }

      function handleEndedFallback(event) {
        const vid = event.currentTarget;
        if (vid !== activeVideo) return;
        if (!isCrossfading) {
          vid.currentTime = 0;
          vid.play().catch(function () {});
        }
      }

      [videoA, videoB].forEach(function (vid) {
        vid.addEventListener('timeupdate', handleTimeUpdate);
        vid.addEventListener('ended', handleEndedFallback);
      });
    }

    /* ----------------------------------------------------------------------
       3. SCROLL-LINKED HERO & STICKY HEADER
       ---------------------------------------------------------------------- */
    const siteHeader = document.getElementById('site-header');
    const heroStage = document.getElementById('hero');
    let scrollTicking = false;

    function updateScrollEffects() {
      scrollTicking = false;
      const scrollY = window.scrollY || window.pageYOffset || 0;

      if (siteHeader) {
        siteHeader.classList.toggle('is-scrolled', scrollY > 50);
      }

      if (heroStage) {
        const isDesktop = window.innerWidth >= 900;
        if (isDesktop && !prefersReducedMotion) {
          const heroSpan = Math.max(1, window.innerHeight * 0.85);
          const progress = Math.min(1, Math.max(0, scrollY / heroSpan));
          heroStage.style.setProperty('--hero-p', progress.toFixed(4));
        } else {
          heroStage.style.setProperty('--hero-p', '0');
        }
      }
    }

    function requestScrollUpdate() {
      if (!scrollTicking) {
        scrollTicking = true;
        window.requestAnimationFrame(updateScrollEffects);
      }
    }

    window.addEventListener('scroll', requestScrollUpdate, { passive: true });
    window.addEventListener('resize', requestScrollUpdate, { passive: true });
    updateScrollEffects();

    /* ----------------------------------------------------------------------
       4. MOBILE NAVIGATION DRAWER & SMOOTH ANCHOR SCROLLING
       ---------------------------------------------------------------------- */
    const menuToggle = document.getElementById('menu-toggle');
    const mobileMenu = document.getElementById('mobile-menu');
    const mobileMenuClose = document.getElementById('mobile-menu-close');

    function syncBodyScrollLock() {
      const anyOpen =
        (mobileMenu && mobileMenu.classList.contains('is-open')) ||
        (bookingDrawer && bookingDrawer.classList.contains('is-open')) ||
        (lightbox && lightbox.classList.contains('is-open'));
      document.body.classList.toggle('no-scroll', Boolean(anyOpen));
    }

    function openMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.add('is-open');
      mobileMenu.setAttribute('aria-hidden', 'false');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'true');
      syncBodyScrollLock();
    }

    function closeMobileMenu() {
      if (!mobileMenu) return;
      mobileMenu.classList.remove('is-open');
      mobileMenu.setAttribute('aria-hidden', 'true');
      if (menuToggle) menuToggle.setAttribute('aria-expanded', 'false');
      syncBodyScrollLock();
    }

    if (menuToggle) {
      menuToggle.addEventListener('click', function () {
        if (mobileMenu && mobileMenu.classList.contains('is-open')) {
          closeMobileMenu();
        } else {
          openMobileMenu();
        }
      });
    }

    if (mobileMenuClose) {
      mobileMenuClose.addEventListener('click', closeMobileMenu);
    }

    function smoothScrollToTarget(targetEl) {
      if (!targetEl) return;
      const headerHeight = siteHeader ? siteHeader.offsetHeight : 78;
      const rect = targetEl.getBoundingClientRect();
      const top = rect.top + (window.scrollY || window.pageYOffset) - headerHeight + 8;
      window.scrollTo({
        top: Math.max(0, top),
        behavior: prefersReducedMotion ? 'auto' : 'smooth'
      });
    }

    document.querySelectorAll('a[href^="#"]').forEach(function (anchor) {
      anchor.addEventListener('click', function (event) {
        const href = anchor.getAttribute('href');
        if (!href || href === '#') return;
        const target = document.querySelector(href);
        if (!target) return;
        event.preventDefault();
        closeMobileMenu();
        if (href === '#hero') {
          window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
        } else {
          smoothScrollToTarget(target);
        }
      });
    });

    const scrollToEnterBtn = document.getElementById('scroll-to-enter');
    if (scrollToEnterBtn) {
      scrollToEnterBtn.addEventListener('click', function () {
        smoothScrollToTarget(document.getElementById('philosophy'));
      });
    }

    const backToTopBtn = document.getElementById('back-to-top');
    if (backToTopBtn) {
      backToTopBtn.addEventListener('click', function () {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    /* ----------------------------------------------------------------------
       5. SCROLL REVEALS & ACTIVE NAV HIGHLIGHT
       ---------------------------------------------------------------------- */
    const revealItems = document.querySelectorAll('.reveal');
    if ('IntersectionObserver' in window && !prefersReducedMotion) {
      const revealObserver = new IntersectionObserver(
        function (entries, observer) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-visible');
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.04, rootMargin: '0px 0px 40px 0px' }
      );
      revealItems.forEach(function (el) {
        revealObserver.observe(el);
      });
    } else {
      revealItems.forEach(function (el) {
        el.classList.add('is-visible');
      });
    }

    const navLinks = document.querySelectorAll('.main-nav .nav-link');
    const trackedSections = document.querySelectorAll('#philosophy, #services, #rituals, #gallery, #visit');
    if ('IntersectionObserver' in window && navLinks.length && trackedSections.length) {
      const navObserver = new IntersectionObserver(
        function (entries) {
          entries.forEach(function (entry) {
            if (entry.isIntersecting) {
              const id = entry.target.id;
              navLinks.forEach(function (link) {
                link.classList.toggle('is-active', link.getAttribute('data-section') === id);
              });
            }
          });
        },
        { rootMargin: '-42% 0px -48% 0px', threshold: 0 }
      );
      trackedSections.forEach(function (sec) {
        navObserver.observe(sec);
      });
    }

    /* ----------------------------------------------------------------------
       6. SERVICE TABS, SLIDING INDICATOR & SPECIALTY CARD LINKS
       ---------------------------------------------------------------------- */
    const serviceTabs = Array.from(document.querySelectorAll('.service-tab'));
    const servicePanels = Array.from(document.querySelectorAll('.service-panel'));
    const tabIndicator = document.querySelector('.tab-indicator');

    function positionTabIndicator(activeTab) {
      if (!tabIndicator || !activeTab) return;
      tabIndicator.style.width = activeTab.offsetWidth + 'px';
      tabIndicator.style.transform = 'translateX(' + activeTab.offsetLeft + 'px)';
    }

    function activateTab(tabKey, moveFocus) {
      const targetTab = serviceTabs.find(function (t) {
        return t.getAttribute('data-tab') === tabKey;
      });
      if (!targetTab) return;

      serviceTabs.forEach(function (tab) {
        const isMatch = tab === targetTab;
        tab.classList.toggle('is-active', isMatch);
        tab.setAttribute('aria-selected', isMatch ? 'true' : 'false');
        tab.setAttribute('tabindex', isMatch ? '0' : '-1');
      });

      const targetPanelId = targetTab.getAttribute('aria-controls');
      servicePanels.forEach(function (panel) {
        const isMatch = panel.id === targetPanelId;
        if (isMatch) {
          panel.hidden = false;
          window.requestAnimationFrame(function () {
            panel.classList.add('is-active');
          });
        } else {
          panel.classList.remove('is-active');
          panel.hidden = true;
        }
      });

      positionTabIndicator(targetTab);
      if (moveFocus) targetTab.focus();
    }

    serviceTabs.forEach(function (tab, index) {
      tab.addEventListener('click', function () {
        activateTab(tab.getAttribute('data-tab'), false);
      });

      tab.addEventListener('keydown', function (event) {
        if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
          event.preventDefault();
          const dir = event.key === 'ArrowRight' ? 1 : -1;
          const nextIdx = (index + dir + serviceTabs.length) % serviceTabs.length;
          activateTab(serviceTabs[nextIdx].getAttribute('data-tab'), true);
        }
      });
    });

    document.querySelectorAll('.specialty-card[data-tab-target]').forEach(function (card) {
      card.addEventListener('click', function () {
        const targetKey = card.getAttribute('data-tab-target');
        activateTab(targetKey, false);
        smoothScrollToTarget(document.getElementById('service-menu-anchor'));
      });
    });

    const initialTab = serviceTabs.find(function (t) {
      return t.classList.contains('is-active');
    });
    if (initialTab) {
      positionTabIndicator(initialTab);
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          const currentActive = serviceTabs.find(function (t) {
            return t.classList.contains('is-active');
          });
          if (currentActive) positionTabIndicator(currentActive);
        });
      }
    }

    window.addEventListener('resize', function () {
      const currentActive = serviceTabs.find(function (t) {
        return t.classList.contains('is-active');
      });
      if (currentActive) positionTabIndicator(currentActive);
    });

    /* ----------------------------------------------------------------------
       7. GUEST REFLECTIONS (TESTIMONIAL SWITCHER)
       ---------------------------------------------------------------------- */
    const reviewSlides = Array.from(document.querySelectorAll('.review-slide'));
    const reviewDots = Array.from(document.querySelectorAll('.review-dot'));
    const reviewPrev = document.getElementById('review-prev');
    const reviewNext = document.getElementById('review-next');
    let activeReviewIndex = 0;

    function showReview(nextIndex) {
      if (!reviewSlides.length) return;
      const targetIndex = (nextIndex + reviewSlides.length) % reviewSlides.length;
      if (targetIndex === activeReviewIndex) return;

      reviewSlides.forEach(function (slide, idx) {
        const match = idx === targetIndex;
        if (match) {
          slide.hidden = false;
          window.requestAnimationFrame(function () {
            slide.classList.add('is-active');
          });
        } else {
          slide.classList.remove('is-active');
          slide.hidden = true;
        }
      });

      reviewDots.forEach(function (dot, idx) {
        const match = idx === targetIndex;
        dot.classList.toggle('is-active', match);
        dot.setAttribute('aria-selected', match ? 'true' : 'false');
      });

      activeReviewIndex = targetIndex;
    }

    if (reviewPrev) {
      reviewPrev.addEventListener('click', function () {
        showReview(activeReviewIndex - 1);
      });
    }
    if (reviewNext) {
      reviewNext.addEventListener('click', function () {
        showReview(activeReviewIndex + 1);
      });
    }
    reviewDots.forEach(function (dot, idx) {
      dot.addEventListener('click', function () {
        showReview(idx);
      });
    });

    /* ----------------------------------------------------------------------
       8. SLIDE-OVER BOOKING DRAWER & VALIDATION
       ---------------------------------------------------------------------- */
    const bookingDrawer = document.getElementById('booking-drawer');
    const bookingClose = document.getElementById('booking-close');
    const bookingForm = document.getElementById('booking-form');
    const bookingConfirmation = document.getElementById('booking-confirmation');
    const serviceSelect = document.getElementById('booking-service');
    const specialistSelect = document.getElementById('booking-specialist');
    const dateInput = document.getElementById('booking-date');
    const timeInput = document.getElementById('booking-time');
    const nameInput = document.getElementById('booking-name');
    const contactInput = document.getElementById('booking-contact');
    const notesInput = document.getElementById('booking-notes');
    const timePills = Array.from(document.querySelectorAll('.time-pill'));
    const errorDate = document.getElementById('error-date');
    const errorName = document.getElementById('error-name');
    const errorContact = document.getElementById('error-contact');
    const confirmRef = document.getElementById('confirm-ref');
    const confirmSummary = document.getElementById('confirm-summary');
    const bookingDoneBtn = document.getElementById('booking-done');
    const bookingAnotherBtn = document.getElementById('booking-another');

    function formatLocalISODate(dateObj) {
      const y = dateObj.getFullYear();
      const m = String(dateObj.getMonth() + 1).padStart(2, '0');
      const d = String(dateObj.getDate()).padStart(2, '0');
      return y + '-' + m + '-' + d;
    }

    function initDateInput() {
      if (!dateInput) return;
      const today = new Date();
      const tomorrow = new Date(today);
      tomorrow.setDate(today.getDate() + 1);
      dateInput.min = formatLocalISODate(today);
      if (!dateInput.value) {
        dateInput.value = formatLocalISODate(tomorrow);
      }
    }
    initDateInput();

    function clearBookingErrors() {
      if (errorDate) errorDate.textContent = '';
      if (errorName) errorName.textContent = '';
      if (errorContact) errorContact.textContent = '';
    }

    function resetBookingView() {
      if (bookingConfirmation) bookingConfirmation.hidden = true;
      if (bookingForm) bookingForm.hidden = false;
      clearBookingErrors();
    }

    function openBookingDrawer(preselectedService) {
      if (!bookingDrawer) return;
      closeMobileMenu();
      resetBookingView();

      if (preselectedService && serviceSelect) {
        const matchOption = Array.from(serviceSelect.options).find(function (opt) {
          return opt.value === preselectedService;
        });
        if (matchOption) {
          serviceSelect.value = matchOption.value;
        }
      }

      bookingDrawer.classList.add('is-open');
      bookingDrawer.setAttribute('aria-hidden', 'false');
      syncBodyScrollLock();

      window.setTimeout(function () {
        if (nameInput) nameInput.focus();
      }, 250);
    }

    function closeBookingDrawer() {
      if (!bookingDrawer) return;
      bookingDrawer.classList.remove('is-open');
      bookingDrawer.setAttribute('aria-hidden', 'true');
      syncBodyScrollLock();
    }

    document.querySelectorAll('[data-open-booking]').forEach(function (trigger) {
      trigger.addEventListener('click', function () {
        const serviceName = trigger.getAttribute('data-service') || '';
        openBookingDrawer(serviceName);
      });
    });

    if (bookingClose) {
      bookingClose.addEventListener('click', closeBookingDrawer);
    }

    if (bookingDrawer) {
      bookingDrawer.addEventListener('click', function (event) {
        if (event.target === bookingDrawer) {
          closeBookingDrawer();
        }
      });
    }

    timePills.forEach(function (pill) {
      pill.addEventListener('click', function () {
        timePills.forEach(function (p) {
          p.classList.remove('is-selected');
        });
        pill.classList.add('is-selected');
        if (timeInput) {
          timeInput.value = pill.getAttribute('data-time') || '12:30';
        }
      });
    });

    if (bookingForm) {
      bookingForm.addEventListener('submit', function (event) {
        event.preventDefault();
        clearBookingErrors();

        let isValid = true;
        const dateVal = dateInput ? dateInput.value.trim() : '';
        const nameVal = nameInput ? nameInput.value.trim() : '';
        const contactVal = contactInput ? contactInput.value.trim() : '';

        if (!dateVal) {
          if (errorDate) errorDate.textContent = 'Molimo izaberite datum.';
          isValid = false;
        }
        if (nameVal.length < 2) {
          if (errorName) errorName.textContent = 'Molimo unesite ime i prezime.';
          isValid = false;
        }
        if (contactVal.length < 5) {
          if (errorContact) errorContact.textContent = 'Molimo unesite ispravnu e-poštu ili telefon.';
          isValid = false;
        }

        if (!isValid) return;

        const refCode = 'SI-' + Math.floor(1000 + Math.random() * 9000);
        if (confirmRef) confirmRef.textContent = 'REF: ' + refCode;

        if (confirmSummary) {
          const rows = [
            { label: 'Tretman', value: serviceSelect ? serviceSelect.value : '' },
            { label: 'Stručnjak', value: specialistSelect ? specialistSelect.value : '' },
            { label: 'Datum i vreme', value: dateVal + ' u ' + (timeInput ? timeInput.value : '12:30') },
            { label: 'Klijent', value: nameVal },
            { label: 'Kontakt', value: contactVal }
          ];
          if (notesInput && notesInput.value.trim()) {
            rows.push({ label: 'Napomena', value: notesInput.value.trim() });
          }

          confirmSummary.innerHTML = '';
          rows.forEach(function (item) {
            const rowEl = document.createElement('div');
            rowEl.className = 'confirm-row';
            const dt = document.createElement('dt');
            dt.textContent = item.label;
            const dd = document.createElement('dd');
            dd.textContent = item.value;
            rowEl.appendChild(dt);
            rowEl.appendChild(dd);
            confirmSummary.appendChild(rowEl);
          });
        }

        bookingForm.hidden = true;
        if (bookingConfirmation) bookingConfirmation.hidden = false;
      });
    }

    if (bookingDoneBtn) {
      bookingDoneBtn.addEventListener('click', function () {
        closeBookingDrawer();
        window.setTimeout(resetBookingView, 350);
      });
    }

    if (bookingAnotherBtn) {
      bookingAnotherBtn.addEventListener('click', function () {
        resetBookingView();
      });
    }

    /* ----------------------------------------------------------------------
       9. LIGHTBOX MODAL
       ---------------------------------------------------------------------- */
    const lightbox = document.getElementById('lightbox');
    const lightboxImg = document.getElementById('lightbox-img');
    const lightboxCaption = document.getElementById('lightbox-caption');
    const lightboxClose = document.getElementById('lightbox-close');
    const lightboxPrev = document.getElementById('lightbox-prev');
    const lightboxNext = document.getElementById('lightbox-next');
    const galleryTiles = Array.from(document.querySelectorAll('.gallery-tile[data-src]'));
    let currentLightboxIndex = 0;

    function updateLightboxSlide(idx) {
      if (!galleryTiles.length || !lightboxImg) return;
      currentLightboxIndex = (idx + galleryTiles.length) % galleryTiles.length;
      const tile = galleryTiles[currentLightboxIndex];
      const imgChild = tile.querySelector('img');
      lightboxImg.src = tile.getAttribute('data-src') || '';
      lightboxImg.alt = imgChild ? imgChild.alt : '';
      if (lightboxCaption) {
        lightboxCaption.textContent = tile.getAttribute('data-caption') || '';
      }
    }

    function openLightbox(idx) {
      if (!lightbox) return;
      updateLightboxSlide(idx);
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      syncBodyScrollLock();
    }

    function closeLightbox() {
      if (!lightbox) return;
      lightbox.classList.remove('is-open');
      lightbox.setAttribute('aria-hidden', 'true');
      syncBodyScrollLock();
    }

    galleryTiles.forEach(function (tile, idx) {
      tile.addEventListener('click', function () {
        openLightbox(idx);
      });
    });

    if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
    if (lightboxPrev) {
      lightboxPrev.addEventListener('click', function () {
        updateLightboxSlide(currentLightboxIndex - 1);
      });
    }
    if (lightboxNext) {
      lightboxNext.addEventListener('click', function () {
        updateLightboxSlide(currentLightboxIndex + 1);
      });
    }
    if (lightbox) {
      lightbox.addEventListener('click', function (event) {
        if (event.target === lightbox) closeLightbox();
      });
    }

    /* ----------------------------------------------------------------------
       10. GLOBAL KEYBOARD SHORTCUTS (ESCAPE & LIGHTBOX ARROWS)
       ---------------------------------------------------------------------- */
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        if (lightbox && lightbox.classList.contains('is-open')) {
          closeLightbox();
        } else if (bookingDrawer && bookingDrawer.classList.contains('is-open')) {
          closeBookingDrawer();
        } else if (mobileMenu && mobileMenu.classList.contains('is-open')) {
          closeMobileMenu();
        }
      } else if (lightbox && lightbox.classList.contains('is-open')) {
        if (event.key === 'ArrowLeft') {
          updateLightboxSlide(currentLightboxIndex - 1);
        } else if (event.key === 'ArrowRight') {
          updateLightboxSlide(currentLightboxIndex + 1);
        }
      }
    });
  });
})();
