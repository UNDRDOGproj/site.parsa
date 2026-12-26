(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
  const gsap = window.gsap;
  const isFa = document.documentElement.lang === 'fa';
  const tr = (en, fa) => isFa ? fa : en;
  const number = value => new Intl.NumberFormat(isFa ? 'fa-IR' : 'en-US', { useGrouping: false }).format(value);
  const categoryLabel = value => isFa ? ({object:'اشیا',macro:'ماکرو',urban:'شهری',nature:'طبیعت',all:'همه'})[value] || value : value;
  const motionPreference = matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = () => motionPreference.matches;
  if (gsap && window.ScrollTrigger) {
    gsap.registerPlugin(window.ScrollTrigger);
    window.ScrollTrigger.config({ ignoreMobileResize: true });
  }
  const announce = message => { const status = $('#action-status'); if (status) status.textContent = message; };
  let pageStarted = false;
  let smoothScroll = null;
  let closeWorld = null;
  function syncScrolling() {
    if (!smoothScroll) return;
    if ($('dialog[open]')) smoothScroll.stop();
    else smoothScroll.start();
  }
  function setupSmoothScrolling() {
    if (!window.Lenis || !matchMedia('(hover: hover) and (pointer: fine) and (min-width: 981px)').matches) return;
    smoothScroll = new window.Lenis({
      lerp: .09,
      smoothWheel: true,
      syncTouch: false,
      respectReducedMotion: true,
      anchors: { offset: -130 },
      stopInertiaOnNavigate: true,
      autoRaf: !gsap,
      prevent: node => node.tagName === 'DIALOG' || node.id === 'snake',
    });
    if (window.ScrollTrigger) smoothScroll.on('scroll', window.ScrollTrigger.update);
    if (gsap) {
      gsap.ticker.add(time => smoothScroll.raf(time * 1000));
      gsap.ticker.lagSmoothing(0);
    }
    $$('dialog').forEach(dialog => dialog.addEventListener('close', syncScrolling));
    window.addEventListener('pagehide', () => smoothScroll.stop());
    window.addEventListener('pageshow', () => { smoothScroll.resize(); syncScrolling(); });
    document.fonts?.ready.then(() => smoothScroll.resize());
  }

  function beginPage() {
    if (pageStarted) return;
    pageStarted = true;
    if (gsap) {
      const media = gsap.matchMedia();
      media.add('(prefers-reduced-motion: no-preference)', () => {
        const introduction = gsap.timeline({ defaults: { ease: 'power4.out' } });
        introduction.from('.site-header', { y: -18, autoAlpha: 0, duration: .75 }, 0)
          .from('.hero-kicker, .intro-top', { autoAlpha: 0, duration: .6 }, .1)
          .from('.display .line-inner', { yPercent: 108, rotation: 2, duration: 1.1, stagger: .08 }, .08)
          .from('.hero-description, .hero-actions, .hero-details, .page-lede', { autoAlpha: 0, y: 12, duration: .8, stagger: .08 }, .4)
          .from('.portrait-frame', { autoAlpha: 0, y: 28, rotation: -2, duration: 1.1 }, .2);
        if (window.ScrollTrigger) {
          $$('.photo-preview img, .about-portrait img').forEach(img => {
            gsap.fromTo(img, { scale: 1.065 }, { scale: 1, ease: 'none', scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: 1 } });
          });
        }
      });
    }
    document.fonts?.ready.then(() => window.ScrollTrigger?.refresh());
    window.ScrollTrigger?.refresh();
  }

  const startup = $('#startup');
  let leavingIntro = false;
  function showIntro() {
    if (!startup || startup.open) return;
    leavingIntro = false;
    if (gsap) gsap.set([startup, $('.startup-inner', startup), ...$$('h2 > span', startup), $('p', startup), $('#startup-enter')], { clearProps: 'opacity,visibility,transform' });
    startup.showModal();
    syncScrolling();
    $('#startup-enter').focus({ preventScroll: true });
    if (gsap && !reduceMotion()) {
      const opening = gsap.timeline({ defaults: { ease: 'power4.out' }, onComplete: () => document.documentElement.classList.remove('intro-pending') });
      opening.fromTo(startup, { yPercent: 100 }, { yPercent: 0, duration: .85 }, 0)
        .fromTo($$('h2 > span', startup), { y: 65, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: .85, stagger: .055 }, .22)
        .fromTo($('p', startup), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .65 }, .64)
        .fromTo($('#startup-enter'), { autoAlpha: 0, scale: .84, y: 25 }, { autoAlpha: 1, scale: 1, y: 0, duration: .75, ease: 'back.out(1.5)' }, .72);
    } else document.documentElement.classList.remove('intro-pending');
  }
  function leaveIntro() {
    if (!startup?.open || leavingIntro) return;
    document.documentElement.classList.remove('intro-pending');
    leavingIntro = true;
    try { sessionStorage.setItem('void-intro-seen-v2', '1'); } catch {}
    const finish = () => {
      startup.close();
      syncScrolling();
      if (gsap) gsap.set(startup, { clearProps: 'opacity,visibility,transform' });
      beginPage();
      $('.site-header .brand')?.focus({ preventScroll: true });
      window.ScrollTrigger?.refresh();
    };
    if (!gsap || reduceMotion()) return finish();
    gsap.killTweensOf([startup, ...$$('h2 > span', startup), $('p', startup), $('#startup-enter')]);
    gsap.timeline({ defaults: { ease: 'power3.inOut' } })
      .to($('#startup-enter'), { scale: .95, autoAlpha: 0, duration: .22 }, 0)
      .to($('p', startup), { autoAlpha: 0, duration: .2 }, .03)
      .to($$('h2 > span', startup), { y: -45, autoAlpha: 0, stagger: .035, duration: .4 }, .03)
      .to(startup, { yPercent: -105, duration: .8, ease: 'power4.inOut', onComplete: finish }, .15);
  }
  $('#startup-enter')?.addEventListener('click', leaveIntro);
  startup?.addEventListener('cancel', event => { event.preventDefault(); leaveIntro(); });
  $('#replay-intro')?.addEventListener('click', showIntro);

  function openDialog(dialog) {
    if (!dialog || dialog.open) return;
    if (gsap) gsap.set(dialog, { clearProps: 'opacity,visibility,transform' });
    dialog.showModal();
    syncScrolling();
    if (gsap && !reduceMotion()) gsap.fromTo(dialog, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: .35, ease: 'power3.out' });
  }
  function closeDialog(dialog) {
    if (dialog?.id === 'void-world' && closeWorld) return closeWorld();
    if (!dialog?.open || dialog.dataset.closing) return;
    dialog.dataset.closing = 'true';
    const finish = () => { dialog.close(); delete dialog.dataset.closing; if (gsap) gsap.set(dialog, { clearProps: 'opacity,visibility,transform' }); };
    if (!gsap || reduceMotion()) return finish();
    gsap.to(dialog, { autoAlpha: 0, duration: .18, overwrite: true, onComplete: finish });
  }
  $$('dialog:not(#startup)').forEach(dialog => {
    dialog.addEventListener('cancel', event => { event.preventDefault(); closeDialog(dialog); });
    dialog.addEventListener('click', event => { if (event.target === dialog && !['lightbox', 'reel-dialog', 'void-world'].includes(dialog.id)) closeDialog(dialog); });
  });
  $$('[data-close]').forEach(button => button.addEventListener('click', () => closeDialog(document.getElementById(button.dataset.close))));
  const menu = $('#mobile-menu');
  $('#menu-toggle')?.addEventListener('click', () => {
    openDialog(menu);
    $('#menu-toggle').setAttribute('aria-expanded', 'true');
    if (gsap && !reduceMotion()) gsap.fromTo($$('.nav-link', menu), { y: 14, autoAlpha: 0 }, { y: 0, autoAlpha: 1, stagger: .035, duration: .45, ease: 'power3.out' });
  });
  menu?.addEventListener('close', () => $('#menu-toggle').setAttribute('aria-expanded', 'false'));
  $('#secret-trigger')?.addEventListener('click', () => openDialog($('#secret-dialog')));

  $$('[data-copy]').forEach(button => {
    const label = $('span', button) || button;
    const original = label.textContent;
    let resetTimer;
    button.addEventListener('click', async () => {
    clearTimeout(resetTimer);
    try {
      if (navigator.clipboard?.writeText) await navigator.clipboard.writeText(button.dataset.copy);
      else {
        const textarea = document.createElement('textarea');
        textarea.value = button.dataset.copy;
        textarea.style.cssText = 'position:fixed;left:-9999px;top:0';
        document.body.append(textarea); textarea.select();
        const copied = document.execCommand('copy'); textarea.remove();
        if (!copied) throw Error('Copy unavailable');
      }
      label.textContent = tr('Email copied', 'ایمیل کپی شد'); announce(tr('Email address copied to clipboard.', 'نشانی ایمیل کپی شد.'));
    } catch {
      label.textContent = tr('Select the email to copy', 'ایمیل را انتخاب و کپی کنید'); announce(tr('Copy is unavailable. You can select the email address above.', 'ایمیل بالا را انتخاب و کپی کنید.'));
    }
    resetTimer = window.setTimeout(() => { label.textContent = original; }, 2400);
    });
  });

  if (matchMedia('(hover: hover) and (pointer: fine)').matches && !reduceMotion()) {
    let glassTarget = null, point = null, frame = 0;
    document.addEventListener('pointermove', event => {
      const target = event.target.closest?.('.glass');
      if (!target) return;
      glassTarget = target; point = [event.clientX, event.clientY];
      if (frame) return;
      frame = requestAnimationFrame(() => {
        frame = 0; if (!glassTarget?.isConnected) return;
        const rect = glassTarget.getBoundingClientRect();
        glassTarget.style.setProperty('--shine-x', `${point[0] - rect.left}px`);
        glassTarget.style.setProperty('--shine-y', `${point[1] - rect.top}px`);
      });
    }, { passive: true });
  }

  function setupGallery() {
    const grid = $('#photo-grid'); if (!grid) return;
    const cards = $$('.photo-card', grid);
    let filtered = cards.map((_, i) => i), current = 0;
    const dialog = $('#lightbox'), display = $('#lightbox-image');
    let previousFocus;
    function displayPhoto(index) {
      current = (index + filtered.length) % filtered.length;
      const card = cards[filtered[current]], image = $('img', card);
      display.src = image.src; display.alt = image.alt;
      $('#lightbox-caption').textContent = `${categoryLabel(card.dataset.category)} / ${tr('Parsa Solhjoo', 'پارسا صلح‌جو')}`;
      $('#lightbox-counter').textContent = `${number(current + 1)} / ${number(filtered.length)}`;
      if (gsap && !reduceMotion()) gsap.fromTo(display, { autoAlpha: .35, scale: .985 }, { autoAlpha: 1, scale: 1, duration: .32, overwrite: true, ease: 'power2.out' });
    }
    cards.forEach((card, i) => card.addEventListener('click', () => {
      previousFocus = card; displayPhoto(filtered.indexOf(i)); openDialog(dialog);
    }));
    $('#photo-previous').addEventListener('click', () => displayPhoto(current - 1));
    $('#photo-next').addEventListener('click', () => displayPhoto(current + 1));
    dialog.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft') { event.preventDefault(); displayPhoto(current - 1); }
      if (event.key === 'ArrowRight') { event.preventDefault(); displayPhoto(current + 1); }
    });
    dialog.addEventListener('close', () => previousFocus?.focus({ preventScroll: true }));
    let startX = 0;
    display.addEventListener('touchstart', event => { startX = event.changedTouches[0].clientX; }, { passive: true });
    display.addEventListener('touchend', event => { const difference = event.changedTouches[0].clientX - startX; if (Math.abs(difference) > 55) displayPhoto(current + (difference < 0 ? 1 : -1)); }, { passive: true });
    $$('[data-filter]').forEach(button => button.addEventListener('click', () => {
      $$('[data-filter]').forEach(b => { const active = b === button; b.classList.toggle('is-active', active); b.setAttribute('aria-pressed', String(active)); });
      const filter = button.dataset.filter;
      if (gsap) gsap.killTweensOf(cards);
      filtered = [];
      cards.forEach((card, i) => {
        const visible = filter === 'all' || filter === card.dataset.category;
        card.hidden = !visible;
        if (gsap) gsap.set(card, { clearProps: 'opacity,visibility,transform' });
        if (visible) filtered.push(i);
      });
      $('#gallery-count').textContent = `${number(filtered.length)} ${tr('photographs', 'عکس')}`;
      announce(tr(`${filtered.length} ${filter === 'all' ? '' : filter + ' '}photographs shown.`, `${number(filtered.length)} عکس ${filter === 'all' ? '' : categoryLabel(filter)} نمایش داده شد.`));
      if (gsap && !reduceMotion()) gsap.fromTo(filtered.map(i => cards[i]), { autoAlpha: 0, scale: .985 }, { autoAlpha: 1, scale: 1, duration: .45, stagger: { amount: .22 }, ease: 'power3.out' });
      window.ScrollTrigger?.refresh();
    }));
  }

  function setupProcess() {
    const section = $('.process-section'), viewport = $('#process-viewport'), track = $('#process-track');
    if (!section) return;
    const cards = $$('.process-card', track), count = cards.length, position = $('#process-position');
    viewport.setAttribute('data-lenis-prevent-touch', '');
    let tween = null, currentIndex = 0;
    const update = progress => {
      progress = Math.max(0, Math.min(1, progress));
      const index = Math.round(progress * (count - 1));
      currentIndex = index;
      position.textContent = number(index + 1);
      $('.process-progress > span').style.transform = `scaleX(${.1 + progress * .9})`;
      $('#process-prev').disabled = index === 0;
      $('#process-next').disabled = index === count - 1;
    };
    if (gsap && window.ScrollTrigger) {
      const media = gsap.matchMedia();
      media.add('(max-width: 640px) and (min-height: 640px) and (prefers-reduced-motion: no-preference), (min-width: 641px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)', () => {
        viewport.scrollLeft = 0;
        section.classList.add('is-pinned');
        tween = gsap.to(track, { x: () => (isFa ? 1 : -1) * (track.scrollWidth - viewport.clientWidth), ease: 'none', scrollTrigger: {
          trigger: section,
          start: () => `top ${Math.ceil(parseFloat(getComputedStyle($('.site-header')).top) + $('.site-header').offsetHeight + 14)}px`,
          end: () => `+=${track.scrollWidth - viewport.clientWidth}`,
          pin: true, scrub: .25, invalidateOnRefresh: true,
          onUpdate: self => update(self.progress),
        } });
        return () => { tween = null; section.classList.remove('is-pinned'); track.style.transform = ''; };
      });
    }
    function move(direction) {
      const current = currentIndex;
      const next = Math.max(0, Math.min(count - 1, current + direction));
      if (tween?.scrollTrigger) {
        const trigger = tween.scrollTrigger;
        const target = trigger.start + (trigger.end - trigger.start) * next / (count - 1);
        if (smoothScroll) smoothScroll.scrollTo(target, { duration: .85, lerp: 0 });
        else window.scrollTo({ top: target, behavior: reduceMotion() ? 'instant' : 'smooth' });
      } else {
        const rect = cards[next].getBoundingClientRect();
        const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        const limit = track.scrollWidth - viewport.clientWidth;
        const target = viewport.scrollLeft + rect.left + rect.width / 2 - center;
        viewport.scrollTo({ left: Math.max(isFa ? -limit : 0, Math.min(isFa ? 0 : limit, target)), behavior: reduceMotion() ? 'instant' : 'smooth' });
      }
    }
    $('#process-prev').addEventListener('click', () => move(-1));
    $('#process-next').addEventListener('click', () => move(1));
    viewport.addEventListener('keydown', event => {
      if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') { event.preventDefault(); move((event.key === 'ArrowLeft' ? -1 : 1) * (isFa ? -1 : 1)); }
    });
    let scrollFrame = 0;
    viewport.addEventListener('scroll', () => {
      if (tween || scrollFrame) return;
      scrollFrame = requestAnimationFrame(() => {
        scrollFrame = 0;
        const center = viewport.getBoundingClientRect().left + viewport.clientWidth / 2;
        let nearest = 0, distance = Infinity;
        cards.forEach((card, index) => {
          const rect = card.getBoundingClientRect();
          const delta = Math.abs(rect.left + rect.width / 2 - center);
          if (delta < distance) { nearest = index; distance = delta; }
        });
        update(nearest / (count - 1));
      });
    }, { passive: true });
    // Touch uses native momentum and CSS snapping only. This handler is mouse-only.
    let drag = null, blockClickUntil = 0;
    const endDrag = event => {
      if (!drag || drag.id !== event.pointerId) return;
      const wasDragging = drag.active;
      drag = null;
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId);
      if (!wasDragging) { viewport.classList.remove('is-dragging'); return; }
      blockClickUntil = performance.now() + 450;
      const bounds = viewport.getBoundingClientRect();
      const center = bounds.left + viewport.clientWidth / 2;
      const nearest = cards.reduce((best, card) => {
        const rect = card.getBoundingClientRect();
        const delta = rect.left + rect.width / 2 - center;
        return Math.abs(delta) < Math.abs(best.delta) ? { delta } : best;
      }, { delta: Infinity });
      const target = viewport.scrollLeft + nearest.delta;
      viewport.classList.remove('is-dragging');
      viewport.scrollTo({ left: target, behavior: reduceMotion() ? 'instant' : 'smooth' });
    };
    viewport.addEventListener('pointerdown', event => {
      if (tween || event.pointerType !== 'mouse' || !event.isPrimary || event.button !== 0) return;
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, left: viewport.scrollLeft, active: false };
    });
    viewport.addEventListener('pointermove', event => {
      if (!drag || drag.id !== event.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) < 8) return;
        if (Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
        drag.active = true;
        viewport.classList.add('is-dragging');
        viewport.setPointerCapture(event.pointerId);
      }
      if (event.cancelable) event.preventDefault();
      viewport.scrollLeft = drag.left - dx;
    });
    viewport.addEventListener('pointerup', endDrag);
    viewport.addEventListener('pointercancel', endDrag);
    viewport.addEventListener('lostpointercapture', endDrag);
    viewport.addEventListener('click', event => {
      if (performance.now() < blockClickUntil) { event.preventDefault(); event.stopPropagation(); }
    }, true);
    track.addEventListener('dragstart', event => event.preventDefault());
    update(0);
  }

  function setupProcessPhotos() {
    const photos = $$('[data-process-photo]');
    if (!photos.length) return;
    const dialog = $('#lightbox'), image = $('#lightbox-image');
    let current = 0, previousFocus, startX = 0;
    const show = index => {
      current = (index + photos.length) % photos.length;
      const photo = photos[current];
      image.src = photo.dataset.fullSrc; image.alt = $('img', photo).alt;
      $('#lightbox-caption').textContent = $('h3', photo.closest('article')).textContent;
      $('#lightbox-counter').textContent = `${number(current + 1)} / ${number(photos.length)}`;
    };
    photos.forEach((photo, i) => photo.addEventListener('click', () => { previousFocus = photo; show(i); openDialog(dialog); }));
    $('#photo-previous').addEventListener('click', () => show(current - 1));
    $('#photo-next').addEventListener('click', () => show(current + 1));
    dialog.addEventListener('keydown', event => {
      if (['ArrowLeft', 'ArrowRight'].includes(event.key)) { event.preventDefault(); show(current + (event.key === 'ArrowRight' ? 1 : -1)); }
    });
    dialog.addEventListener('close', () => previousFocus?.focus({preventScroll:true}));
    image.addEventListener('touchstart', e => { startX=e.changedTouches[0].clientX; }, {passive:true});
    image.addEventListener('touchend', e => { const delta=e.changedTouches[0].clientX-startX; if(Math.abs(delta)>55)show(current+(delta<0?1:-1)); }, {passive:true});
  }

  function setupLanguage() {
    let navigating = false;
    function navigate(button) {
      if (navigating) return;
      navigating = true;
      try {
        localStorage.setItem('void-language', isFa ? 'en' : 'fa');
        if (startup?.open) sessionStorage.setItem('void-intro-reopen', '1');
      } catch {}
      button.style.setProperty('--lang-progress', isFa ? '0' : '1');
      button.setAttribute('aria-checked', String(!isFa));
      setTimeout(() => location.assign(button.dataset.languageTarget + location.search + location.hash), reduceMotion() ? 0 : 220);
    }
    $$('[data-language-switch]').forEach(button => {
      let startX = 0, moved = false, active = false, suppressClick = false;
      button.addEventListener('click', () => { if(suppressClick){suppressClick=false;return;} navigate(button); });
      button.addEventListener('keydown', event => {
        if ((event.key === 'ArrowLeft' && isFa) || (event.key === 'ArrowRight' && !isFa)) { event.preventDefault(); navigate(button); }
      });
      button.addEventListener('pointerdown', event => { startX=event.clientX; moved=false; active=true; button.setPointerCapture(event.pointerId); });
      button.addEventListener('pointermove', event => {
        if(!active)return;
        const delta=event.clientX-startX;
        if(Math.abs(delta)>8)moved=true;
        if(moved)button.style.setProperty('--lang-progress', Math.max(0,Math.min(1,(isFa?1:0)+delta/(button.clientWidth/2))));
      });
      button.addEventListener('pointerup', event => {
        active=false;
        if(!moved)return;
        suppressClick=true;
        if((event.clientX-startX)*(isFa?-1:1)>15)navigate(button);
        else button.style.setProperty('--lang-progress', isFa?'1':'0');
      });
      button.addEventListener('pointercancel', () => {active=false;button.style.setProperty('--lang-progress',isFa?'1':'0');});
    });
  }

  function setupLogoCard() {
    const card = $('#skull-card'), face = $('#skull-face'), scene = $('#hero-emblem');
    if (!card || !face || !scene || !gsap) return;
    const media = gsap.matchMedia();
    media.add('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
      const rotateX = gsap.quickTo(face, 'rotationX', {duration:.55,ease:'power3.out'});
      const rotateY = gsap.quickTo(face, 'rotationY', {duration:.55,ease:'power3.out'});
      const shiftX = gsap.quickTo(face, 'x', {duration:.65,ease:'power3.out'});
      const shiftY = gsap.quickTo(face, 'y', {duration:.65,ease:'power3.out'});
      const move = event => {
        if(world.open)return;
        const bounds = scene.getBoundingClientRect();
        const x = Math.max(-1,Math.min(1,(event.clientX-bounds.left)/bounds.width*2-1));
        const y = Math.max(-1,Math.min(1,(event.clientY-bounds.top)/bounds.height*2-1));
        rotateX(-y*12);rotateY(x*17);shiftX(x*10);shiftY(y*8);
      };
      const reset = () => {rotateX(0);rotateY(0);shiftX(0);shiftY(0);};
      scene.addEventListener('pointermove',move);
      scene.addEventListener('pointerleave',reset);
      return () => {scene.removeEventListener('pointermove',move);scene.removeEventListener('pointerleave',reset);gsap.set(face,{clearProps:'transform'});};
    });
    const world = $('#void-world');
    if (!world) return;
    const stage = $('#world-stage'), hero = $('#world-hero'), tilt = $('#world-tilt');
    const canvas = $('#world-space'), context = canvas.getContext('2d');
    const infection=$('#world-infection'), mycelium=$('#world-mycelium');
    const fungus=new window.VoidInfection(infection,mycelium);
    const copy=$('.world-copy',world), worldHeader=$('.world-header',world), blood=$('.world-blood-mark',world);
    let entrance=null, entryCard=null, entryAnchor=null;
    let damage=[];
    const spread={progress:0};
    let frame=0, last=0, elapsed=0, width=0, height=0, stars=[], sparks=[], waves=[], pointer=null, blockPulseUntil=0, energy=0;
    let targetX=0, targetY=0, angleX=0, angleY=0;
    function resize() {
      width=world.clientWidth;height=world.clientHeight;
      const ratio=Math.min(devicePixelRatio||1,1.5);
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      context.setTransform(ratio,0,0,ratio,0,0);
      fungus.resize(width,height);
      stars=Array.from({length:width<700?70:120},(_,i)=>({x:(Math.random()-.5)*width*2.4,y:(Math.random()-.5)*height*2.4,z:Math.random()*900,red:i%9===0}));
    }
    function draw(time) {
      frame=0;
      if(!world.open||document.hidden)return;
      const dt=last?Math.min((time-last)/1000,.05):0;last=time;elapsed+=dt;
      context.clearRect(0,0,width,height);
      for(const star of world.classList.contains('has-infection')?[]:stars){
        if(!reduceMotion()){star.z-=dt*(48+energy*650);if(star.z<0)star.z+=900;}
        const scale=550/(550+star.z),x=width/2+star.x*scale+angleY*scale*2,y=height*.43+star.y*scale-angleX*scale*2;
        context.globalAlpha=.22+(1-star.z/900)*.55;context.fillStyle=star.red?'#ef5368':'#f5f1ea';
        context.beginPath();context.arc(x,y,.6+scale*.8,0,Math.PI*2);context.fill();
        if(energy>.05){context.strokeStyle=star.red?'#ef5368':'#cbbaff';context.lineWidth=scale;context.beginPath();context.moveTo(x,y);context.lineTo(x+(x-width/2)*energy*.08,y+(y-height*.43)*energy*.08);context.stroke();}
      }
      energy=Math.max(0,energy-dt*.65);
      for(const wave of waves){wave.life-=dt;wave.radius+=dt*240;context.globalAlpha=Math.max(0,wave.life)*.55;context.strokeStyle=wave.red?'#ff657e':'#c6adff';context.lineWidth=1.4;context.beginPath();context.ellipse(wave.x,wave.y,wave.radius,wave.radius*.65,wave.spin,0,Math.PI*2);context.stroke();}
      waves=waves.filter(wave=>wave.life>0);
      for(const spark of sparks){spark.life-=dt;spark.x+=spark.vx*dt;spark.y+=spark.vy*dt;spark.vx*=Math.pow(.35,dt);spark.vy*=Math.pow(.35,dt);context.globalAlpha=Math.max(0,spark.life)*.8;context.fillStyle=spark.red?'#ff657e':'#d6c6ff';context.beginPath();context.arc(spark.x,spark.y,spark.size,0,Math.PI*2);context.fill();}
      sparks=sparks.filter(spark=>spark.life>0);
      if(!reduceMotion()){
        angleX+=(targetX-angleX)*.09;angleY+=(targetY-angleY)*.09;
        tilt.style.transform=`rotateX(${angleX+Math.sin(elapsed*.55)*4}deg) rotateY(${angleY+Math.sin(elapsed*.35)*7}deg)`;
        frame=requestAnimationFrame(draw);
      }else tilt.style.transform='none';
    }
    function startWorld() {if(!frame){last=0;frame=requestAnimationFrame(draw);}}
    function stopWorld() {cancelAnimationFrame(frame);frame=0;last=0;}
    const arcade=new window.VoidShooter(world,{onLaunch:stopWorld,onIdle:startWorld});
    function paintInfection() {fungus.paint(spread.progress);}
    function resetEntrance(keepSurface=false) {
      entrance?.kill();entrance=null;
      document.querySelectorAll('.infection-suffocated').forEach(el=>el.classList.remove('infection-suffocated'));
      for(const item of damage){item.el.style.cssText=item.style;gsap.set(item.el,{clearProps:'opacity,visibility,filter,transform'});item.fragments?.forEach(part=>part.remove());}damage=[];entryCard?.remove();entryCard=null;entryAnchor=null;
      delete world.dataset.entry;world.classList.remove('is-entering');world.removeAttribute('aria-busy');
      stage.inert=copy.inert=worldHeader.inert=false;
      gsap.set(card,{clearProps:'visibility'});
      gsap.set([stage,copy,worldHeader,infection,mycelium,blood,$('.brand',worldHeader)],{clearProps:'opacity,visibility,transform,filter'});
      if(keepSurface){fungus.settle();world.classList.add('has-infection');}
      else{fungus.clear();world.classList.remove('has-infection');}
    }
    function enterWorld() {
      if(world.open)return;
      const origin=card.getBoundingClientRect();
      resetEntrance();
      gsap.set([world,hero],{clearProps:'opacity,visibility,transform'});
      const animated=!reduceMotion();
      if(animated){world.classList.add('is-entering');world.dataset.entry='spreading';world.setAttribute('aria-busy','true');}
      world.showModal();syncScrolling();resize();
      targetX=targetY=angleX=angleY=elapsed=energy=0;sparks=[];waves=[];
      tilt.style.transform='none';
      if(!animated){fungus.prepare(width,height,{x:.5,y:.5},[],null);fungus.settle();world.classList.add('has-infection');startWorld();$('#world-close').focus({preventScroll:true});return;}
      stopWorld();stage.inert=copy.inert=true;worldHeader.inert=false;
      gsap.set([stage,copy,canvas,$('.brand',worldHeader)],{autoAlpha:0});gsap.set(worldHeader,{autoAlpha:1});
      world.tabIndex=-1;world.focus({preventScroll:true});
      entryAnchor={x:(origin.left+origin.width*.5)/width,y:(origin.top+origin.height*.68)/height};
      spread.progress=0;paintInfection();
      entryCard=document.createElement('div');entryCard.className='world-entry-card';entryCard.setAttribute('aria-hidden','true');entryCard.inert=true;
      const replica=face.cloneNode(true);replica.removeAttribute('id');replica.removeAttribute('aria-label');replica.removeAttribute('data-liquid-glass');replica.tabIndex=-1;
      replica.style.cssText='width:100%;height:100%;aspect-ratio:auto;transform:none;--liquid-filter:none';
      entryCard.appendChild(replica);world.appendChild(entryCard);
      const sourceWidth=card.offsetWidth,sourceHeight=card.offsetHeight;
      let sourceAngle=-6;
      try{const orbitMatrix=new DOMMatrix(getComputedStyle(card.parentElement).transform);sourceAngle=Math.atan2(orbitMatrix.b,orbitMatrix.a)*180/Math.PI;}catch{}
      gsap.set(entryCard,{left:origin.left+(origin.width-sourceWidth)/2,top:origin.top+(origin.height-sourceHeight)/2,width:sourceWidth,height:sourceHeight,rotationZ:sourceAngle});
      const cardCoating=document.createElement('canvas');cardCoating.className='world-entry-fungus';cardCoating.width=Math.ceil(sourceWidth*1.16);cardCoating.height=Math.ceil(sourceHeight*1.16);entryCard.appendChild(cardCoating);
      const records=$$('.site-header,.hero-kicker,.home-name .line-inner,.hero-description,.hero-actions .button,.hero-details').map(el=>{
        const style=getComputedStyle(el),isText=el.matches('.hero-kicker,.home-name .line-inner,.hero-description,.hero-details');
        let r=el.getBoundingClientRect();
        return {el,style:el.style.cssText,computed:style,text:isText?el.textContent.trim():null,font:style.fontWeight+' '+style.fontSize+' '+style.fontFamily,direction:style.direction,glyphs:el.matches('.home-name .line-inner'),x:r.left,y:r.top,w:r.width,h:r.height};
      }).filter(r=>r.w>4&&r.h>4&&r.y+r.h>0&&r.y<height);
      damage=records;
      const components=records.map(({x,y,w,h,text,font,direction,glyphs})=>({x,y,w,h,text,font,direction,glyphs}));
      fungus.prepare(width,height,entryAnchor,components,cardCoating);
      world.classList.add('has-infection');
      gsap.set(card,{visibility:'hidden'});
      entrance=gsap.timeline({onComplete:()=>{
        resetEntrance(true);gsap.set(canvas,{clearProps:'opacity,visibility'});startWorld();$('#world-close').focus({preventScroll:true});
      }});
      entrance.to(spread,{progress:1,duration:14,ease:'none',onUpdate:paintInfection},0)
        .to(replica,{backgroundColor:'#100914',color:'#a894ad',duration:2.4},1.6)
        .to($('img',replica),{filter:'grayscale(1) brightness(.45)',duration:2.4},1.6)
        .to(replica,{autoAlpha:0,duration:.8},7.7)
        .to(entryCard,{autoAlpha:0,duration:.8},9.5)
        .call(()=>{world.dataset.entry='revealing';world.classList.remove('is-entering');startWorld();},[],14.05)
        .to(stage,{autoAlpha:1,duration:.15},14.1)
        .fromTo(blood,{autoAlpha:0,scale:.86,filter:'blur(9px) brightness(.12)'},{autoAlpha:1,scale:1,filter:'blur(0px) brightness(1)',duration:2.2,ease:'power2.inOut',clearProps:'filter,transform'},14.2)
        .to(mycelium,{autoAlpha:0,duration:.5},13.8)
        .to(canvas,{autoAlpha:1,duration:.8},15.5)
        .fromTo(copy,{y:14,autoAlpha:0},{y:0,autoAlpha:1,duration:.8,ease:'power3.out'},16.2)
        .to($('.brand',worldHeader),{autoAlpha:1,duration:.6},16.2);
      // Each attack starts only after its connected roots have wrapped that element.
      records.forEach((item,index)=>{
        const at=(fungus.components[index].arrival+.3)*7.84;
        if(!item.text){
          entrance.call(()=>{item.el.classList.add('infection-suffocated');item.el.querySelectorAll('button,a,.glass').forEach(el=>el.classList.add('infection-suffocated'));},[],at)
            .to(item.el,{backgroundColor:'#050407',color:'#35101a',scaleX:.94,scaleY:.85,rotation:-1.5,duration:.5,ease:'power2.inOut'},at)
            .to(item.el,{scaleX:.88,scaleY:.7,autoAlpha:0,filter:'blur(2px)',duration:.7},at+.55);
          return;
        }
        const parts=[];
        for(let half=0;half<2;half++){
          const part=document.createElement('div');part.className='infection-letter-fragment';part.setAttribute('aria-hidden','true');
          const replica=item.el.cloneNode(true);replica.removeAttribute('id');
          replica.style.cssText='position:absolute;inset:0;display:block;margin:0;padding:0;width:100%;height:100%;font:'+item.computed.font+';font-size:'+item.computed.fontSize+';line-height:'+item.computed.lineHeight+';color:'+item.computed.color+';direction:'+item.direction+';text-align:'+item.computed.textAlign+';letter-spacing:'+item.computed.letterSpacing;
          part.appendChild(replica);world.appendChild(part);gsap.set(part,{left:item.x,top:item.y,width:item.w,height:item.h,autoAlpha:0,clipPath:half?'polygon(0 51%,20% 47%,43% 54%,68% 48%,100% 52%,100% 100%,0 100%)':'polygon(0 0,100% 0,100% 52%,68% 48%,43% 54%,20% 47%,0 51%)'});parts.push(part);
          entrance.set(part,{autoAlpha:1},at).to(part,{x:half?6:-5,y:half?9:-7,rotation:half?1.4:-1.4,duration:.5,ease:'power2.inOut'},at).to(part,{autoAlpha:0,filter:'blur(2px)',duration:.65},at+.65);
        }
        item.fragments=parts;entrance.set(item.el,{visibility:'hidden'},at);
      });

    }
    let cardPress=null;
    card.addEventListener('pointerdown',event=>{if(event.isPrimary&&event.button===0)cardPress={id:event.pointerId,x:event.clientX,y:event.clientY};});
    card.addEventListener('pointercancel',()=>{cardPress=null;});
    card.addEventListener('pointerup',event=>{const press=cardPress;cardPress=null;if(press?.id===event.pointerId&&Math.hypot(event.clientX-press.x,event.clientY-press.y)<12)enterWorld();});
    card.addEventListener('click',enterWorld);
    closeWorld=()=>{
      if(!world.open||world.dataset.closing)return;
      world.dataset.closing='true';
      resetEntrance();gsap.set(canvas,{clearProps:'opacity,visibility'});
      arcade.stop();
      const finish=()=>{stopWorld();world.close();delete world.dataset.closing;gsap.set([world,hero],{clearProps:'opacity,visibility,transform'});card.focus({preventScroll:true});};
      if(reduceMotion())return finish();
      gsap.killTweensOf([world,hero]);
      gsap.to(hero,{scale:.65,rotationY:65,opacity:0,duration:.5,ease:'power3.in'});
      gsap.to(world,{opacity:0,duration:.45,delay:.15,onComplete:finish});
    };
    stage.addEventListener('pointerdown',event=>{
      if(world.dataset.arcade||world.dataset.entry)return;
      if(!event.isPrimary)return;
      pointer={id:event.pointerId,x:event.clientX,y:event.clientY,moved:false};
    });
    stage.addEventListener('pointermove',event=>{
      if(world.dataset.arcade||world.dataset.entry)return;
      if(reduceMotion())return;
      if(event.pointerType!=='mouse'&&pointer?.id!==event.pointerId)return;
      const bounds=stage.getBoundingClientRect();
      targetY=Math.max(-28,Math.min(28,((event.clientX-bounds.left)/bounds.width-.5)*56));
      targetX=Math.max(-20,Math.min(20,-((event.clientY-bounds.top)/bounds.height-.5)*40));
      if(pointer&&sparks.length<100){const box=world.getBoundingClientRect();sparks.push({x:event.clientX-box.left,y:event.clientY-box.top,vx:(Math.random()-.5)*35,vy:(Math.random()-.5)*35,life:.65,size:1.4,red:Math.random()>.5});}
      if(pointer&&Math.hypot(event.clientX-pointer.x,event.clientY-pointer.y)>8){pointer.moved=true;stage.setPointerCapture(event.pointerId);}
    });
    const release=event=>{if(pointer?.id!==event.pointerId)return;if(pointer.moved)blockPulseUntil=performance.now()+350;pointer=null;targetX=targetY=0;};
    stage.addEventListener('pointerup',release);stage.addEventListener('pointercancel',release);
    stage.addEventListener('pointerleave',()=>{if(!pointer)targetX=targetY=0;});
    $('#world-pulse').addEventListener('click',()=>{
      if(performance.now()<blockPulseUntil)return;
      if(world.dataset.entry)return;
      arcade.start();
    });
    new ResizeObserver(()=>{if(world.open){resize();if(reduceMotion())startWorld();}}).observe(world);
    document.addEventListener('visibilitychange',()=>{if(document.hidden)stopWorld();else if(world.open&&!world.dataset.arcade&&!world.dataset.entry)startWorld();});
    world.addEventListener('close',stopWorld);
    motionPreference.addEventListener('change',()=>{
      if(!world.open||world.dataset.arcade)return;
      if(world.dataset.entry&&reduceMotion()){resetEntrance(true);gsap.set(canvas,{clearProps:'opacity,visibility'});$('#world-close').focus({preventScroll:true});}
      if(!world.dataset.entry)startWorld();
    });
  }

  function setupGame() {
    const canvas = $('#snake'); if (!canvas) return;
    const ctx = canvas.getContext('2d'), cells = 13, unit = 20;
    let snake, food, direction, requested, running = false, started = false, timer = 0, score = 0;
    function placeFood() { do { food = { x: Math.floor(Math.random()*cells), y: Math.floor(Math.random()*cells) }; } while (snake.some(p=>p.x===food.x&&p.y===food.y)); }
    function draw() {
      ctx.clearRect(0, 0, 260, 260); ctx.fillStyle = '#d8dad1'; ctx.fillRect(0,0,260,260);
      ctx.strokeStyle = '#191b1e09'; ctx.lineWidth = 1;
      for (let i=0;i<=cells;i++) { ctx.beginPath(); ctx.moveTo(i*unit,0);ctx.lineTo(i*unit,260);ctx.stroke();ctx.beginPath();ctx.moveTo(0,i*unit);ctx.lineTo(260,i*unit);ctx.stroke(); }
      snake.forEach((p,i)=>{ctx.fillStyle=i?'#41463e':'#191b1e';ctx.beginPath();ctx.roundRect(p.x*unit+2,p.y*unit+2,unit-4,unit-4,4);ctx.fill();});
      ctx.fillStyle='#bc343a';ctx.beginPath();ctx.arc(food.x*unit+10,food.y*unit+10,5,0,Math.PI*2);ctx.fill();
    }
    function reset() { snake=[{x:6,y:6},{x:5,y:6},{x:4,y:6}];direction={x:1,y:0};requested=direction;score=0;placeFood();draw();$('#game-score').textContent=tr('Score: 0','امتیاز: ۰'); }
    function stop() { running=false;clearTimeout(timer);$('#game-pause').textContent=tr('Resume','ادامه'); }
    function tick() {
      if(!running)return;direction=requested;
      const head={x:(snake[0].x+direction.x+cells)%cells,y:(snake[0].y+direction.y+cells)%cells};
      const eating=head.x===food.x&&head.y===food.y;
      if(snake.slice(0,eating?snake.length:-1).some(p=>p.x===head.x&&p.y===head.y)){stop();started=false;$('#game-cover').hidden=false;$('#game-cover>span').textContent=tr('One more go?','یک بار دیگه؟');$('#game-start').textContent=tr('Play again','دوباره بازی کن');$('#game-pause').hidden=true;announce(tr(`Game over. Score ${score}.`, `بازی تمام شد. امتیاز ${number(score)}.`));return;}
      snake.unshift(head);
      if(eating){score++;$('#game-score').textContent=tr(`Score: ${score}`, `امتیاز: ${number(score)}`);if(snake.length===cells*cells){stop();announce(tr('You filled the board!','تمام صفحه را پر کردی!'));return;}placeFood();}else snake.pop();draw();timer=setTimeout(tick,145);
    }
    function change(name) { const values={up:{x:0,y:-1},down:{x:0,y:1},left:{x:-1,y:0},right:{x:1,y:0}};const next=values[name];if(next&&(next.x!==-direction.x||next.y!==-direction.y))requested=next; }
    $('#game-start').addEventListener('click',()=>{clearTimeout(timer);reset();started=true;running=true;$('#game-cover').hidden=true;$('#game-pause').hidden=false;$('#game-pause').textContent=tr('Pause','توقف');$('#game-instructions').textContent=tr('Swipe the board, or use WASD, arrow keys, or direction buttons.','روی صفحهٔ بازی بکشید، یا با کلیدهای WASD، جهت‌نما و دکمه‌های جهت حرکت کنید.');canvas.focus({preventScroll:true});timer=setTimeout(tick,145);});
    $('#game-pause').addEventListener('click',()=>{if(running)stop();else{running=true;$('#game-pause').textContent=tr('Pause','توقف');canvas.focus({preventScroll:true});tick();}});
    canvas.addEventListener('keydown',event=>{
      if(event.altKey||event.ctrlKey||event.metaKey||event.isComposing)return;
      const keys={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',KeyW:'up',KeyA:'left',KeyS:'down',KeyD:'right'};
      const next=keys[event.code]||keys[event.key];
      if(next&&started){event.preventDefault();change(next);}
      if(event.code==='Space'&&started){event.preventDefault();$('#game-pause').click();}
    });
    let swipe = null;
    canvas.addEventListener('pointerdown', event => {
      if(!running || !event.isPrimary || event.pointerType === 'mouse')return;
      swipe = { id:event.pointerId, x:event.clientX, y:event.clientY };
      canvas.setPointerCapture(event.pointerId);
    });
    function steerSwipe(event) {
      if(!running || !swipe || event.pointerId !== swipe.id)return;
      const dx=event.clientX-swipe.x, dy=event.clientY-swipe.y;
      if(Math.max(Math.abs(dx),Math.abs(dy))<16)return;
      change(Math.abs(dx)>Math.abs(dy) ? (dx>0?'right':'left') : (dy>0?'down':'up'));
      swipe.x=event.clientX;swipe.y=event.clientY;
    }
    canvas.addEventListener('pointermove', steerSwipe);
    canvas.addEventListener('pointerup', event => { if(event.pointerId===swipe?.id){steerSwipe(event);swipe=null;} });
    canvas.addEventListener('pointercancel', event => { if(event.pointerId===swipe?.id)swipe=null; });
    canvas.addEventListener('lostpointercapture', event => { if(event.pointerId===swipe?.id)swipe=null; });
    $$('[data-direction]').forEach(button=>button.addEventListener('click',()=>change(button.dataset.direction)));
    document.addEventListener('visibilitychange',()=>{if(document.hidden&&running)stop();});
    reset();
  }

  setupGallery(); setupProcess(); setupProcessPhotos(); setupGame(); setupLanguage(); setupSmoothScrolling(); setupLogoCard();
  let seen = false;
  try { seen = sessionStorage.getItem('void-intro-seen-v2') === '1' && sessionStorage.getItem('void-intro-reopen') !== '1'; sessionStorage.removeItem('void-intro-reopen'); } catch {}
  if (seen) beginPage(); else showIntro();
  window.addEventListener('load', () => window.ScrollTrigger?.refresh(), { once: true });
})();
