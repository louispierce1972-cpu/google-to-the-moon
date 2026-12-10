// Mobile navigation drawer toggle (presentation only — no app state).
(function () {
    'use strict';
    var app = document.getElementById('app');
    var burger = document.getElementById('tn-burger');
    if (!app || !burger) return;

    function setOpen(open) {
        app.classList.toggle('nav-open', open);
        burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    }

    burger.addEventListener('click', function (e) {
        e.stopPropagation();
        setOpen(!app.classList.contains('nav-open'));
    });

    var tabsWrap = document.getElementById('tn-tabs');
    if (tabsWrap) {
        tabsWrap.addEventListener('click', function (e) {
            if (e.target && e.target.closest && e.target.closest('.tn-tab')) {
                setOpen(false);
            }
        });
    }

    document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && app.classList.contains('nav-open')) setOpen(false);
    });

    window.addEventListener('resize', function () {
        if (window.innerWidth >= 600 && app.classList.contains('nav-open')) setOpen(false);
    });
})();
