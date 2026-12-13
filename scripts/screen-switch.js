// Keep desktop pages on the wide layout and switch to the matching mobile page at 768px and below.
(function () {
    const DESKTOP_TO_MOBILE = {
        '/': ['portfolio-mobile-light', 'portfolio-mobile-dark'],
        '/projects': ['portfolio-mobile-light#projects', 'portfolio-mobile-dark#projects'],
        '/about': ['portfolio-mobile-light#about', 'portfolio-mobile-dark#about'],
        '/clostra': ['clostra-mobile', 'clostra-mobileDark'],
        '/cropcare-case-study': ['cropcare-case-study-mobile', 'cropcare-case-study-mobileDark'],
        '/leafai': ['cropcare-mobile', 'cropcare-mobileDark'],
        '/lign-transport': ['lign-transport-mobile', 'lign-transport-mobileDark'],
        '/lign-case-study': ['lign-case-study-mobile', 'lign-case-study-mobileDark'],
        '/ontrack': ['inform-mobile', 'inform-mobileDark'],
        '/ontrack-case-study': ['inform-case-study-mobile', 'inform-case-study-mobileDark'],
        '/roster': ['roster-mobile', 'roster-mobileDark']
    };
    const LEGACY_TO_DESKTOP = {
        '/bb.html': '/', '/bbdark.html': '/', '/bb': '/',
        '/projects.html': '/projects', '/projectsdark.html': '/projects',
        '/about.html': '/about', '/aboutdark.html': '/about',
        '/clostra.html': '/clostra', '/clostradark.html': '/clostra',
        '/cropcare-case-study.html': '/cropcare-case-study',
        '/cropcare-case-studydark.html': '/cropcare-case-study',
        '/leafai.html': '/leafai', '/leafaidark.html': '/leafai',
        '/ligntransport.html': '/lign-transport',
        '/ligntransportdark.html': '/lign-transport',
        '/lign-case-study.html': '/lign-case-study',
        '/lign-case-studydark.html': '/lign-case-study',
        '/ontrack.html': '/ontrack', '/ontrackdark.html': '/ontrack',
        '/ontrack-case-study.html': '/ontrack-case-study',
        '/ontrack-case-studydark.html': '/ontrack-case-study',
        '/roster.html': '/roster', '/rosterdark.html': '/roster'
    };
    const MOBILE_TO_DESKTOP = {
        'clostra-mobile': '/clostra',
        'cropcare-case-study-mobile': '/cropcare-case-study',
        'cropcare-mobile': '/leafai',
        'inform-mobile': '/ontrack',
        'inform-case-study-mobile': '/ontrack-case-study',
        'lign-transport-mobile': '/lign-transport',
        'lign-case-study-mobile': '/lign-case-study',
        'roster-mobile': '/roster'
    };
    const MOBILE_PAIRS = [
        ['portfolio-mobile-light', 'portfolio-mobile-dark'],
        ['clostra-mobile', 'clostra-mobileDark'],
        ['cropcare-case-study-mobile', 'cropcare-case-study-mobileDark'],
        ['cropcare-mobile', 'cropcare-mobileDark'],
        ['inform-case-study-mobile', 'inform-case-study-mobileDark'],
        ['inform-mobile', 'inform-mobileDark'],
        ['lign-case-study-mobile', 'lign-case-study-mobileDark'],
        ['lign-transport-mobile', 'lign-transport-mobileDark'],
        ['roster-mobile', 'roster-mobileDark']
    ];
    const LOCAL_DESKTOP_PAGES = {
        '/': '/index.html',
        '/projects': '/projects.html',
        '/about': '/about.html',
        '/clostra': '/clostra.html',
        '/cropcare-case-study': '/cropcare-case-study.html',
        '/leafai': '/leafai.html',
        '/lign-transport': '/LignTransport.html',
        '/lign-case-study': '/lign-case-study.html',
        '/ontrack': '/ontrack.html',
        '/ontrack-case-study': '/ontrack-case-study.html',
        '/roster': '/roster.html'
    };
    const isLocalhost = location.hostname === '127.0.0.1' || location.hostname === 'localhost';
    const phone = window.matchMedia('(max-width: 768px)');
    const systemTheme = window.matchMedia('(prefers-color-scheme: dark)');
    const normalizedPath = function (pathname) {
        const path = (pathname.replace(/\/+$/, '') || '/').toLowerCase();
        return path === '/index.html' ? '/' : (LEGACY_TO_DESKTOP[path] || path);
    };
    const getTheme = function () {
        if (phone.matches) {
            if (isLocalhost) {
                const override = new URLSearchParams(location.search).get('theme');
                if (override === 'dark' || override === 'light') return override;
            }
            return systemTheme.matches ? 'dark' : 'light';
        }

        let preference;
        try {
            preference = localStorage.getItem('theme-preference');
        } catch (error) {
            console.warn('Unable to read the saved theme preference.', error);
        }
        if (preference === 'dark' || preference === 'light') return preference;
        return systemTheme.matches ? 'dark' : 'light';
    };
    const replace = function (path, hash) {
        if (isLocalhost && !/\.html$/i.test(path)) {
            path = LOCAL_DESKTOP_PAGES[path] || (path.replace(/\/+$/, '') + '.html');
        }
        const target = path + location.search + (hash || '');
        if (target === location.pathname + location.search + location.hash) return;
        window.screenSwitching = true;
        location.replace(target);
    };
    const mobileName = function (name, theme) {
        const pair = MOBILE_PAIRS.find(function (item) {
            return item.some(function (entry) { return entry.toLowerCase() === name.toLowerCase(); });
        });
        return pair ? pair[theme === 'dark' ? 1 : 0] : name;
    };
    const go = function () {
        const path = normalizedPath(location.pathname);
        const theme = getTheme();
        const isDark = theme === 'dark';
        const mobileFile = (location.pathname.replace(/\/+$/, '').split('/').pop() || '').toLowerCase();
        const mobileNameHere = mobileFile.replace(/\.html$/, '');
        const isMobileFile = MOBILE_PAIRS.some(function (pair) {
            return pair.some(function (name) { return name.toLowerCase() === mobileNameHere; });
        });

        if (phone.matches) {
            const desktopRoute = DESKTOP_TO_MOBILE[path];
            if (desktopRoute) {
                const target = desktopRoute[isDark ? 1 : 0];
                const parts = target.split('#');
                replace('/' + parts[0], parts[1] ? '#' + parts[1] : location.hash);
                return;
            }
            if (isMobileFile) {
                const target = mobileName(mobileNameHere, theme);
                if (target.toLowerCase() !== mobileNameHere) replace('/' + target, location.hash);
                return;
            }
            if (location.pathname.toLowerCase() !== path) replace(path, location.hash);
            return;
        }

        if (isMobileFile) {
            const pair = MOBILE_PAIRS.find(function (item) {
                return item.some(function (entry) { return entry.toLowerCase() === mobileNameHere; });
            });
            const mobileBase = pair ? pair[0] : mobileNameHere;
            let desktop = MOBILE_TO_DESKTOP[mobileBase];
            if (mobileBase.indexOf('portfolio-mobile-') === 0) {
                desktop = location.hash === '#about' ? '/about' :
                    (location.hash === '#projects' ? '/projects' : '/');
            }
            if (desktop) replace(desktop, location.hash);
            return;
        }
        if (location.pathname !== path) replace(path, location.hash);
    };

    go();
    if (phone.addEventListener) phone.addEventListener('change', go);
    else window.addEventListener('resize', go);
    if (systemTheme.addEventListener) {
        systemTheme.addEventListener('change', function () {
            if (phone.matches) go();
        });
    } else if (systemTheme.addListener) {
        systemTheme.addListener(function () {
            if (phone.matches) go();
        });
    }
})();
