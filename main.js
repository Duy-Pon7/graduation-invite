const FORM_ENDPOINT = 'https://script.google.com/macros/s/AKfycbwBh7LuwcTsibIQbIoo-1OYhcdzFeoR8COPFuiNkTeBgOI98FDfMWcdipnNgDS9shEcvw/exec';
const RSVP_STORAGE_KEY = 'khanhvan_rsvp_v1';

function initRsvpForm() {
  const form = document.getElementById('rsvp-form');
  const confirmedPanel = document.getElementById('rsvp-confirmed');
  const confirmedName = document.getElementById('rsvp-confirmed-name');
  const confirmedChoice = document.getElementById('rsvp-confirmed-choice');
  const confirmedMessage = document.getElementById('rsvp-confirmed-message');
  const editBtn = document.getElementById('rsvp-edit-btn');
  const errorEl = document.getElementById('rsvp-error');
  const submitBtn = document.getElementById('rsvp-submit');
  const nameInput = document.getElementById('rsvp-name');
  const messageInput = document.getElementById('rsvp-message');
  const radioCards = document.querySelectorAll('.rsvp-radio-card');
  const radioInputs = document.querySelectorAll('input[name="attending"]');

  if (!form || !submitBtn || !confirmedPanel) {
    return;
  }

  function syncRadioCards() {
    radioCards.forEach((card) => {
      const input = card.querySelector('input[type="radio"]');
      card.classList.toggle('is-selected', Boolean(input && input.checked));
    });
  }

  radioInputs.forEach((input) => {
    input.addEventListener('change', syncRadioCards);
  });

  function showError(msg) {
    if (!errorEl) return;
    errorEl.textContent = msg;
    errorEl.hidden = false;
  }

  function clearError() {
    if (!errorEl) return;
    errorEl.textContent = '';
    errorEl.hidden = true;
  }

  function showConfirmed(data) {
    if (confirmedName) confirmedName.textContent = data.name || '';
    if (confirmedChoice) confirmedChoice.textContent = data.attending || '';
    if (confirmedMessage) {
      if (data.message) {
        confirmedMessage.textContent = data.message;
        confirmedMessage.hidden = false;
      } else {
        confirmedMessage.textContent = '';
        confirmedMessage.hidden = true;
      }
    }
    form.hidden = true;
    confirmedPanel.hidden = false;
    clearError();
  }

  function prefillForm(data) {
    if (!data) return;
    if (nameInput && typeof data.name === 'string') nameInput.value = data.name;
    if (messageInput && typeof data.message === 'string') messageInput.value = data.message;
    radioInputs.forEach((input) => {
      input.checked = input.value === data.attending;
    });
    syncRadioCards();
  }

  let savedData = null;
  try {
    const raw = localStorage.getItem(RSVP_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && parsed.name && parsed.attending) {
        savedData = parsed;
        prefillForm(savedData);
        showConfirmed(savedData);
      }
    }
  } catch {
    // Ignore storage access or parse errors
  }

  if (editBtn) {
    editBtn.addEventListener('click', () => {
      confirmedPanel.hidden = true;
      form.hidden = false;
      if (savedData) {
        prefillForm(savedData);
      }
      if (nameInput) nameInput.focus();
    });
  }

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    clearError();

    const name = nameInput ? nameInput.value.trim() : '';
    const checkedRadio = form.querySelector('input[name="attending"]:checked');
    const attending = checkedRadio ? checkedRadio.value : '';
    const message = messageInput ? messageInput.value.trim() : '';
    const websiteField = form.querySelector('input[name="website"]');
    const website = websiteField ? websiteField.value : '';

    if (!name) {
      showError('Bạn chưa nhập tên nè! Vui lòng điền tên của bạn trước khi gửi nhé.');
      if (nameInput) nameInput.focus();
      return;
    }

    if (!attending) {
      showError('Bạn có tham dự được không? Vui lòng chọn 1 trong 2 ô phía trên nhé.');
      if (radioInputs[0]) radioInputs[0].focus();
      return;
    }

    submitBtn.disabled = true;
    const originalLabel = submitBtn.textContent;
    submitBtn.textContent = 'Đang gửi...';

    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 15000);

    try {
      const res = await fetch(FORM_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify({ name, attending, message, website }),
        signal: controller.signal,
      });

      let data = null;
      try {
        data = await res.json();
      } catch {
        data = null;
      }

      if (!res.ok || !data || data.ok !== true) {
        throw new Error('Server response did not confirm success');
      }

      savedData = { name, attending, message };
      try {
        localStorage.setItem(RSVP_STORAGE_KEY, JSON.stringify(savedData));
      } catch {
        // Ignore storage write errors
      }

      submitBtn.textContent = originalLabel;
      submitBtn.disabled = false;
      showConfirmed(savedData);
    } catch {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
      showError(
        'Chưa gửi được phản hồi (lỗi mạng hoặc chưa cấu hình endpoint). Nội dung bạn nhập vẫn còn nguyên, vui lòng bấm gửi thử lại nhé!'
      );
    } finally {
      clearTimeout(timeoutId);
    }
  });
}

document.addEventListener('DOMContentLoaded', () => {
  // Always initialize RSVP form regardless of animation/reduced-motion state
  initRsvpForm();

  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') {
    return;
  }

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReducedMotion) {
    return;
  }

  gsap.registerPlugin(ScrollTrigger);

  const EASE = 'power3.out';
  const DURATION = 0.7;
  const TRIGGER_START = 'top 65%';

  const segmenter =
    typeof Intl !== 'undefined' && typeof Intl.Segmenter === 'function'
      ? new Intl.Segmenter('vi', { granularity: 'grapheme' })
      : null;

  function splitGraphemes(text) {
    if (segmenter) {
      return Array.from(segmenter.segment(text), (item) => item.segment);
    }
    return Array.from(text);
  }

  function prepareTypewriter(element) {
    if (!element) {
      return [];
    }

    if (element.dataset.typeReady === '1') {
      const existing = Array.from(element.querySelectorAll('.type-char'));
      gsap.set(existing, { opacity: 0 });
      return existing;
    }

    const fragment = document.createDocumentFragment();
    const chars = [];

    function walkNodes(parent, target) {
      for (const node of Array.from(parent.childNodes)) {
        if (node.nodeType === Node.TEXT_NODE) {
          const graphemes = splitGraphemes(node.textContent);
          for (const ch of graphemes) {
            const span = document.createElement('span');
            span.className = 'type-char';
            span.textContent = ch;
            target.appendChild(span);
            chars.push(span);
          }
        } else if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName === 'BR') {
            target.appendChild(document.createElement('br'));
          } else {
            const clone = document.createElement(node.tagName.toLowerCase());
            for (const attr of Array.from(node.attributes)) {
              clone.setAttribute(attr.name, attr.value);
            }
            walkNodes(node, clone);
            target.appendChild(clone);
          }
        }
      }
    }

    walkNodes(element, fragment);

    element.textContent = '';
    element.appendChild(fragment);
    element.dataset.typeReady = '1';
    gsap.set(chars, { opacity: 0 });
    return chars;
  }

  function prepareSvgTypewriter(textPathEl) {
    if (!textPathEl) {
      return [];
    }

    if (textPathEl.dataset.typeReady === '1') {
      const existing = Array.from(textPathEl.querySelectorAll('.svg-type-char'));
      gsap.set(existing, { opacity: 0 });
      return existing;
    }

    const SVG_NS = 'http://www.w3.org/2000/svg';
    const rawText = textPathEl.textContent;
    const graphemes = splitGraphemes(rawText);
    const tspans = [];

    textPathEl.textContent = '';
    for (const ch of graphemes) {
      const tspan = document.createElementNS(SVG_NS, 'tspan');
      tspan.setAttribute('class', 'svg-type-char');
      tspan.textContent = ch;
      textPathEl.appendChild(tspan);
      tspans.push(tspan);
    }

    textPathEl.dataset.typeReady = '1';
    gsap.set(tspans, { opacity: 0 });
    return tspans;
  }

  function createCaretController() {
    let activeSpan = null;
    return {
      moveTo(span) {
        if (activeSpan && activeSpan !== span) {
          activeSpan.classList.remove('is-caret');
        }
        activeSpan = span;
        if (activeSpan) {
          activeSpan.classList.add('is-caret');
        }
      },
      clear() {
        if (activeSpan) {
          activeSpan.classList.remove('is-caret');
          activeSpan = null;
        }
      },
    };
  }

  function addTypingToTimeline(tl, chars, { charDuration = 0.025, position = '>', caret }) {
    if (!chars.length) {
      return;
    }

    tl.to(
      chars,
      {
        opacity: 1,
        duration: 0.01,
        ease: 'none',
        stagger: {
          each: charDuration,
          onStart() {
            if (caret) {
              caret.moveTo(this.targets()[0]);
            }
          },
        },
      },
      position
    );
  }

  const mm = gsap.matchMedia();

  // =========================================
  // DESKTOP (>= 900px) — Original 16:9 Timelines
  // =========================================
  mm.add('(min-width: 900px)', () => {
    // Section 1: Cover (plays on load)
    const coverCaret = createCaretController();
    const coverMetaChars = prepareTypewriter(document.querySelector('.cover-meta'));
    const coverEyebrowChars = prepareTypewriter(document.querySelector('.cover-eyebrow'));
    const coverTitleChars = prepareTypewriter(document.querySelector('.cover-title'));
    const coverSignoffChars = prepareTypewriter(document.querySelector('.cover-signoff'));

    const coverTl = gsap.timeline({
      onComplete: () => {
        gsap.delayedCall(0.15, () => coverCaret.clear());
      },
    });

    coverTl.fromTo(
      '.cover-bg',
      { opacity: 0, scale: 1.08 },
      { opacity: 1, scale: 1, duration: 0.85, ease: EASE },
      0
    );

    coverTl.fromTo(
      '.cover-silk--bottom',
      { opacity: 0, x: -32, y: 20 },
      { opacity: 0.92, x: 0, y: 0, duration: 0.8, ease: EASE },
      0.2
    );

    addTypingToTimeline(coverTl, coverMetaChars, {
      charDuration: 0.026,
      position: 0.25,
      caret: coverCaret,
    });
    addTypingToTimeline(coverTl, coverEyebrowChars, {
      charDuration: 0.024,
      position: '+=0.08',
      caret: coverCaret,
    });
    addTypingToTimeline(coverTl, coverTitleChars, {
      charDuration: 0.032,
      position: '+=0.06',
      caret: coverCaret,
    });
    addTypingToTimeline(coverTl, coverSignoffChars, {
      charDuration: 0.028,
      position: '+=0.08',
      caret: coverCaret,
    });

    // Subtle silk parallax on scroll (<= 40px amplitude on outer wrapper)
    gsap.to('.cover-silk-wrap--bottom', {
      y: 30,
      ease: 'none',
      scrollTrigger: {
        trigger: '.section-cover',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      },
    });

    // Section 2: Lời mời (scroll-triggered)
    const inviteCaret = createCaretController();
    const inviteHeadingChars = prepareTypewriter(document.querySelector('.invite-heading'));
    const inviteBodyNodes = document.querySelectorAll('.invite-body');
    const inviteBody1Chars = prepareTypewriter(inviteBodyNodes[0]);
    const inviteBody2Chars = prepareTypewriter(inviteBodyNodes[1]);

    const inviteTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-invite',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => inviteCaret.clear());
      },
    });

    inviteTl.from('.js-m-invite-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    inviteTl.from(
      '.js-m-invite-deco',
      { opacity: 0, y: 18, duration: DURATION, stagger: 0.1, ease: EASE },
      0.08
    );

    inviteTl.from(
      '.invite-letter-wrap',
      { opacity: 0, y: 24, scale: 0.96, duration: DURATION, ease: EASE },
      0.12
    );

    inviteTl.from(
      '.js-invite-avatar',
      { opacity: 0, scale: 0.86, y: 24, duration: 0.65, ease: EASE },
      0.18
    );

    addTypingToTimeline(inviteTl, inviteHeadingChars, {
      charDuration: 0.034,
      position: 0.45,
      caret: inviteCaret,
    });
    addTypingToTimeline(inviteTl, inviteBody1Chars, {
      charDuration: 0.017,
      position: '+=0.08',
      caret: inviteCaret,
    });
    addTypingToTimeline(inviteTl, inviteBody2Chars, {
      charDuration: 0.015,
      position: '+=0.1',
      caret: inviteCaret,
    });

    inviteTl.from(
      '.js-invite-confetti',
      { opacity: 0, scale: 0.72, y: 28, rotation: -12, duration: DURATION, ease: EASE },
      '-=0.4'
    );

    // Section 3: Thời gian & Địa điểm (scroll-triggered)
    const scheduleCaret = createCaretController();
    const scheduleDateChars = prepareTypewriter(document.querySelector('.schedule-date'));
    const scheduleTimeChars = prepareTypewriter(document.querySelector('.schedule-time'));
    const scheduleVenueChars = prepareTypewriter(document.querySelector('.schedule-venue'));

    const ringPath = document.querySelector('.js-ring-path');
    if (ringPath && typeof ringPath.getTotalLength === 'function') {
      const ringLength = ringPath.getTotalLength();
      gsap.set(ringPath, {
        strokeDasharray: ringLength,
        strokeDashoffset: ringLength,
      });
    }

    const scheduleTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-schedule',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => scheduleCaret.clear());
      },
    });

    scheduleTl.from('.js-m-schedule-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);

    scheduleTl.from(
      '.js-d-cal-card',
      { opacity: 0, y: 26, scale: 0.96, duration: DURATION, ease: EASE },
      0.08
    );

    if (ringPath) {
      scheduleTl.to(
        ringPath,
        { strokeDashoffset: 0, duration: 0.85, ease: EASE },
        0.25
      );
    }

    addTypingToTimeline(scheduleTl, scheduleDateChars, {
      charDuration: 0.03,
      position: 0.8,
      caret: scheduleCaret,
    });
    addTypingToTimeline(scheduleTl, scheduleTimeChars, {
      charDuration: 0.03,
      position: '+=0.08',
      caret: scheduleCaret,
    });
    addTypingToTimeline(scheduleTl, scheduleVenueChars, {
      charDuration: 0.026,
      position: '+=0.08',
      caret: scheduleCaret,
    });

    scheduleTl.from(
      '.js-schedule-person',
      { opacity: 0, y: 36, scale: 0.98, duration: 0.75, ease: EASE },
      '-=0.55'
    );

    // Section 4: Bản đồ & Điểm hẹn (scroll-triggered)
    const mapCaret = createCaretController();
    const mapHeadingChars = prepareTypewriter(document.querySelector('.map-note-heading'));
    const mapItemCharGroups = Array.from(document.querySelectorAll('.map-note-item')).map((el) =>
      prepareTypewriter(el)
    );
    const mapContactChars = prepareTypewriter(document.querySelector('.map-contact-text'));
    const mapClosingChars = prepareTypewriter(document.querySelector('.map-note-closing'));

    const mapTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-map',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mapCaret.clear());
      },
    });

    mapTl.from('.js-m-map-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mapTl.from('.js-map-deco', { opacity: 0, y: 16, duration: DURATION, stagger: 0.1, ease: EASE }, 0.06);
    mapTl.from('.js-map-stamp', { opacity: 0, scale: 0.88, duration: DURATION, ease: EASE }, 0.1);
    mapTl.from('.js-map-frame', { opacity: 0, y: 28, scale: 0.97, duration: DURATION, ease: EASE }, 0.14);
    mapTl.from('.js-map-note', { opacity: 0, y: 26, scale: 0.96, duration: DURATION, ease: EASE }, 0.24);

    addTypingToTimeline(mapTl, mapHeadingChars, {
      charDuration: 0.024,
      position: 0.45,
      caret: mapCaret,
    });
    mapTl.from('.js-map-signpost', { opacity: 0, scale: 0.65, y: 8, duration: 0.45, ease: EASE }, '-=0.1');
    mapItemCharGroups.forEach((chars) => {
      addTypingToTimeline(mapTl, chars, {
        charDuration: 0.011,
        position: '+=0.04',
        caret: mapCaret,
      });
    });
    addTypingToTimeline(mapTl, mapContactChars, {
      charDuration: 0.02,
      position: '+=0.06',
      caret: mapCaret,
    });
    mapTl.from('.js-map-phone', { opacity: 0, scale: 0.65, rotation: -18, duration: 0.45, ease: EASE }, '-=0.05');
    addTypingToTimeline(mapTl, mapClosingChars, {
      charDuration: 0.02,
      position: '+=0.06',
      caret: mapCaret,
    });

    // Section 5: Lưu ý nhỏ & Polaroids (scroll-triggered)
    const noteCaret = createCaretController();
    const noteHeadingChars = prepareTypewriter(document.querySelector('.note-card-heading'));
    const noteBodyChars = prepareTypewriter(document.querySelector('.note-card-body'));
    const noteClosingChars = prepareTypewriter(document.querySelector('.note-card-closing'));

    const noteTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-note',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => noteCaret.clear());
      },
    });

    noteTl.from('.js-m-note-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    noteTl.from('.js-note-deco', { opacity: 0, y: 14, duration: DURATION, ease: EASE }, 0.06);
    noteTl.from('.js-note-card', { opacity: 0, y: 26, scale: 0.96, duration: DURATION, ease: EASE }, 0.12);
    noteTl.from(
      '.js-note-stamp',
      { opacity: 0, scale: 0.86, duration: DURATION, stagger: 0.12, ease: EASE },
      0.16
    );
    noteTl.from(
      '.js-note-polaroid',
      { opacity: 0, y: 32, scale: 0.92, duration: DURATION, stagger: 0.15, ease: EASE },
      0.28
    );

    addTypingToTimeline(noteTl, noteHeadingChars, {
      charDuration: 0.028,
      position: 0.35,
      caret: noteCaret,
    });
    noteTl.from('.js-note-exclaim', { opacity: 0, scale: 0.65, rotation: -12, duration: 0.45, ease: EASE }, '-=0.05');
    addTypingToTimeline(noteTl, noteBodyChars, {
      charDuration: 0.013,
      position: '+=0.06',
      caret: noteCaret,
    });
    noteTl.from(
      '.js-note-divider',
      { opacity: 0, scaleX: 0, duration: 0.5, ease: EASE },
      '+=0.05'
    );
    addTypingToTimeline(noteTl, noteClosingChars, {
      charDuration: 0.02,
      position: '+=0.05',
      caret: noteCaret,
    });

    // Section 6: Form xác nhận tham dự RSVP (scroll-triggered)
    const rsvpCaret = createCaretController();
    const rsvpTitleChars = prepareTypewriter(document.querySelector('.rsvp-title'));
    const rsvpArcChars = prepareSvgTypewriter(document.getElementById('rsvp-arc-textpath'));

    const rsvpTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-rsvp',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => rsvpCaret.clear());
      },
    });

    rsvpTl.from('.js-m-rsvp-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);

    rsvpTl.from(
      '.js-rsvp-card',
      { opacity: 0, y: 28, scale: 0.97, duration: DURATION, ease: EASE },
      0.08
    );

    addTypingToTimeline(rsvpTl, rsvpTitleChars, {
      charDuration: 0.032,
      position: 0.35,
      caret: rsvpCaret,
    });

    rsvpTl.from(
      '.js-rsvp-field',
      { opacity: 0, y: 18, duration: 0.55, stagger: 0.1, ease: EASE },
      0.45
    );

    rsvpTl.from(
      '.js-rsvp-face',
      { opacity: 0, y: 34, scale: 0.88, rotation: 5, duration: DURATION, ease: EASE },
      0.3
    );

    if (rsvpArcChars.length) {
      rsvpTl.to(
        rsvpArcChars,
        {
          opacity: 1,
          duration: 0.01,
          ease: 'none',
          stagger: 0.036,
        },
        0.72
      );
    }

    // Section 7: Gallery ảnh Polaroid (scroll-triggered)
    const galleryCaret = createCaretController();
    const galleryHeadingChars = prepareTypewriter(document.querySelector('.gallery-heading'));
    const galleryQuoteChars = prepareTypewriter(document.querySelector('.gallery-quote'));

    const galleryTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-gallery',
        start: TRIGGER_START,
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => galleryCaret.clear());
      },
    });

    galleryTl.from('.js-m-gallery-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);

    galleryTl.from(
      '.js-gallery-dot',
      { opacity: 0, scale: 0.4, duration: 0.45, stagger: 0.05, ease: EASE },
      0.06
    );

    addTypingToTimeline(galleryTl, galleryHeadingChars, {
      charDuration: 0.032,
      position: 0.15,
      caret: galleryCaret,
    });

    galleryTl.from(
      '.js-gallery-stamp',
      { opacity: 0, scale: 0.86, y: 20, duration: DURATION, stagger: 0.12, ease: EASE },
      0.35
    );

    galleryTl.from(
      '.js-polaroid',
      { opacity: 0, y: 36, scale: 0.92, duration: DURATION, stagger: 0.16, ease: EASE },
      0.55
    );

    galleryTl.from(
      '.js-m-gallery-postmark',
      { opacity: 0, scale: 0.82, duration: DURATION, ease: EASE },
      0.4
    );

    galleryTl.fromTo(
      '.js-gallery-signature',
      { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
      { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.85, ease: EASE },
      1.25
    );

    addTypingToTimeline(galleryTl, galleryQuoteChars, {
      charDuration: 0.032,
      position: 1.55,
      caret: galleryCaret,
    });
  });

  // =========================================
  // MOBILE (< 900px) — Canva Vertical Design DAHez-b0yUk
  // =========================================
  mm.add('(max-width: 899px)', () => {
    // Section 1: Mobile Cover (plays on load)
    const mCoverCaret = createCaretController();
    const mCoverTypeNodes = Array.from(document.querySelectorAll('.js-m-cover-type'));
    const mCoverCharGroups = mCoverTypeNodes.map((el) => prepareTypewriter(el));

    const mCoverTl = gsap.timeline({
      onComplete: () => {
        gsap.delayedCall(0.15, () => mCoverCaret.clear());
      },
    });

    mCoverTl.from('.js-m-cover-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mCoverTl.from(
      '.js-m-cover-deco',
      { opacity: 0, scale: 0.94, duration: DURATION, stagger: 0.1, ease: EASE },
      0.1
    );
    mCoverTl.from(
      '.js-m-cover-person',
      { opacity: 0, y: 30, scale: 0.98, duration: 0.8, ease: EASE },
      0.15
    );

    mCoverCharGroups.forEach((chars, idx) => {
      addTypingToTimeline(mCoverTl, chars, {
        charDuration: idx === 1 ? 0.028 : 0.022,
        position: idx === 0 ? 0.25 : '+=0.06',
        caret: mCoverCaret,
      });
    });

    // Section 2: Mobile Invitation (scroll-triggered)
    const mInviteCaret = createCaretController();
    const mInviteHeadingChars = prepareTypewriter(document.querySelector('.invite-heading'));
    const mInviteBodyNodes = document.querySelectorAll('.invite-body');
    const mInviteBody1Chars = prepareTypewriter(mInviteBodyNodes[0]);
    const mInviteBody2Chars = prepareTypewriter(mInviteBodyNodes[1]);

    const mInviteTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-invite',
        start: 'top 65%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mInviteCaret.clear());
      },
    });

    mInviteTl.from('.js-m-invite-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mInviteTl.from(
      '.js-m-invite-deco',
      { opacity: 0, y: 18, duration: DURATION, stagger: 0.1, ease: EASE },
      0.08
    );
    mInviteTl.from(
      '.invite-letter-wrap',
      { opacity: 0, y: 24, scale: 0.96, duration: DURATION, ease: EASE },
      0.12
    );
    mInviteTl.from(
      '.js-invite-avatar',
      { opacity: 0, scale: 0.84, y: 18, duration: DURATION, ease: EASE },
      0.22
    );

    addTypingToTimeline(mInviteTl, mInviteHeadingChars, {
      charDuration: 0.03,
      position: 0.42,
      caret: mInviteCaret,
    });
    addTypingToTimeline(mInviteTl, mInviteBody1Chars, {
      charDuration: 0.015,
      position: '+=0.06',
      caret: mInviteCaret,
    });
    addTypingToTimeline(mInviteTl, mInviteBody2Chars, {
      charDuration: 0.013,
      position: '+=0.08',
      caret: mInviteCaret,
    });

    mInviteTl.from(
      '.js-invite-confetti',
      { opacity: 0, scale: 0.72, y: 22, rotation: -10, duration: DURATION, ease: EASE },
      '-=0.35'
    );

    // Section 3: Mobile Schedule (scroll-triggered)
    const mScheduleCaret = createCaretController();
    const mScheduleNoteChars = prepareTypewriter(document.querySelector('.js-m-schedule-note'));
    const mScheduleDateChars = prepareTypewriter(document.querySelector('.schedule-date'));
    const mScheduleTimeChars = prepareTypewriter(document.querySelector('.schedule-time'));
    const mScheduleVenueChars = prepareTypewriter(document.querySelector('.schedule-venue'));

    const mRingPath = document.querySelector('.js-ring-path');
    if (mRingPath && typeof mRingPath.getTotalLength === 'function') {
      const ringLength = mRingPath.getTotalLength();
      gsap.set(mRingPath, {
        strokeDasharray: ringLength,
        strokeDashoffset: ringLength,
      });
    }

    const mScheduleTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-schedule',
        start: 'top 65%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mScheduleCaret.clear());
      },
    });

    mScheduleTl.from('.js-m-schedule-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mScheduleTl.from('.js-m-schedule-cal', { opacity: 0, y: 20, duration: DURATION, ease: EASE }, 0.12);

    addTypingToTimeline(mScheduleTl, mScheduleNoteChars, {
      charDuration: 0.025,
      position: 0.28,
      caret: mScheduleCaret,
    });

    if (mRingPath) {
      mScheduleTl.to(
        mRingPath,
        { strokeDashoffset: 0, duration: 0.85, ease: EASE },
        0.38
      );
    }

    addTypingToTimeline(mScheduleTl, mScheduleDateChars, {
      charDuration: 0.028,
      position: 0.72,
      caret: mScheduleCaret,
    });
    addTypingToTimeline(mScheduleTl, mScheduleTimeChars, {
      charDuration: 0.028,
      position: '+=0.06',
      caret: mScheduleCaret,
    });
    addTypingToTimeline(mScheduleTl, mScheduleVenueChars, {
      charDuration: 0.024,
      position: '+=0.06',
      caret: mScheduleCaret,
    });

    mScheduleTl.from(
      '.js-m-schedule-person',
      { opacity: 0, y: 36, scale: 0.97, duration: DURATION, ease: EASE },
      0.35
    );

    // Section 4: Mobile Bản đồ & Điểm hẹn (scroll-triggered)
    const mMapCaret = createCaretController();
    const mMapHeadingChars = prepareTypewriter(document.querySelector('.map-note-heading'));
    const mMapItemCharGroups = Array.from(document.querySelectorAll('.map-note-item')).map((el) =>
      prepareTypewriter(el)
    );
    const mMapContactChars = prepareTypewriter(document.querySelector('.map-contact-text'));
    const mMapClosingChars = prepareTypewriter(document.querySelector('.map-note-closing'));

    const mMapTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-map',
        start: 'top 65%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mMapCaret.clear());
      },
    });

    mMapTl.from('.js-m-map-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mMapTl.from('.js-map-deco', { opacity: 0, y: 16, duration: DURATION, stagger: 0.1, ease: EASE }, 0.08);
    mMapTl.from('.js-map-stamp', { opacity: 0, scale: 0.88, duration: DURATION, ease: EASE }, 0.12);
    mMapTl.from('.js-map-frame', { opacity: 0, y: 24, scale: 0.97, duration: DURATION, ease: EASE }, 0.16);
    mMapTl.from('.js-map-note', { opacity: 0, y: 22, scale: 0.96, duration: DURATION, ease: EASE }, 0.3);

    addTypingToTimeline(mMapTl, mMapHeadingChars, {
      charDuration: 0.023,
      position: 0.45,
      caret: mMapCaret,
    });
    mMapTl.from('.js-map-signpost', { opacity: 0, scale: 0.65, y: 8, duration: 0.45, ease: EASE }, '-=0.1');
    mMapItemCharGroups.forEach((chars) => {
      addTypingToTimeline(mMapTl, chars, {
        charDuration: 0.01,
        position: '+=0.04',
        caret: mMapCaret,
      });
    });
    addTypingToTimeline(mMapTl, mMapContactChars, {
      charDuration: 0.018,
      position: '+=0.05',
      caret: mMapCaret,
    });
    mMapTl.from('.js-map-phone', { opacity: 0, scale: 0.65, rotation: -18, duration: 0.45, ease: EASE }, '-=0.05');
    addTypingToTimeline(mMapTl, mMapClosingChars, {
      charDuration: 0.018,
      position: '+=0.05',
      caret: mMapCaret,
    });

    // Section 5: Mobile Lưu ý nhỏ & Polaroids (scroll-triggered)
    const mNoteCaret = createCaretController();
    const mNoteHeadingChars = prepareTypewriter(document.querySelector('.note-card-heading'));
    const mNoteBodyChars = prepareTypewriter(document.querySelector('.note-card-body'));
    const mNoteClosingChars = prepareTypewriter(document.querySelector('.note-card-closing'));

    const mNoteTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-note',
        start: 'top 65%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mNoteCaret.clear());
      },
    });

    mNoteTl.from('.js-m-note-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mNoteTl.from('.js-note-deco', { opacity: 0, y: 14, duration: DURATION, ease: EASE }, 0.08);
    mNoteTl.from(
      '.js-note-stamp',
      { opacity: 0, scale: 0.86, duration: DURATION, stagger: 0.12, ease: EASE },
      0.12
    );
    mNoteTl.from(
      '.js-note-polaroid',
      { opacity: 0, y: 28, scale: 0.92, duration: DURATION, stagger: 0.14, ease: EASE },
      0.22
    );
    mNoteTl.from('.js-note-card', { opacity: 0, y: 24, scale: 0.96, duration: DURATION, ease: EASE }, 0.36);

    addTypingToTimeline(mNoteTl, mNoteHeadingChars, {
      charDuration: 0.026,
      position: 0.5,
      caret: mNoteCaret,
    });
    mNoteTl.from('.js-note-exclaim', { opacity: 0, scale: 0.65, rotation: -12, duration: 0.45, ease: EASE }, '-=0.05');
    addTypingToTimeline(mNoteTl, mNoteBodyChars, {
      charDuration: 0.012,
      position: '+=0.05',
      caret: mNoteCaret,
    });
    mNoteTl.from(
      '.js-note-divider',
      { opacity: 0, scaleX: 0, duration: 0.5, ease: EASE },
      '+=0.04'
    );
    addTypingToTimeline(mNoteTl, mNoteClosingChars, {
      charDuration: 0.018,
      position: '+=0.04',
      caret: mNoteCaret,
    });

    // Section 6: Mobile RSVP (scroll-triggered)
    const mRsvpCaret = createCaretController();
    const mRsvpTitleChars = prepareTypewriter(document.querySelector('.rsvp-title'));

    const mRsvpTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-rsvp',
        start: 'top 65%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mRsvpCaret.clear());
      },
    });

    mRsvpTl.from('.js-m-rsvp-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mRsvpTl.from(
      '.js-rsvp-card',
      { opacity: 0, y: 26, scale: 0.96, duration: DURATION, ease: EASE },
      0.08
    );

    addTypingToTimeline(mRsvpTl, mRsvpTitleChars, {
      charDuration: 0.03,
      position: 0.3,
      caret: mRsvpCaret,
    });

    mRsvpTl.from(
      '.js-rsvp-field',
      { opacity: 0, y: 16, duration: 0.55, stagger: 0.09, ease: EASE },
      0.42
    );

    mRsvpTl.from(
      '.js-m-rsvp-watcher',
      { opacity: 0, scale: 0.78, y: 14, rotation: -8, duration: DURATION, ease: EASE },
      0.6
    );

    // Section 7: Mobile Gallery (scroll-triggered)
    const mGalleryCaret = createCaretController();
    const mGalleryHeadingChars = prepareTypewriter(document.querySelector('.gallery-heading'));
    const mGalleryQuoteChars = prepareTypewriter(document.querySelector('.gallery-quote'));

    const mGalleryTl = gsap.timeline({
      scrollTrigger: {
        trigger: '.section-gallery',
        start: 'top 70%',
        once: true,
      },
      onComplete: () => {
        gsap.delayedCall(0.15, () => mGalleryCaret.clear());
      },
    });

    mGalleryTl.from('.js-m-gallery-silk', { opacity: 0, duration: DURATION, ease: EASE }, 0);
    mGalleryTl.from(
      '.js-gallery-stamp',
      { opacity: 0, scale: 0.88, y: 16, duration: DURATION, stagger: 0.12, ease: EASE },
      0.12
    );
    mGalleryTl.from(
      '.js-polaroid',
      { opacity: 0, y: 28, scale: 0.92, duration: DURATION, stagger: 0.14, ease: EASE },
      0.24
    );
    mGalleryTl.from(
      '.js-m-gallery-postmark',
      { opacity: 0, scale: 0.82, duration: DURATION, ease: EASE },
      0.48
    );
    mGalleryTl.fromTo(
      '.js-gallery-signature',
      { opacity: 0, clipPath: 'inset(0 100% 0 0)' },
      { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.85, ease: EASE },
      0.68
    );

    addTypingToTimeline(mGalleryTl, mGalleryHeadingChars, {
      charDuration: 0.03,
      position: 0.92,
      caret: mGalleryCaret,
    });
    addTypingToTimeline(mGalleryTl, mGalleryQuoteChars, {
      charDuration: 0.028,
      position: '+=0.1',
      caret: mGalleryCaret,
    });
  });

  // Refresh trigger measurements after web fonts and images finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
});
