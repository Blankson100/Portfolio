// The phone project pages (built by tools/build-case-studies.js): the moon/sun switch and
// Back, both pinned at the top.
// - The switch changes mode in place with the blur crossfade, so Listen keeps talking and the
//   place stays. The address becomes the other mode's page (body data-light-page /
//   data-dark-page); links and images with data-light / data-dark follow the mode.
// - Back goes straight back when it leads where we came from (that page opens where it was
//   left), otherwise to its address.
// - Once the page scrolls under them, a soft disc fades in behind both.
(function () {
    const body = document.body, btn = document.querySelector('.m-mode'), back = document.querySelector('.m-back');
    const hapticTargets = 'a.m-item-link, button, .m-act, .m-go, .m-back, .m-mode';
    document.addEventListener('pointerdown', function (event) {
        if (event.pointerType !== 'touch' && event.pointerType !== 'pen') return;
        const target = event.target instanceof Element ? event.target.closest(hapticTargets) : null;
        if (!target || target.hasAttribute('disabled') || target.getAttribute('aria-disabled') === 'true') return;
        if (typeof navigator.vibrate === 'function') navigator.vibrate(12);
    }, { passive: true });

    if (btn && btn.tagName === 'A') {
        btn.addEventListener('click', function () {
            try {
                localStorage.setItem('theme-preference', body.classList.contains('dark-mode') ? 'light' : 'dark');
            } catch (error) {
                console.warn('Unable to save the theme preference.', error);
            }
        });
        return;
    }

    const ICON = {
        moon: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20.5 14.2A8.5 8.5 0 1 1 9.8 3.5a6.6 6.6 0 0 0 10.7 10.7z"/></svg>',
        sun: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4L6 18M18 6l1.4-1.4"/></svg>',
    };

    if (btn) {
        btn.addEventListener('click', function () {
            const dark = !body.classList.contains('dark-mode');
            function apply() {
                body.classList.toggle('dark-mode', dark);
                try {
                    localStorage.setItem('theme-preference', dark ? 'dark' : 'light');
                } catch (error) {
                    console.warn('Unable to save the theme preference.', error);
                }
                btn.innerHTML = dark ? ICON.sun : ICON.moon;
                btn.setAttribute('aria-label', 'Switch to ' + (dark ? 'light' : 'dark') + ' mode');
                document.querySelectorAll('a[data-light]').forEach(function (a) { a.setAttribute('href', dark ? a.dataset.dark : a.dataset.light); });
                document.querySelectorAll('img[data-light]').forEach(function (img) {
                    const src = dark ? img.dataset.dark : img.dataset.light;
                    if (img.getAttribute('src') === src) return;
                    // its tiny preview shows until the other mode's cover has arrived
                    if (img.dataset.previewLight) img.style.backgroundImage = 'url(' + (dark ? img.dataset.previewDark : img.dataset.previewLight) + ')';
                    img.src = src;
                });
                history.replaceState(history.state, '', (dark ? body.dataset.darkPage : body.dataset.lightPage) + location.search + location.hash);
                document.dispatchEvent(new Event('modechange'));
            }
            if (document.startViewTransition) document.startViewTransition(apply);
            else apply();
        });
    }

    // A cover's tiny preview steps aside once the full cover has arrived (the covers have
    // see-through corners it would otherwise show behind). It comes back while a mode switch
    // loads the other cover, and goes again when that arrives.
    document.querySelectorAll('img[data-preview-light]').forEach(function (img) {
        function arrived() { if (img.complete && img.naturalWidth) img.style.backgroundImage = 'none'; }
        img.addEventListener('load', arrived);
        arrived();
    });

    if (back) {
        back.addEventListener('click', function (e) {
            const from = document.referrer ? new URL(document.referrer).pathname.replace(/\/+$/, '') : '';
            const target = new URL(back.getAttribute('href'), location.href).pathname.replace(/\/+$/, '');
            if (from && from === target) { e.preventDefault(); history.back(); }
        });
    }

    function update() {
        const floating = window.scrollY > 8;
        if (btn) btn.classList.toggle('is-floating', floating);
        if (back) back.classList.toggle('is-floating', floating);
    }
    window.addEventListener('scroll', update, { passive: true });
    update();
})();
