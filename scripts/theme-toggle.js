(function () {
    const root = document.documentElement;
    const body = document.body;
    const buttons = Array.from(document.querySelectorAll('.mode-btn'));
    const images = Array.from(document.querySelectorAll('img[data-theme-light][data-theme-dark]'));

    function applyTheme(theme, save) {
        const isDark = theme === 'dark';
        root.dataset.theme = theme;
        body.classList.toggle('dark-mode', isDark);
        buttons.forEach(function (button, index) {
            button.classList.toggle('active', index === (isDark ? 0 : 1));
        });
        images.forEach(function (image) {
            image.src = image.dataset[isDark ? 'themeDark' : 'themeLight'];
        });
        if (save) {
            try {
                localStorage.setItem('theme-preference', theme);
            } catch (error) {
                console.warn('Unable to save the theme preference.', error);
            }
        }
    }

    applyTheme(root.dataset.theme === 'dark' ? 'dark' : 'light', false);
    document.addEventListener('click', function (event) {
        const button = event.target instanceof Element ? event.target.closest('.mode-btn') : null;
        if (!button) return;
        event.preventDefault();
        event.stopImmediatePropagation();
        const update = function () {
            applyTheme(button === buttons[0] ? 'dark' : 'light', true);
            document.dispatchEvent(new Event('modechange'));
        };
        if (document.startViewTransition) document.startViewTransition(update);
        else update();
    }, true);
})();
