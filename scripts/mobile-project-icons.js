(function () {
    var icons = {
        inform: 'project-icons/inform.svg',
        'crop-care': 'project-icons/crop-care.svg',
        lign: 'project-icons/lign.svg',
        clostra: 'project-icons/clostra.svg',
        roster: 'project-icons/roster.svg'
    };

    function inlineIcon(link) {
        var iconPath = icons[link.getAttribute('data-project-icon')];
        var title = link.querySelector('.m-title');
        if (!iconPath || !title) {
            return Promise.reject(new Error('Invalid mobile project icon target.'));
        }

        return fetch(iconPath + '?v=5').then(function (response) {
            if (!response.ok) throw new Error('Could not load ' + iconPath + ' (' + response.status + ').');
            return response.text();
        }).then(function (markup) {
            var parsed = new DOMParser().parseFromString(markup, 'image/svg+xml');
            var sourceSvg = parsed.documentElement;
            if (parsed.querySelector('parsererror') || sourceSvg.localName !== 'svg') {
                throw new Error('Invalid SVG icon: ' + iconPath);
            }

            var svg = document.importNode(sourceSvg, true);
            svg.classList.add('m-project-icon');
            svg.setAttribute('aria-hidden', 'true');
            svg.setAttribute('focusable', 'false');
            title.insertBefore(svg, title.firstChild);
        });
    }

    Promise.all(Array.from(document.querySelectorAll('.m-item-link[data-project-icon]')).map(inlineIcon))
        .catch(function (error) {
            console.error('Could not render mobile project icons:', error);
        });
})();
