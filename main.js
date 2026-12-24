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

  function getTriggerStart(selector) {
    return () => {
      const el = document.querySelector(selector);
      if (!el) return 'top 55%';
      return el.offsetHeight / window.innerHeight >= 0.6 ? 'top 55%' : 'center 96%';
    };
  }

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

    const rawText = element.textContent;
    const graphemes = splitGraphemes(rawText);
    const fragment = document.createDocumentFragment();
    const chars = [];

    for (const ch of graphemes) {
      const span = document.createElement('span');
      span.className = 'type-char';
      span.textContent = ch;
      fragment.appendChild(span);
      chars.push(span);
    }

    element.textContent = '';
    element.appendChild(fragment);
    gsap.set(chars, { opacity: 0 });
    return chars;
  }

  function prepareSvgTypewriter(textPathEl) {
    if (!textPathEl) {
      return [];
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

  // =========================================
  // Section 1: Cover (plays on load)
  // =========================================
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
    '.cover-silk--top',
    { opacity: 0, x: 32, y: -20 },
    { opacity: 0.92, x: 0, y: 0, duration: 0.8, ease: EASE },
    0.1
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

  // Subtle silk parallax on scroll (proportional to element height)
  gsap.to('.cover-silk-wrap--top', {
    yPercent: -6,
    ease: 'none',
    scrollTrigger: {
      trigger: '.section-cover',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  gsap.to('.cover-silk-wrap--bottom', {
    yPercent: 6,
    ease: 'none',
    scrollTrigger: {
      trigger: '.section-cover',
      start: 'top top',
      end: 'bottom top',
      scrub: true,
    },
  });

  // =========================================
  // Section 2: Lời mời (scroll-triggered)
  // =========================================
  const inviteCaret = createCaretController();
  const inviteHeadingChars = prepareTypewriter(document.querySelector('.invite-heading'));
  const inviteBodyNodes = document.querySelectorAll('.invite-body');
  const inviteBody1Chars = prepareTypewriter(inviteBodyNodes[0]);
  const inviteBody2Chars = prepareTypewriter(inviteBodyNodes[1]);

  const inviteTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-invite',
      start: getTriggerStart('.section-invite'),
      once: true,
    },
    onComplete: () => {
      gsap.delayedCall(0.15, () => inviteCaret.clear());
    },
  });

  inviteTl.from(
    '.js-invite-art',
    { opacity: 0, y: 24, scale: 0.98, duration: DURATION, ease: EASE },
    0
  );

  inviteTl.from(
    '.js-invite-card',
    { opacity: 0, y: 24, duration: DURATION, ease: EASE },
    0.08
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

  // =========================================
  // Section 3: Thời gian & Địa điểm (scroll-triggered)
  // =========================================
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
      start: getTriggerStart('.section-schedule'),
      once: true,
    },
    onComplete: () => {
      gsap.delayedCall(0.15, () => scheduleCaret.clear());
    },
  });

  scheduleTl.from(
    '.js-schedule-art',
    { opacity: 0, y: 24, duration: DURATION, ease: EASE },
    0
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

  // [TODO: Section 4 & Section 5 animation sẽ thêm vào đây sau]

  // =========================================
  // Section 6: Form xác nhận tham dự RSVP (scroll-triggered)
  // =========================================
  const rsvpCaret = createCaretController();
  const rsvpTitleChars = prepareTypewriter(document.querySelector('.rsvp-title'));
  const rsvpArcChars = prepareSvgTypewriter(document.getElementById('rsvp-arc-textpath'));

  const rsvpTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-rsvp',
      start: getTriggerStart('.section-rsvp'),
      once: true,
    },
    onComplete: () => {
      gsap.delayedCall(0.15, () => rsvpCaret.clear());
    },
  });

  rsvpTl.from(
    '.js-rsvp-silk',
    { opacity: 0, y: 24, duration: DURATION, ease: EASE },
    0
  );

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

  // =========================================
  // Section 7: Gallery ảnh Polaroid (scroll-triggered)
  // =========================================
  const galleryCaret = createCaretController();
  const galleryHeadingChars = prepareTypewriter(document.querySelector('.gallery-heading'));
  const galleryQuoteChars = prepareTypewriter(document.querySelector('.gallery-quote'));

  const galleryTl = gsap.timeline({
    scrollTrigger: {
      trigger: '.section-gallery',
      start: getTriggerStart('.section-gallery'),
      once: true,
    },
    onComplete: () => {
      gsap.delayedCall(0.15, () => galleryCaret.clear());
    },
  });

  galleryTl.from(
    '.js-gallery-dot',
    { opacity: 0, scale: 0.4, duration: 0.45, stagger: 0.05, ease: EASE },
    0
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
    '.js-gallery-postmark',
    { opacity: 0, y: 24, duration: DURATION, ease: EASE },
    0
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

  // Refresh trigger measurements after web fonts and images finish loading
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh());
  }
  window.addEventListener('load', () => {
    ScrollTrigger.refresh();
  });
});
