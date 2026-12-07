(() => {
  'use strict';

  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     1. MENU OVERLAY
     -------------------------------------------------------------------------- */
  const menuToggle = document.getElementById('menu-toggle');
  const menuOverlay = document.getElementById('menu-overlay');

  function setMenuOpen(isOpen) {
    menuToggle.setAttribute('aria-expanded', String(isOpen));
    menuOverlay.setAttribute('aria-hidden', String(!isOpen));
    menuOverlay.classList.toggle('is-open', isOpen);
    document.body.classList.toggle('menu-open', isOpen);
    document.body.style.overflow = isOpen ? 'hidden' : '';
  }

  menuToggle.addEventListener('click', () => {
    const currentlyOpen = menuToggle.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!currentlyOpen);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menuOverlay.classList.contains('is-open')) {
      setMenuOpen(false);
    }
  });

  /* --------------------------------------------------------------------------
     2. LETTER-BY-LETTER HEADING ASSEMBLY
     -------------------------------------------------------------------------- */
  function splitTextForAssembly(el) {
    let charIndex = 0;
    const makeChar = (ch) => {
      const wrap = document.createElement('span');
      wrap.className = 'char-wrap';
      const span = document.createElement('span');
      span.className = 'char';
      span.textContent = ch;
      span.style.transitionDelay = `${Math.min(charIndex * 16, 360)}ms`;
      charIndex++;
      wrap.appendChild(span);
      return wrap;
    };
    const processNode = (node) => {
      if (node.nodeType === Node.TEXT_NODE) {
        const frag = document.createDocumentFragment();
        // Group letters by word so headings break only at word boundaries
        // on narrow screens, never in the middle of a word.
        for (const token of node.textContent.split(/(\s+)/)) {
          if (!token) continue;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else {
            const word = document.createElement('span');
            word.className = 'word-wrap';
            for (const ch of token) word.appendChild(makeChar(ch));
            frag.appendChild(word);
          }
        }
        return frag;
      }
      if (node.nodeType === Node.ELEMENT_NODE) {
        const clone = node.cloneNode(false);
        node.childNodes.forEach((child) => clone.appendChild(processNode(child)));
        return clone;
      }
      return node.cloneNode(true);
    };

    const newFrag = document.createDocumentFragment();
    el.childNodes.forEach((child) => newFrag.appendChild(processNode(child)));
    el.innerHTML = '';
    el.appendChild(newFrag);
  }

  document.querySelectorAll('[data-assemble]').forEach(splitTextForAssembly);

  /* --------------------------------------------------------------------------
     3. COUNTERS (03 BY THE NUMBERS)
     -------------------------------------------------------------------------- */
  const counterEls = document.querySelectorAll('[data-count-to]');
  let countersAnimated = false;

  function animateCounters() {
    if (countersAnimated) return;
    countersAnimated = true;

    counterEls.forEach((el) => {
      const target = parseInt(el.dataset.countTo, 10);
      const suffix = el.dataset.countSuffix || '';
      if (prefersReducedMotion) {
        el.textContent = `${target}${suffix}`;
        return;
      }

      const duration = 1100;
      const startTime = performance.now();
      const startVal = target > 100 ? target - 24 : 0;

      function tick(now) {
        const elapsed = now - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(startVal + (target - startVal) * eased);
        el.textContent = `${current}${suffix}`;
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = `${target}${suffix}`;
        }
      }
      requestAnimationFrame(tick);
    });
  }

  /* --------------------------------------------------------------------------
     4. JOURNEY INTERACTIVE POLL
     -------------------------------------------------------------------------- */
  const pollEl = document.getElementById('journey-poll');
  const pollFeedback = document.getElementById('poll-feedback');
  if (pollEl && pollFeedback) {
    const pollBtns = pollEl.querySelectorAll('.poll-circle-btn');
    pollBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        pollBtns.forEach((b) => b.classList.remove('is-selected'));
        btn.classList.add('is-selected');
        pollFeedback.textContent =
          btn.dataset.vote === 'up'
            ? 'AGREED — AI HELPS RESEARCH & LEARN FASTER.'
            : 'HUMAN CURIOSITY FIRST.';
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. STARFIELD (05 WHAT I DO)
     -------------------------------------------------------------------------- */
  const starfieldCanvas = document.getElementById('starfield-canvas');
  if (starfieldCanvas) {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < 70; i++) {
      const star = document.createElement('span');
      star.className = 'star-dot';
      const size = (Math.random() * 2.2 + 1).toFixed(1);
      star.style.width = `${size}px`;
      star.style.height = `${size}px`;
      star.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      star.style.animationDelay = `${(Math.random() * 4).toFixed(2)}s`;
      frag.appendChild(star);
    }
    starfieldCanvas.appendChild(frag);
  }

  /* --------------------------------------------------------------------------
     6. PROJECT IMAGE HOVER TILT & MODAL
     -------------------------------------------------------------------------- */
  if (!prefersReducedMotion) {
    document.querySelectorAll('.tilt-card').forEach((card) => {
      card.addEventListener('mousemove', (e) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        card.style.transform = `perspective(900px) rotateX(${(-y * 6).toFixed(2)}deg) rotateY(${(x * 6).toFixed(2)}deg) scale(1.015)`;
      });
      card.addEventListener('mouseleave', () => {
        card.style.transform = '';
      });
    });
  }

  const projectModal = document.getElementById('project-modal');
  const modalTitle = document.getElementById('modal-title');
  const modalCat = document.getElementById('modal-cat');
  const modalDesc = document.getElementById('modal-desc');
  const modalDescAr = document.getElementById('modal-desc-ar');
  const modalClose = document.getElementById('modal-close');
  const modalBackdrop = document.getElementById('modal-backdrop');

  function closeModal() {
    projectModal.classList.remove('is-open');
    projectModal.setAttribute('aria-hidden', 'true');
  }

  document.querySelectorAll('.view-project-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      modalTitle.textContent = btn.dataset.project || '';
      modalCat.textContent = btn.dataset.cat || '';
      modalDesc.textContent = btn.dataset.desc || '';
      if (modalDescAr) modalDescAr.textContent = btn.dataset.descAr || '';
      projectModal.classList.add('is-open');
      projectModal.setAttribute('aria-hidden', 'false');
    });
  });

  if (modalClose) modalClose.addEventListener('click', closeModal);
  if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && projectModal.classList.contains('is-open')) closeModal();
  });

  /* --------------------------------------------------------------------------
     7. COPY EMAIL BUTTON
     -------------------------------------------------------------------------- */
  const copyEmailBtn = document.getElementById('copy-email-btn');
  if (copyEmailBtn) {
    copyEmailBtn.addEventListener('click', async () => {
      const email = copyEmailBtn.dataset.email;
      try {
        await navigator.clipboard.writeText(email);
        copyEmailBtn.textContent = 'COPIED ✓';
      } catch {
        copyEmailBtn.textContent = email;
      }
      setTimeout(() => {
        copyEmailBtn.textContent = 'COPY EMAIL';
      }, 2200);
    });
  }

  /* --------------------------------------------------------------------------
     8. 3D Z-AXIS FLY-THROUGH ENGINE & CONTINUOUS BLUE LINE
     -------------------------------------------------------------------------- */
  const runway = document.getElementById('scroll-runway');
  const scenes = Array.from(document.querySelectorAll('.z-scene'));
  const orangePortal = document.getElementById('orange-portal');
  const railDot = document.getElementById('rail-dot');
  const railActiveLabel = document.getElementById('rail-active-label');
  const railActiveNum = railActiveLabel.querySelector('.rail-active-num');
  const railActiveName = railActiveLabel.querySelector('.rail-active-name');
  const railTicks = document.querySelectorAll('.rail-tick');

  const lineTrail = document.getElementById('blue-line-trail');
  const lineActive = document.getElementById('blue-line-active');
  const blueDot = document.getElementById('blue-dot');
  const stickFigure = document.getElementById('stick-figure');
  const landingG = document.getElementById('landing-g');

  // Build continuous looping/swooping blue path in 1440x900 SVG coordinate space
  const svgPathD = [
    'M 150 670',
    'C 420 560, 1080 420, 1340 460',
    'C 1180 280, 620 220, 260 360',
    'C 480 620, 1040 680, 1180 420',
    'C 960 200, 420 260, 320 580',
    'C 520 740, 1020 700, 1160 380',
    'C 920 180, 360 320, 240 620',
    'C 440 760, 1080 640, 1220 340',
    'C 980 220, 520 480, 720 450',
    'C 960 420, 1220 380, 1360 460'
  ].join(' ');

  lineTrail.setAttribute('d', svgPathD);
  lineActive.setAttribute('d', svgPathD);
  const totalPathLen = lineActive.getTotalLength();
  const TAIL_LEN = 360;

  const SCENE_SPAN = 780; // Deliberate, comfortable reading pace
  const OVERLAP = 0.25;   // Smooth Z-depth crossfade between adjacent scenes

  function setupRunway() {
    const totalHeight = scenes.length * SCENE_SPAN + window.innerHeight;
    runway.style.height = `${totalHeight}px`;
    updateFlyThrough();
  }

  function clamp(v, min, max) {
    return Math.min(max, Math.max(min, v));
  }

  function updateFlyThrough() {
    const scrollY = window.scrollY;
    const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
    const totalProgress = clamp(scrollY / maxScroll, 0, 1);

    // Continuous scene index float (0 .. scenes.length - 1)
    const sceneFloat = totalProgress * (scenes.length - 1);
    const activeIdx = Math.round(sceneFloat);
    const activeScene = scenes[activeIdx];

    // Background theme crossfade
    if (activeScene) {
      document.body.dataset.bg = activeScene.dataset.bg || 'cream';
      const secNum = activeScene.dataset.num || '01';
      const secLabel = activeScene.dataset.label || 'HOME';
      railActiveNum.textContent = secNum;
      railActiveName.textContent = secLabel;
      railTicks.forEach((t) => t.classList.toggle('is-active', t.dataset.sec === secNum));
    }

    if (railDot) {
      const pct = totalProgress * 100;
      railDot.style.top = `${pct.toFixed(2)}%`;
      railActiveLabel.style.top = `${clamp(pct, 0, 92).toFixed(2)}%`;
    }

    // Update each scene's Z-depth transform & opacity
    scenes.forEach((scene, i) => {
      const delta = sceneFloat - i; // -1 (approaching), 0 (center), +1 (past camera)
      const isVisible = Math.abs(delta) < 1.15;

      scene.classList.toggle('is-rendered', isVisible);
      scene.classList.toggle('is-interactive', Math.abs(delta) < 0.45);

      if (!isVisible) return;

      if (Math.abs(delta) < 0.55) {
        scene.querySelectorAll('[data-assemble]').forEach((el) => el.classList.add('is-visible'));
        if (scene.dataset.id === 'numbers') animateCounters();
      }

      if (prefersReducedMotion) {
        scene.style.transform = 'none';
        scene.style.opacity = Math.abs(delta) < 0.5 ? '1' : '0';
        return;
      }

      let scale = 1;
      let opacity = 1;

      if (delta < 0) {
        // Approaching from distance (-1 -> 0)
        const t = clamp(1 + delta, 0, 1); // 0 -> 1
        scale = 0.52 + t * 0.48;
        opacity = Math.pow(t, 1.3);
      } else {
        // Flying past camera (0 -> +1)
        const t = clamp(delta, 0, 1); // 0 -> 1
        if (t > OVERLAP) {
          const exitT = (t - OVERLAP) / (1 - OVERLAP);
          scale = 1 + exitT * 0.85;
          opacity = 1 - Math.pow(exitT, 1.2);
        }
      }

      scene.style.transform = `scale(${scale.toFixed(4)})`;
      scene.style.opacity = clamp(opacity, 0, 1).toFixed(3);
    });

    // Expanding Orange Portal Circle between 07 spacer & 08 engazny
    const spacerIdx = scenes.findIndex((s) => s.dataset.id === 'spacer');
    const engaznyIdx = scenes.findIndex((s) => s.dataset.id === 'engazny');
    if (orangePortal && spacerIdx !== -1 && engaznyIdx !== -1) {
      let circleProgress = 0;
      if (sceneFloat >= spacerIdx && sceneFloat <= engaznyIdx) {
        circleProgress = clamp((sceneFloat - spacerIdx) / (engaznyIdx - spacerIdx), 0, 1);
      } else if (sceneFloat > engaznyIdx && sceneFloat < engaznyIdx + 0.8) {
        circleProgress = clamp(1 - (sceneFloat - engaznyIdx) / 0.8, 0, 1);
      }
      const maxScale = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight) / 52);
      orangePortal.style.transform = `translate(-50%, -50%) scale(${(circleProgress * maxScale).toFixed(3)})`;
    }

    // Traveling cyan line segment (tail follows the dot, never piles up)
    const drawnLen = totalPathLen * totalProgress;
    const visibleTail = Math.min(TAIL_LEN, drawnLen);
    lineActive.style.strokeDasharray = `${visibleTail} ${totalPathLen}`;
    lineActive.style.strokeDashoffset = `${-(drawnLen - visibleTail)}`;

    const pt = lineActive.getPointAtLength(drawnLen);
    const dotScreenX = (pt.x / 1440) * window.innerWidth;
    const dotScreenY = (pt.y / 900) * window.innerHeight;

    blueDot.style.left = `${dotScreenX.toFixed(1)}px`;
    blueDot.style.top = `${dotScreenY.toFixed(1)}px`;

    // Show parachuting stick figure landing on the final G in 09 CONTACT
    if (activeScene && activeScene.dataset.id === 'contact' && landingG) {
      const gRect = landingG.getBoundingClientRect();
      stickFigure.dataset.mode = 'parachute';
      stickFigure.style.left = `${(gRect.left + gRect.width / 2).toFixed(1)}px`;
      stickFigure.style.top = `${(gRect.top + 6).toFixed(1)}px`;
    } else {
      stickFigure.dataset.mode = 'hidden';
    }
  }

  // Smooth jump to any section by data-jump
  document.querySelectorAll('[data-jump]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      if (menuOverlay.classList.contains('is-open')) setMenuOpen(false);
      const targetId = el.dataset.jump;
      const targetIdx = scenes.findIndex((s) => s.dataset.id === targetId);
      if (targetIdx === -1) return;
      const maxScroll = Math.max(1, runway.offsetHeight - window.innerHeight);
      const targetScroll = (targetIdx / (scenes.length - 1)) * maxScroll;
      window.scrollTo({ top: targetScroll, behavior: 'smooth' });
    });
  });

  let ticking = false;
  window.addEventListener(
    'scroll',
    () => {
      if (!ticking) {
        requestAnimationFrame(() => {
          updateFlyThrough();
          ticking = false;
        });
        ticking = true;
      }
    },
    { passive: true }
  );

  window.addEventListener('resize', setupRunway);
  setupRunway();

  /* --------------------------------------------------------------------------
     9. LIGHT / DARK THEME TOGGLE
     -------------------------------------------------------------------------- */
  const themeToggle = document.getElementById('theme-toggle');
  const themeIcon = document.getElementById('theme-icon');
  const themeLabel = document.getElementById('theme-label');

  function applyTheme(theme) {
    document.body.dataset.theme = theme;
    try {
      localStorage.setItem('shrouk-theme', theme);
    } catch {}
    if (theme === 'light') {
      themeIcon.textContent = '☾';
      themeLabel.textContent = 'DARK';
    } else {
      themeIcon.textContent = '☀';
      themeLabel.textContent = 'LIGHT';
    }
  }

  let savedTheme = 'dark';
  try {
    savedTheme = localStorage.getItem('shrouk-theme') || 'dark';
  } catch {}
  applyTheme(savedTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const next = document.body.dataset.theme === 'dark' ? 'light' : 'dark';
      applyTheme(next);
    });
  }

  /* --------------------------------------------------------------------------
     10. SIMPLE PORTFOLIO ASSISTANT
     -------------------------------------------------------------------------- */
  const assistantToggle = document.getElementById('assistant-toggle');
  const assistantPanel = document.getElementById('assistant-panel');
  const assistantClose = document.getElementById('assistant-close');
  const assistantMessages = document.getElementById('assistant-messages');
  const assistantForm = document.getElementById('assistant-form');
  const assistantInput = document.getElementById('assistant-input');

  function setAssistantOpen(open) {
    assistantPanel.classList.toggle('is-open', open);
    assistantPanel.setAttribute('aria-hidden', String(!open));
    assistantToggle.setAttribute('aria-expanded', String(open));
  }

  if (assistantToggle) {
    assistantToggle.addEventListener('click', () => {
      const isOpen = assistantPanel.classList.contains('is-open');
      setAssistantOpen(!isOpen);
    });
  }
  if (assistantClose) {
    assistantClose.addEventListener('click', () => setAssistantOpen(false));
  }

  function getAssistantReply(query) {
    const q = query.toLowerCase();
    const isArabic = /[\u0600-\u06FF]/.test(query);
    if (isArabic) {
      if (q.includes('شروق') || q.includes('من هي') || q.includes('مين') || q.includes('عنها')) {
        return 'شروق عماد حمدي، طالبة تكنولوجيا حيوية في كلية العلوم، جامعة دمياط، من دمياط القديمة. مؤسِّسة إنجزني، وقائدة الميديا في CEO Vortex، ومدرِّسة خاص، ومتطوعة في الهلال الأحمر المصري.';
      }
      if (q.includes('انجزني') || q.includes('إنجزني') || q.includes('منتج') || q.includes('شركة')) {
        return 'إنجزني منصة أسستها شروق لصيانة المنازل وإصلاحها. صور العطل، اعرف السعر، واحجز فني موثوق. انضمت لحاضنة Creativa في 2026.';
      }
      if (q.includes('دروس') || q.includes('تدريس') || q.includes('مدرسة') || q.includes('igcse')) {
        return 'شروق بتدرّس خاص من 3 سنين وأكتر. بتدرّس طلبة IGCSE أونلاين.';
      }
      if (q.includes('sickle') || q.includes('ذكاء') || q.includes('هاكاثون') || q.includes('مطر')) {
        return 'في 2025 بنت شروق مع فريق SickleGuide، دليل ذكاء اصطناعي لأنيميا الخلايا المنجلية، في أول هاكاثون ذكاء اصطناعي. ومشروع المطر كان تقييمه في ديسمبر 2026.';
      }
      if (q.includes('هلال') || q.includes('تطوع') || q.includes('ماكينزي') || q.includes('vortex')) {
        return 'شروق متطوعة في الهلال الأحمر المصري، فرع دمياط، ومنها تدريب الأمن والسلامة أثناء الطوارئ في نوفمبر 2026، وبتقود الميديا في CEO Vortex، وانضمت لـ McKinsey Forward.';
      }
      if (q.includes('تواصل') || q.includes('ايميل') || q.includes('إيميل') || q.includes('لينكد')) {
        return 'تقدر توصل لشروق على shroukemadhamdi07@gmail.com أو على LinkedIn (linkedin.com/in/shrouk-emad-386458422/).';
      }
      if (q.includes('فضاء') || q.includes('موسيقى') || q.includes('هواية') || q.includes('قراءة')) {
        return 'بعيد عن الدراسة، شروق بتحب الفضاء والفلك، والقراءة، والموسيقى (أمير عيد وكايروكي ومسار إجباري)، والتطوع، والتصميم على Canva.';
      }
      return 'أقدر أقولك عن دراسة شروق في التكنولوجيا الحيوية، أو إنجزني، أو التدريس، أو SickleGuide، أو تطوع الهلال الأحمر، أو إزاي تتواصل معاها!';
    }
    if (q.includes('who') || q.includes('shrouk') || q.includes('about')) {
      return 'Shrouk Emad Hamdy is a Biotechnology student at Faculty of Science, Damietta University (based in Old Damietta, Egypt). She is the founder of Engazny, Head of Media at CEO Vortex, a private tutor, and an Egyptian Red Crescent volunteer.';
    }
    if (q.includes('engazny') || q.includes('product') || q.includes('startup')) {
      return 'Engazny is a platform founded by Shrouk for home maintenance and repair. Photograph the fault, get a price, book a trusted technician. It joined the Creativa incubation track in 2026.';
    }
    if (q.includes('tutor') || q.includes('igcse') || q.includes('ict') || q.includes('evm')) {
      return 'Shrouk has 3+ years of private tutoring experience. She teaches IGCSE students online.';
    }
    if (q.includes('sickle') || q.includes('ai') || q.includes('hackathon') || q.includes('rain')) {
      return 'In 2025, Shrouk and her team built SickleGuide (an AI guide for sickle cell anemia) in her first AI hackathon. She also has Rain Project scheduled for evaluation in December 2026.';
    }
    if (q.includes('red crescent') || q.includes('volunteer') || q.includes('mckinsey') || q.includes('vortex')) {
      return 'Shrouk volunteers with the Egyptian Red Crescent (Damietta branch, including Safety & Security during Emergencies training, November 2026), leads media for CEO Vortex, and joined McKinsey Forward (finishing December 2026).';
    }
    if (q.includes('contact') || q.includes('email') || q.includes('linkedin')) {
      return 'You can reach Shrouk at shroukemadhamdi07@gmail.com or connect with her on LinkedIn (linkedin.com/in/shrouk-emad-386458422/).';
    }
    if (q.includes('space') || q.includes('music') || q.includes('hobby') || q.includes('beyond') || q.includes('interest')) {
      return 'Outside of study, Shrouk loves space & astronomy, reading, music (Amir Eid, Cairokee, Massar Egbari), volunteering, youth leadership, and designing on Canva.';
    }
    return 'I can share details about Shrouk’s Biotechnology studies, Engazny, IGCSE tutoring, SickleGuide, Red Crescent volunteering, or how to contact her!';
  }

  function appendMessage(text, type) {
    const div = document.createElement('div');
    div.className = type === 'user' ? 'msg-user' : 'msg-bot';
    div.textContent = text;
    assistantMessages.appendChild(div);
    assistantMessages.scrollTop = assistantMessages.scrollHeight;
  }

  function handleQuery(q) {
    const trimmed = q.trim();
    if (!trimmed) return;
    appendMessage(trimmed, 'user');
    setTimeout(() => {
      appendMessage(getAssistantReply(trimmed), 'bot');
    }, 180);
  }

  document.querySelectorAll('.chip-btn').forEach((chip) => {
    chip.addEventListener('click', () => handleQuery(chip.dataset.q));
  });

  if (assistantForm) {
    assistantForm.addEventListener('submit', (e) => {
      e.preventDefault();
      handleQuery(assistantInput.value);
      assistantInput.value = '';
    });
  }

  /* --------------------------------------------------------------------------
     11. 00 · 3D VORTEX TUNNEL INTRO PORTAL
     -------------------------------------------------------------------------- */
  const vortexPortal = document.getElementById('vortex-intro');
  const vortexCanvas = document.getElementById('vortex-canvas');
  const vortexEnterBtn = document.getElementById('vortex-enter-btn');

  if (vortexPortal && vortexCanvas) {
    if (prefersReducedMotion) {
      vortexPortal.classList.add('is-gone');
    } else {
      const ctx = vortexCanvas.getContext('2d');
      let vw = 0;
      let vh = 0;
      let dpr = Math.min(window.devicePixelRatio || 1, 2);
      let warping = false;
      let stopped = false;
      let animId = 0;
      let targetX = 0;
      let targetY = 0;
      let camX = 0;
      let camY = 0;
      let time = 0;

      const resizeVortex = () => {
        vw = window.innerWidth;
        vh = window.innerHeight;
        dpr = Math.min(window.devicePixelRatio || 1, 2);
        vortexCanvas.width = vw * dpr;
        vortexCanvas.height = vh * dpr;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      };
      resizeVortex();

      const ringCount = 34;
      const tunnelDepth = ringCount * 2.6;
      const rings = Array.from({ length: ringCount }, (_, i) => ({
        z: 4 - i * 2.6,
        radius: 3.1 + Math.sin(i * 0.35) * 0.6,
        isCyan: i % 3 !== 0,
        rot: i * 0.25,
        speed: (i % 2 === 0 ? 1 : -1) * 0.008
      }));

      const pCount = 750;
      const particles = Array.from({ length: pCount }, (_, i) => {
        const angle = Math.random() * Math.PI * 2;
        const r = 1.5 + Math.random() * 7.2;
        return {
          x: Math.cos(angle) * r,
          y: Math.sin(angle) * r,
          z: 6 - Math.random() * 90,
          color: i % 4 === 0 ? '#ffd6a1' : i % 3 === 0 ? '#f3f0e9' : '#7fddf1',
          colorLight: i % 4 === 0 ? '#b97946' : i % 3 === 0 ? '#141e30' : '#1d5bd6'
        };
      });

      const onMouse = (e) => {
        targetX = (e.clientX / vw - 0.5) * 1.3;
        targetY = -(e.clientY / vh - 0.5) * 0.9;
      };

      const triggerWarp = () => {
        if (warping) return;
        warping = true;
        vortexPortal.classList.add('is-warping');
        setTimeout(() => {
          stopped = true;
          cancelAnimationFrame(animId);
          vortexPortal.classList.add('is-gone');
          window.removeEventListener('mousemove', onMouse);
          window.removeEventListener('wheel', onWheel);
          window.removeEventListener('resize', resizeVortex);
        }, 850);
      };

      const onWheel = (e) => {
        if (!warping && e.deltaY > 14) {
          triggerWarp();
        }
      };

      window.addEventListener('mousemove', onMouse, { passive: true });
      window.addEventListener('wheel', onWheel, { passive: true });
      window.addEventListener('resize', resizeVortex);
      if (vortexEnterBtn) vortexEnterBtn.addEventListener('click', triggerWarp);

      const renderVortex = () => {
        if (stopped) return;
        const mult = warping ? 7.5 : 1;
        time += 0.016 * mult;

        camX += (targetX - camX) * 0.05;
        camY += (targetY - camY) * 0.05;

        const isLight = document.body.dataset.theme === 'light';
        ctx.fillStyle = isLight ? '#f6f1e8' : '#060a12';
        ctx.fillRect(0, 0, vw, vh);

        const fov = warping ? 560 : 420;
        const cx = vw / 2;
        const cy = vh / 2;

        // Draw rings back-to-front
        rings.sort((a, b) => a.z - b.z);
        for (let i = 0; i < rings.length; i++) {
          const r = rings[i];
          r.z += 0.13 * mult;
          r.rot += r.speed * mult;
          if (r.z > 5.5) r.z -= tunnelDepth;

          const depth = 6.2 - r.z;
          if (depth <= 0.2) continue;

          const scale = fov / depth;
          const ox = Math.sin(time * 0.8 + i * 0.25) * 0.35 - camX;
          const oy = Math.cos(time * 0.7 + i * 0.25) * 0.35 - camY;
          const sx = cx + ox * scale;
          const sy = cy + oy * scale;
          const sr = r.radius * scale;
          const alpha = Math.max(0, Math.min(0.6, (1 - depth / 90) * 0.65));

          ctx.beginPath();
          ctx.arc(sx, sy, sr, 0, Math.PI * 2);
          ctx.strokeStyle = r.isCyan
            ? (isLight ? `rgba(29, 91, 214, ${alpha.toFixed(3)})` : `rgba(127, 221, 241, ${alpha.toFixed(3)})`)
            : (isLight ? `rgba(185, 121, 70, ${(alpha * 0.85).toFixed(3)})` : `rgba(233, 165, 93, ${(alpha * 0.85).toFixed(3)})`);
          ctx.lineWidth = Math.max(0.8, 3.2 / depth);
          ctx.stroke();
        }

        // Draw swirling 3D particles
        const cosA = Math.cos(time * 0.25);
        const sinA = Math.sin(time * 0.25);
        for (let i = 0; i < pCount; i++) {
          const p = particles[i];
          p.z += 0.22 * mult;
          if (p.z > 5.5) p.z = -84;

          const depth = 6.2 - p.z;
          if (depth <= 0.2) continue;

          const rx = p.x * cosA - p.y * sinA - camX;
          const ry = p.x * sinA + p.y * cosA - camY;
          const scale = fov / depth;
          const px = cx + rx * scale;
          const py = cy + ry * scale;
          if (px < -10 || px > vw + 10 || py < -10 || py > vh + 10) continue;

          const size = Math.max(0.8, (1 - depth / 95) * 2.6);
          ctx.globalAlpha = Math.max(0.1, Math.min(0.9, 1 - depth / 90));
          ctx.fillStyle = isLight ? p.colorLight : p.color;
          ctx.fillRect(px, py, size, size);
        }
        ctx.globalAlpha = 1;

        animId = requestAnimationFrame(renderVortex);
      };

      animId = requestAnimationFrame(renderVortex);
    }
  }
})();
