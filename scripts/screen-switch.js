// Phones always get the phone pages and computers the computer pages, whichever link was
// opened: each page knows its partner (same project, same light or dark) and switches to it
// when the screen is on the other side of 700px, the same line index.html uses. It also
// switches the moment the window crosses that line (e.g. Chrome's phone mode). Loaded in
// <head>, before anything is drawn.
(function () {
    // computer page: phone page (light names; the Dark versions pair up the same way)
    const PAIRS = {
        'BB.html': 'portfolio-mobile-light.html',
        'about.html': 'portfolio-mobile-light.html#about',
        'projects.html': 'portfolio-mobile-light.html#projects',
        'leafai.html': 'cropcare-mobile.html',
        'ontrack.html': 'inform-mobile.html',
        'LignTransport.html': 'lign-transport-mobile.html',
        'clostra.html': 'clostra-mobile.html',
        'roster.html': 'roster-mobile.html',
        'cropcare-case-study.html': 'cropcare-case-study-mobile.html',
        'ontrack-case-study.html': 'inform-case-study-mobile.html',
        'lign-case-study.html': 'lign-case-study-mobile.html',
    };
    const dark = name => name.replace('portfolio-mobile-light.html', 'portfolio-mobile-dark.html')
        .replace(/^(?!portfolio-mobile-dark)([^#]+)\.html/, '$1Dark.html');
    const ROUTES = {
        'bb.html': '/',
        'about.html': '/about',
        'projects.html': '/projects',
        'leafai.html': '/projects/crop-care',
        'ontrack.html': '/projects/on-track',
        'ligntransport.html': '/projects/lign-transport',
        'clostra.html': '/projects/clostra',
        'roster.html': '/projects/roster',
        'cropcare-case-study.html': '/case-studies/crop-care',
        'ontrack-case-study.html': '/case-studies/on-track',
        'lign-case-study.html': '/case-studies/lign-transport',
    };
    const toPhone = {}, toComputer = {};
    const routeToFile = {}, fileToRoute = {};
    function withMode(route, isDark) {
        return isDark ? (route === '/' ? '/dark' : '/dark' + route) : route;
    }

    Object.keys(PAIRS).forEach(function (computer) {
        const phone = PAIRS[computer];
        toPhone[computer.toLowerCase()] = phone;
        toPhone[dark(computer).toLowerCase()] = dark(phone);
        const route = ROUTES[computer.toLowerCase()];
        routeToFile[route] = computer;
        routeToFile[withMode(route, true)] = dark(computer);
        fileToRoute[computer.toLowerCase()] = route;
        fileToRoute[dark(computer).toLowerCase()] = withMode(route, true);
        // The phone homepage stands for Home, About and Projects; going back up it opens Home.
        const phoneFile = phone.split('#')[0];
        if (!toComputer[phoneFile.toLowerCase()]) {
            toComputer[phoneFile.toLowerCase()] = computer;
            toComputer[dark(phoneFile).toLowerCase()] = dark(computer);
        }
        if (!/^portfolio-mobile-/.test(phoneFile)) {
            fileToRoute[phoneFile.toLowerCase()] = route;
            fileToRoute[dark(phoneFile).toLowerCase()] = withMode(route, true);
        }
    });

    function pageFile(path) {
        const route = path.toLowerCase().replace(/\/+$/, '') || '/';
        if (routeToFile[route]) return routeToFile[route].toLowerCase();
        const name = route.split('/').pop() || 'index.html';
        return /\.html$/i.test(name) ? name : name + '.html';
    }

    function routeForPage(file, hash) {
        const path = file.toLowerCase().replace(/\/+$/, '') || '/';
        if (routeToFile[path]) return path;
        let name = path.split('/').pop();
        if (!/\.html$/i.test(name)) name += '.html';
        const isDark = /dark(?:\.html)?$/i.test(name);
        if (name === 'portfolio-mobile-light.html' || name === 'portfolio-mobile-dark.html') {
            if (hash === '#about') return withMode('/about', isDark);
            if (hash === '#projects') return withMode('/projects', isDark);
            return withMode('/', isDark);
        }
        return fileToRoute[name] || '/' + name.replace(/\.html$/i, '');
    }
    window.portfolioRouteForPage = routeForPage;

    const here = pageFile(location.pathname);
    const currentRoute = () => location.pathname.toLowerCase().replace(/\/+$/, '') || '/';
    const phone = window.matchMedia('(max-width: 700px)');
    // Switching cuts short the browser's crossfade between pages, which it reports as a
    // skipped transition; that's expected here, so it isn't left as an error.
    const quiet = e => { if (e.viewTransition) e.viewTransition.ready.catch(function () {}); };
    window.addEventListener('pagereveal', quiet);
    window.addEventListener('pageswap', quiet);
    function go() {
        const routePath = currentRoute();
        let target = (phone.matches ? toPhone : toComputer)[here];
        if (!target) {
            function normalizeAddress() {
                const canonicalPath = routeForPage(here, location.hash);
                const currentPath = currentRoute();
                if (!canonicalPath || canonicalPath === currentPath) return;
                const mobileHomeSection = /^portfolio-mobile-(light|dark)\.html$/i.test(here)
                    && (location.hash === '#about' || location.hash === '#projects');
                history.replaceState(history.state, '', canonicalPath + location.search + (mobileHomeSection ? '' : location.hash));
            }
            if (document.readyState === 'complete') normalizeAddress();
            else window.addEventListener('load', normalizeAddress, { once: true });
            return;
        }
        // From the phone homepage's Projects or About part, back to that computer page.
        const part = {
            '#projects': 'projects.html',
            '#about': 'about.html',
        }[location.hash] || {
            '/projects': 'projects.html',
            '/about': 'about.html',
            '/dark/projects': 'projectsDark.html',
            '/dark/about': 'aboutDark.html',
        }[routePath];
        if (!phone.matches && /^portfolio-mobile-/.test(here) && part) {
            target = /dark/.test(here) || routePath === '/dark' || routePath.indexOf('/dark/') === 0
                ? dark(part)
                : part;
            history.replaceState(history.state, '', location.pathname + location.search);   // the hash is used up
        }
        // Keep the section being looked at, unless the partner names its own (e.g. #projects),
        // and any preview settings (e.g. ?avatarDate=2026-10-31).
        const [file, hash] = target.split('#');
        window.screenSwitching = true;   // scripts/analytics.js leaves this page uncounted
        location.replace('/' + file.replace(/^\/+/, '') + location.search + (hash ? '#' + hash : location.hash));
    }
    go();
    if (phone.addEventListener) phone.addEventListener('change', go);
})();
