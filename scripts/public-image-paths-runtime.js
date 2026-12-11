/* Generated image aliases keep existing saved orders valid after web optimization. */
(function () {
    'use strict';
    const paths = window.FMD_PUBLIC_IMAGE_PATHS;
    const hermetica = new Map();
    for (const [source, target] of Object.entries(paths)) {
        if (source.startsWith('images/banda_sugeridas/hermetica/')) hermetica.set(source.split('/').pop(), target);
    }
    function resolve(value) {
        if (typeof value !== 'string' || !/images(?:\/|%2f)/i.test(value)) return value;
        try {
            const url = new URL(value, location.origin + '/');
            if (url.origin !== location.origin) return value;
            const source = decodeURIComponent(url.pathname).replace(/^\/+/, '');
            const target = paths[source] || (source.startsWith('images/banda_sugeridas/hermetica/') || source === 'images/remeras sin mangas/remera_hermetica_doble_sin_mangas.jpg' ? hermetica.get(source.split('/').pop()) : null);
            return target ? (/^https?:\/\//i.test(value) ? url.origin : '') + '/' + target + url.search + url.hash : value;
        } catch (_) { return value; }
    }
    function migrate(value) {
        if (typeof value === 'string') return resolve(value);
        if (Array.isArray(value)) return value.map(migrate);
        if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, migrate(item)]));
        return value;
    }
    try {
        const old = localStorage.getItem('fmd_cart');
        if (old) {
            const next = JSON.stringify(migrate(JSON.parse(old)));
            if (next !== old) localStorage.setItem('fmd_cart', next);
        }
    } catch (_) { /* A storage restriction must not prevent shopping. */ }
    window.FMDPublicImages = { resolve };
})();
