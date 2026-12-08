/**
 * 더폴 울산신정 미분양 모집 홈페이지 - 인터랙션 & 방문예약 스크립트
 * 분양상담문의: 052-257-7888
 */
(function () {
  'use strict';

  const CONFIG = {
    PHONE_DISPLAY: '052-257-7888',
    PHONE_RAW: '0522577888',
    SITE_NAME: '더폴 울산신정',
    /**
     * [선택 설정] 방문예약 데이터를 구글 시트(Apps Script), Formspree, Make, 또는 서버로 자동 전송하려면
     * 아래 WEBHOOK_URL 에 엔드포인트 주소를 입력하세요. 비워두면 브라우저 접수 확인 + 문자전송/전화연결로 동작합니다.
     */
    WEBHOOK_URL: ''
  };

  /* =========================================================================
     1. Header Scroll & Active GNB Tracking
     ========================================================================= */
  const header = document.getElementById('siteHeader');
  const gnbLinks = document.querySelectorAll('.gnb-nav a[href^="#"]');
  const sections = Array.from(gnbLinks)
    .map(link => document.querySelector(link.getAttribute('href')))
    .filter(Boolean);

  function onScroll() {
    const y = window.scrollY || window.pageYOffset;
    if (header) {
      if (y > 40) header.classList.add('scrolled');
      else header.classList.remove('scrolled');
    }

    const scrollPos = y + 140;
    let currentId = '';
    sections.forEach(sec => {
      if (scrollPos >= sec.offsetTop) {
        currentId = sec.id;
      }
    });
    gnbLinks.forEach(link => {
      link.classList.toggle('active', link.getAttribute('href') === '#' + currentId);
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* =========================================================================
     2. Mobile Drawer Navigation
     ========================================================================= */
  const drawer = document.getElementById('mobileDrawer');
  const openDrawerBtn = document.getElementById('mobileMenuOpen');
  const closeDrawerBtn = document.getElementById('mobileMenuClose');
  const drawerBackdrop = document.getElementById('mobileDrawerBackdrop');

  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('open', open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (openDrawerBtn) openDrawerBtn.addEventListener('click', () => setDrawer(true));
  if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', () => setDrawer(false));
  if (drawerBackdrop) drawerBackdrop.addEventListener('click', () => setDrawer(false));
  document.querySelectorAll('.mobile-drawer-links a, .mobile-drawer-cta a').forEach(a => {
    a.addEventListener('click', () => setDrawer(false));
  });

  /* =========================================================================
     3. Reusable Tab Groups ([data-tab-group])
     ========================================================================= */
  document.querySelectorAll('[data-tab-group]').forEach(group => {
    const buttons = group.querySelectorAll('.tab-btn[data-tab]');
    const panels = group.querySelectorAll('.tab-panel[data-panel]');

    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.getAttribute('data-tab');
        buttons.forEach(b => {
          const isActive = b === btn;
          b.classList.toggle('active', isActive);
          b.setAttribute('aria-selected', isActive ? 'true' : 'false');
        });
        panels.forEach(p => {
          p.classList.toggle('active', p.getAttribute('data-panel') === target);
        });
      });
    });
  });

  /* =========================================================================
     4. Image Lightbox Modal (Click to Zoom Floorplans & Maps)
     ========================================================================= */
  const lightbox = document.getElementById('lightboxModal');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxClose = document.getElementById('lightboxClose');

  function openLightbox(src, caption) {
    if (!lightbox || !lightboxImg) return;
    lightboxImg.src = src;
    lightboxImg.alt = caption || CONFIG.SITE_NAME;
    if (lightboxCaption) lightboxCaption.textContent = caption || '';
    lightbox.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('open');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.zoom-frame').forEach(frame => {
    frame.addEventListener('click', () => {
      const img = frame.querySelector('img');
      if (!img) return;
      const caption = frame.getAttribute('data-caption') || img.alt || '';
      openLightbox(img.src, caption);
    });
  });

  if (lightboxClose) lightboxClose.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', e => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  /* =========================================================================
     5. Privacy Policy Modal
     ========================================================================= */
  const privacyModal = document.getElementById('privacyModal');
  const privacyCloseBtns = document.querySelectorAll('[data-close-privacy]');

  document.querySelectorAll('.privacy-view-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      if (privacyModal) {
        privacyModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  privacyCloseBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      if (privacyModal) {
        privacyModal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  });

  if (privacyModal) {
    privacyModal.addEventListener('click', e => {
      if (e.target === privacyModal) {
        privacyModal.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }

  /* =========================================================================
     6. Phone Auto-Formatting & Default Date Setup
     ========================================================================= */
  function formatKoreanPhone(val) {
    const digits = val.replace(/\D/g, '').slice(0, 11);
    if (digits.length < 4) return digits;
    if (digits.length < 8) return digits.slice(0, 3) + '-' + digits.slice(3);
    return digits.slice(0, 3) + '-' + digits.slice(3, 7) + '-' + digits.slice(7);
  }

  document.querySelectorAll('input[type="tel"]').forEach(input => {
    input.addEventListener('input', e => {
      e.target.value = formatKoreanPhone(e.target.value);
    });
  });

  const todayISO = new Date(Date.now() - new Date().getTimezoneOffset() * 60000)
    .toISOString()
    .split('T')[0];

  document.querySelectorAll('input[type="date"]').forEach(input => {
    input.setAttribute('min', todayISO);
    if (!input.value) input.value = todayISO;
  });

  /* =========================================================================
     7. QR Code Helper, PC Tel/SMS Interceptor & Reservation Form Handling
     ========================================================================= */
  function isMobileDevice() {
    return /Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
  }

  // Ensure static sms: links use &body= on iOS (Safari / KakaoTalk / Naver in-app browsers)
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    document.querySelectorAll('a[href^="sms:"][href*="?body="]').forEach(a => {
      a.setAttribute('href', a.getAttribute('href').replace('?body=', '&body='));
    });
  }

  const copyToast = document.getElementById('copyToast');
  let toastTimer = null;
  function showToast(msg) {
    if (!copyToast) return;
    copyToast.textContent = msg;
    copyToast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => copyToast.classList.remove('show'), 2600);
  }

  async function copyText(text, successMsg) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(text);
      } else {
        const ta = document.createElement('textarea');
        ta.value = text;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      showToast(successMsg || '클립보드에 복사되었습니다.');
    } catch (_) {
      showToast('복사에 실패했습니다. 번호: ' + CONFIG.PHONE_DISPLAY);
    }
  }

  function renderQrSvg(containerEl, dataText) {
    if (!containerEl || typeof window.qrcode !== 'function') return;
    try {
      if (window.qrcode.stringToBytesFuncs && window.qrcode.stringToBytesFuncs['UTF-8']) {
        window.qrcode.stringToBytes = window.qrcode.stringToBytesFuncs['UTF-8'];
      }
      const qr = window.qrcode(0, 'M');
      qr.addData(dataText, 'Byte');
      qr.make();
      containerEl.innerHTML = qr.createSvgTag({ scalable: true, margin: 1 });
    } catch (err) {
      console.error('QR 생성 오류:', err);
      containerEl.textContent = CONFIG.PHONE_DISPLAY;
    }
  }

  function buildReservationPlainText(payload) {
    return [
      `[${CONFIG.SITE_NAME} 방문예약]`,
      `성명: ${payload.name}`,
      `연락처: ${payload.phone}`,
      payload.unitType ? `관심타입: ${payload.unitType}` : null,
      payload.visitDate ? `방문일시: ${payload.visitDate} ${payload.visitTime || ''}`.trim() : null,
      payload.memo ? `문의: ${payload.memo}` : null
    ].filter(Boolean).join('\n');
  }

  function buildSmsHref(payload) {
    const body = encodeURIComponent(buildReservationPlainText(payload));
    const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent);
    return `sms:${CONFIG.PHONE_DISPLAY}${isIOS ? '&' : '?'}body=${body}`;
  }

  /* --- A. PC Quick QR Connect Modal --- */
  const qrConnectModal = document.getElementById('qrConnectModal');
  const quickQrSvg = document.getElementById('quickQrSvg');
  const quickQrTitle = document.getElementById('quickQrTitle');
  const quickQrDesc = document.getElementById('quickQrDesc');
  const quickModeBtns = document.querySelectorAll('[data-quick-qr]');
  const quickCopyPhoneBtn = document.getElementById('quickCopyPhoneBtn');
  const quickGoReserveBtn = document.getElementById('quickGoReserveBtn');
  const openQrQuickBtn = document.getElementById('openQrQuickBtn');

  let currentQuickSmsBody = `[${CONFIG.SITE_NAME}] 잔여세대 및 모델하우스 방문상담 문의드립니다.`;

  function setQuickQrMode(mode) {
    quickModeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-quick-qr') === mode));
    if (mode === 'sms') {
      renderQrSvg(quickQrSvg, `SMSTO:${CONFIG.PHONE_RAW}:${currentQuickSmsBody}`);
      if (quickQrTitle) quickQrTitle.textContent = '카메라로 스캔 → 담당자에게 바로 문자 문의';
      if (quickQrDesc) quickQrDesc.textContent = `아이폰·갤럭시 카메라로 비추면 ${CONFIG.PHONE_DISPLAY} 문자 작성 화면이 바로 열립니다.`;
    } else {
      renderQrSvg(quickQrSvg, `tel:${CONFIG.PHONE_DISPLAY}`);
      if (quickQrTitle) quickQrTitle.textContent = `카메라로 스캔 → ${CONFIG.PHONE_DISPLAY} 바로 통화`;
      if (quickQrDesc) quickQrDesc.textContent = '아이폰·갤럭시 기본 카메라로 비추면 전화 걸기 화면이 즉시 열립니다.';
    }
  }

  function openQrConnectModal(mode, customSmsBody) {
    if (!qrConnectModal) return;
    currentQuickSmsBody = customSmsBody || `[${CONFIG.SITE_NAME}] 잔여세대 및 모델하우스 방문상담 문의드립니다.`;
    setQuickQrMode(mode || 'tel');
    qrConnectModal.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeQrConnectModal() {
    if (!qrConnectModal) return;
    qrConnectModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  quickModeBtns.forEach(btn => {
    btn.addEventListener('click', () => setQuickQrMode(btn.getAttribute('data-quick-qr')));
  });

  document.querySelectorAll('[data-close-qr]').forEach(btn => {
    btn.addEventListener('click', closeQrConnectModal);
  });

  if (qrConnectModal) {
    qrConnectModal.addEventListener('click', e => {
      if (e.target === qrConnectModal) closeQrConnectModal();
    });
  }

  if (quickCopyPhoneBtn) {
    quickCopyPhoneBtn.addEventListener('click', () => {
      copyText(CONFIG.PHONE_DISPLAY, `상담번호 ${CONFIG.PHONE_DISPLAY} 가 복사되었습니다.`);
    });
  }

  if (quickGoReserveBtn) {
    quickGoReserveBtn.addEventListener('click', e => {
      e.preventDefault();
      closeQrConnectModal();
      scrollToSection('#reserve');
    });
  }

  /* Accurate anchor scroll helper (prevents lazy-image layout shift & modal overflow lock) */
  function scrollToSection(hash) {
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;

    // Make sure overlays/drawers don't lock scroll
    document.body.style.overflow = '';
    document.querySelectorAll('.reveal').forEach(el => el.classList.add('visible'));

    const doScroll = behavior => {
      const headerOffset = hash === '#top' ? 0 : 76;
      const top = hash === '#top' ? 0 : Math.max(0, target.getBoundingClientRect().top + window.scrollY - headerOffset);
      window.scrollTo({ top, behavior });
    };

    doScroll('smooth');
    // Second alignment check after smooth scroll & image decode settle
    setTimeout(() => {
      const headerOffset = hash === '#top' ? 0 : 76;
      const diff = Math.abs(target.getBoundingClientRect().top - headerOffset);
      if (hash !== '#top' && diff > 40) {
        doScroll('auto');
      }
      if (hash === '#reserve') {
        const nameInput = document.getElementById('mainName');
        if (nameInput) nameInput.focus({ preventScroll: true });
      }
    }, 450);
  }

  document.addEventListener('click', e => {
    const anchor = e.target.closest('a[href^="#"]');
    if (!anchor) return;
    const hash = anchor.getAttribute('href');
    if (!hash || hash === '#' || anchor.id === 'quickGoReserveBtn') return;
    if (!document.querySelector(hash)) return;
    e.preventDefault();
    setDrawer(false);
    closeQrConnectModal();
    closeConfirmModal();
    scrollToSection(hash);
  });

  if (openQrQuickBtn) {
    openQrQuickBtn.addEventListener('click', () => openQrConnectModal('tel'));
  }

  // Intercept tel: / sms: links on PC browsers so users get instant QR code instead of broken OS prompt
  document.addEventListener('click', e => {
    if (isMobileDevice()) return;
    const link = e.target.closest('a[href^="tel:"], a[href^="sms:"]');
    if (!link) return;
    // Allow confirmation modal's mobile buttons only if ever explicitly shown
    const href = link.getAttribute('href') || '';
    e.preventDefault();
    if (href.startsWith('sms:')) {
      const m = href.match(/[?&]body=([^&]+)/);
      const decodedBody = m ? decodeURIComponent(m[1]) : '';
      openQrConnectModal('sms', decodedBody);
    } else {
      openQrConnectModal('tel');
    }
  });

  /* --- B. Reservation Confirmation Modal (PC QR + Mobile Direct) --- */
  const confirmModal = document.getElementById('confirmModal');
  const confirmSubtitle = document.getElementById('confirmSubtitle');
  const confirmSummary = document.getElementById('confirmSummary');
  const confirmQrSection = document.getElementById('confirmQrSection');
  const confirmQrSvg = document.getElementById('confirmQrSvg');
  const confirmQrTitle = document.getElementById('confirmQrTitle');
  const confirmQrDesc = document.getElementById('confirmQrDesc');
  const confirmQrModeBtns = document.querySelectorAll('[data-confirm-qr]');
  const confirmMobileActions = document.getElementById('confirmMobileActions');
  const confirmCopyBtn = document.getElementById('confirmCopyBtn');
  const confirmSmsBtn = document.getElementById('confirmSmsBtn');
  const confirmCloseBtns = document.querySelectorAll('[data-close-confirm]');

  let lastReservationText = '';

  function setConfirmQrMode(mode) {
    confirmQrModeBtns.forEach(b => b.classList.toggle('active', b.getAttribute('data-confirm-qr') === mode));
    if (mode === 'tel') {
      renderQrSvg(confirmQrSvg, `tel:${CONFIG.PHONE_DISPLAY}`);
      if (confirmQrTitle) confirmQrTitle.textContent = `스마트폰 스캔 → ${CONFIG.PHONE_DISPLAY} 바로 통화`;
      if (confirmQrDesc) confirmQrDesc.textContent = '카메라로 QR코드를 비추면 담당자에게 바로 전화가 연결됩니다.';
    } else {
      renderQrSvg(confirmQrSvg, `SMSTO:${CONFIG.PHONE_RAW}:${lastReservationText}`);
      if (confirmQrTitle) confirmQrTitle.textContent = '스마트폰 스캔 → 예약내용 자동 문자 전송';
      if (confirmQrDesc) confirmQrDesc.textContent = '카메라로 QR코드를 비추면 방금 입력하신 내용이 채워진 문자 화면이 열립니다.';
    }
  }

  confirmQrModeBtns.forEach(btn => {
    btn.addEventListener('click', () => setConfirmQrMode(btn.getAttribute('data-confirm-qr')));
  });

  if (confirmCopyBtn) {
    confirmCopyBtn.addEventListener('click', () => {
      const fullCopy = `${lastReservationText}\n담당자 연락처: ${CONFIG.PHONE_DISPLAY}`;
      copyText(fullCopy, `접수내용과 상담번호(${CONFIG.PHONE_DISPLAY})가 복사되었습니다.`);
    });
  }

  function closeConfirmModal() {
    if (!confirmModal) return;
    confirmModal.classList.remove('open');
    document.body.style.overflow = '';
  }

  confirmCloseBtns.forEach(btn => btn.addEventListener('click', closeConfirmModal));
  if (confirmModal) {
    confirmModal.addEventListener('click', e => {
      if (e.target === confirmModal) closeConfirmModal();
    });
  }

  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      closeLightbox();
      closeConfirmModal();
      closeQrConnectModal();
      if (privacyModal) {
        privacyModal.classList.remove('open');
        document.body.style.overflow = '';
      }
      setDrawer(false);
    }
  });

  document.querySelectorAll('form[data-reserve-form]').forEach(form => {
    form.addEventListener('submit', async e => {
      e.preventDefault();

      const nameEl = form.querySelector('[name="name"]');
      const phoneEl = form.querySelector('[name="phone"]');
      const unitEl = form.querySelector('[name="unitType"]');
      const dateEl = form.querySelector('[name="visitDate"]');
      const timeEl = form.querySelector('[name="visitTime"]');
      const memoEl = form.querySelector('[name="memo"]');
      const agreeEl = form.querySelector('[name="agree"]');

      const name = (nameEl?.value || '').trim();
      const phone = (phoneEl?.value || '').trim();

      if (!name) {
        alert('성명을 입력해 주세요.');
        nameEl?.focus();
        return;
      }

      if (phone.replace(/\D/g, '').length < 10) {
        alert('올바른 연락처를 입력해 주세요. (예: 010-1234-5678)');
        phoneEl?.focus();
        return;
      }

      if (agreeEl && !agreeEl.checked) {
        alert('개인정보 수집 및 이용에 동의해 주세요.');
        agreeEl.focus();
        return;
      }

      const payload = {
        site: CONFIG.SITE_NAME,
        formId: form.id || 'reserve',
        name,
        phone,
        unitType: unitEl?.value || '상담 후 결정',
        visitDate: dateEl?.value || '',
        visitTime: timeEl?.value || '',
        memo: (memoEl?.value || '').trim(),
        createdAt: new Date().toLocaleString('ko-KR')
      };

      // Optional Webhook submission (Google Apps Script / Formspree 호환, 브라우저 개인정보 저장 안 함)
      if (CONFIG.WEBHOOK_URL) {
        try {
          const isGas = CONFIG.WEBHOOK_URL.includes('script.google.com');
          await fetch(CONFIG.WEBHOOK_URL, {
            method: 'POST',
            mode: isGas ? 'no-cors' : 'cors',
            headers: { 'Content-Type': isGas ? 'text/plain;charset=utf-8' : 'application/json' },
            body: JSON.stringify(payload)
          });
        } catch (err) {
          console.warn('Webhook 전송 오류:', err);
        }
      }

      lastReservationText = buildReservationPlainText(payload);

      // Render confirmation modal
      if (confirmSummary) {
        confirmSummary.innerHTML = `
          <div><strong>성명:</strong> ${escapeHtml(payload.name)}</div>
          <div><strong>연락처:</strong> ${escapeHtml(payload.phone)}</div>
          <div><strong>관심타입:</strong> ${escapeHtml(payload.unitType)}</div>
          ${payload.visitDate ? `<div><strong>방문예약일시:</strong> ${escapeHtml(payload.visitDate)} ${escapeHtml(payload.visitTime)}</div>` : ''}
          ${payload.memo ? `<div><strong>문의사항:</strong> ${escapeHtml(payload.memo)}</div>` : ''}
        `;
      }
      if (confirmSmsBtn) {
        confirmSmsBtn.href = buildSmsHref(payload);
      }

      const mobile = isMobileDevice();
      if (confirmQrSection) confirmQrSection.style.display = mobile ? 'none' : 'block';
      if (confirmMobileActions) confirmMobileActions.style.display = mobile ? 'flex' : 'none';
      if (confirmCopyBtn) confirmCopyBtn.style.display = mobile ? 'none' : 'inline-flex';
      if (confirmSubtitle) {
        confirmSubtitle.innerHTML = mobile
          ? `더 빠른 예약 확정 및 잔여 동·호수 안내를 원하시면<br />아래 버튼으로 담당자(<strong>${CONFIG.PHONE_DISPLAY}</strong>)에게 바로 문자 전송 또는 전화 연결이 가능합니다.`
          : `PC에서는 스마트폰 카메라로 아래 <strong>QR코드</strong>를 비추시면<br />담당자(<strong>${CONFIG.PHONE_DISPLAY}</strong>)에게 예약내용 문자 전송 또는 바로 통화가 가능합니다.`;
      }
      if (!mobile) {
        setConfirmQrMode('tel');
      }

      form.reset();
      if (dateEl) dateEl.value = todayISO;

      if (confirmModal) {
        confirmModal.classList.add('open');
        document.body.style.overflow = 'hidden';
      }
    });
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  /* =========================================================================
     8. Quick "Scroll to Top" & Scroll Reveal
     ========================================================================= */
  const topBtn = document.getElementById('scrollTopBtn');
  if (topBtn) {
    topBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  const revealEls = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !window.location.hash) {
    document.documentElement.classList.add('js-reveal-ready');
    const observer = new IntersectionObserver(
      entries => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -20px 0px' }
    );
    revealEls.forEach(el => {
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight) {
        el.classList.add('visible');
      } else {
        observer.observe(el);
      }
    });
  } else {
    revealEls.forEach(el => el.classList.add('visible'));
  }
  /* =========================================================================
     9. Promo Video Custom End-Card (YouTube IFrame API)
     ========================================================================= */
  const videoIframe = document.getElementById('promoVideoIframe');
  const videoEndOverlay = document.getElementById('videoEndOverlay');
  const replayPromoBtn = document.getElementById('replayPromoBtn');
  let ytPlayer = null;

  function initPromoYouTubePlayer() {
    if (!videoIframe || !window.YT || !window.YT.Player) return;
    ytPlayer = new window.YT.Player('promoVideoIframe', {
      events: {
        onStateChange: function (event) {
          if (!videoEndOverlay) return;
          if (event.data === window.YT.PlayerState.ENDED) {
            videoEndOverlay.classList.add('show');
            videoEndOverlay.setAttribute('aria-hidden', 'false');
          } else if (event.data === window.YT.PlayerState.PLAYING) {
            videoEndOverlay.classList.remove('show');
            videoEndOverlay.setAttribute('aria-hidden', 'true');
          }
        }
      }
    });
  }

  if (videoIframe) {
    if (window.location.protocol === 'http:' || window.location.protocol === 'https:') {
      try {
        const ytUrl = new URL(videoIframe.src);
        if (!ytUrl.searchParams.has('origin')) {
          ytUrl.searchParams.set('origin', window.location.origin);
          videoIframe.src = ytUrl.toString();
        }
      } catch (e) { /* ignore */ }
    }
    const prevReady = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = function () {
      if (typeof prevReady === 'function') prevReady();
      initPromoYouTubePlayer();
    };
    const ytScript = document.createElement('script');
    ytScript.src = 'https://www.youtube.com/iframe_api';
    document.head.appendChild(ytScript);
  }

  if (replayPromoBtn) {
    replayPromoBtn.addEventListener('click', () => {
      if (videoEndOverlay) {
        videoEndOverlay.classList.remove('show');
        videoEndOverlay.setAttribute('aria-hidden', 'true');
      }
      if (ytPlayer && typeof ytPlayer.seekTo === 'function') {
        ytPlayer.seekTo(0);
        ytPlayer.playVideo();
      } else if (videoIframe) {
        videoIframe.src = videoIframe.src;
      }
    });
  }
})();
