/* SafePath · EP01 (US01 - US10): Rutas de evacuación adaptadas
   Responsable: Mihael Quispe Flores (NovaTeam)
   - Ruta según perfil: lee el perfil de movilidad y muestra una ruta paso a paso con datos fijos.
     Silla de ruedas, andador o "no puedo usar escaleras" -> ruta con rampas; sin limitación -> ruta más corta.
   - Ruta alternativa: el botón "Hay un obstáculo" cambia la ruta y muestra un aviso con el motivo.
   - Zona segura: al terminar los pasos aparece el mensaje de llegada con "Estoy a salvo" y "Necesito ayuda". */
(function () {
    'use strict';

    var PROFILE_KEY = 'safepath_accessibility_profile';
    var DESTINATION = 'Patio central · Zona segura Z\u20111';

    /* ---------- Datos fijos de la demostración (aula 302) ---------- */
    var ROUTES = {
        accessible: {
            type: 'Ruta accesible: sin escaleras, con rampas y ascensor de emergencia.',
            minutes: 3,
            steps: [
                { title: 'Sal del aula 302 y gira a la derecha.', detail: 'La puerta mide 90 cm y no tiene desnivel.', place: 'la puerta del aula 302' },
                { title: 'Baja por la rampa del pasillo B.', detail: 'Avanza despacio y sujétate del pasamanos. La rampa está a 15 m a tu derecha.', place: 'la rampa del pasillo B' },
                { title: 'Continúa recto 20 m hasta la puerta lateral.', detail: 'El piso es nivelado y antideslizante.', place: 'el pasillo hacia la puerta lateral' },
                { title: 'Cruza la puerta lateral y llega al patio central.', detail: 'Busca la señal verde de Zona segura Z-1.', place: 'la puerta lateral' }
            ],
            alternative: {
                reason: 'Te llevamos por el ascensor de emergencia del pasillo C, que tampoco tiene escaleras.',
                extraMinutes: 1,
                steps: [
                    { title: 'Regresa 10 m y gira a la izquierda hacia el pasillo C.', detail: 'Mantente pegado a la pared derecha.', place: 'el pasillo C' },
                    { title: 'Usa el ascensor de emergencia C hasta el primer piso.', detail: 'Es el ascensor con la señal verde. Funciona con energía de respaldo.', place: 'el ascensor de emergencia C' },
                    { title: 'Sal por la puerta lateral y llega al patio central.', detail: 'Busca la señal verde de Zona segura Z-1.', place: 'la puerta lateral' }
                ]
            }
        },
        standard: {
            type: 'Ruta más corta: puede incluir escaleras de emergencia.',
            minutes: 2,
            steps: [
                { title: 'Sal del aula 302 y gira a la izquierda.', detail: 'Camina sin correr y sin usar el ascensor normal.', place: 'la puerta del aula 302' },
                { title: 'Baja por la escalera de emergencia A.', detail: 'Usa el pasamanos y baja por el lado derecho.', place: 'la escalera de emergencia A' },
                { title: 'Sal por la puerta principal al patio central.', detail: 'Busca la señal verde de Zona segura Z-1.', place: 'la puerta principal' }
            ],
            alternative: {
                reason: 'Te llevamos por la escalera de emergencia B del pasillo C.',
                extraMinutes: 1,
                steps: [
                    { title: 'Ve al pasillo C y baja por la escalera de emergencia B.', detail: 'Está al fondo del pasillo, junto al extintor.', place: 'la escalera de emergencia B' },
                    { title: 'Sal por la puerta lateral y llega al patio central.', detail: 'Busca la señal verde de Zona segura Z-1.', place: 'la puerta lateral' }
                ]
            }
        }
    };

    var PROFILE_LABELS = {
        wheelchair: 'silla de ruedas',
        walker: 'andador o bastón',
        'no-stairs': 'no usa escaleras',
        none: 'sin limitación',
        unset: 'sin definir'
    };

    /* ---------- Elementos ---------- */
    var $ = function (id) { return document.getElementById(id); };
    var els = {
        badge: $('route-profile-badge'), missing: $('route-profile-missing'), summary: $('route-summary-body'),
        meta: $('route-meta'), type: $('route-type'), list: $('route-steps-list'), start: $('route-start-btn'),
        state: $('route-state-badge'), idle: $('route-guide-idle'), player: $('route-player'),
        banner: $('route-change-banner'), bannerTitle: $('route-change-title'), bannerDetail: $('route-change-detail'),
        progLabel: $('route-progress-label'), progPct: $('route-progress-pct'), progBar: $('route-progressbar'),
        progFill: $('route-progress-fill'), stepBox: $('route-step-box'), stepTitle: $('route-step-title'),
        stepDetail: $('route-step-detail'), prev: $('route-prev-btn'), next: $('route-next-btn'),
        speak: $('route-speak-btn'), obstacle: $('route-obstacle-btn'), arrival: $('route-arrival'),
        arrivalTitle: $('route-arrival-title'), arrivalDetail: $('route-arrival-detail'), safe: $('route-safe-btn'), help: $('route-help-btn'),
        restart: $('route-restart-btn'), feedback: $('route-feedback')
    };
    if (!els.list || !els.player) { return; }

    /* ---------- Estado ---------- */
    var state = { mobility: 'wheelchair', routeKey: 'accessible', steps: [], index: 0, changed: false, finished: false, guiding: false };

    function readProfile() {
        if (window.SafePathProfile && window.SafePathProfile.mobility) { return window.SafePathProfile; }
        try {
            var raw = window.localStorage.getItem(PROFILE_KEY);
            if (raw) { return JSON.parse(raw); }
        } catch (e) { /* almacenamiento no disponible */ }
        return { mobility: 'wheelchair' };
    }

    function routeKeyFor(mobility) {
        return mobility === 'none' ? 'standard' : 'accessible';
    }

    function setBadge(el, text, variant) {
        el.textContent = text;
        el.className = 'badge badge-' + variant;
    }

    /* ---------- US01 / US02 / US03 / US05 / US08: ruta según perfil ---------- */
    function renderSummary() {
        var route = ROUTES[state.routeKey];
        var steps = state.steps;
        var minutes = route.minutes + (state.changed ? route.alternative.extraMinutes : 0);
        els.meta.textContent = steps.length + ' pasos · ' + minutes + ' min aprox.' + (state.changed ? ' (ruta actualizada)' : '');
        els.type.textContent = route.type;
        els.list.innerHTML = '';
        steps.forEach(function (step, i) {
            var li = document.createElement('li');
            li.textContent = step.title;
            if (state.guiding && i < state.index) { li.className = 'done'; }
            if (state.guiding && i === state.index && !state.finished) { li.className = 'current'; li.setAttribute('aria-current', 'step'); }
            els.list.appendChild(li);
        });
    }

    function loadRouteFromProfile() {
        var profile = readProfile();
        state.mobility = profile.mobility || 'unset';
        var missing = state.mobility === 'unset';
        els.missing.hidden = !missing;
        els.summary.hidden = missing;
        if (missing) {
            setBadge(els.badge, 'Perfil: sin definir', 'amber');
            resetGuide();
            return;
        }
        state.routeKey = routeKeyFor(state.mobility);
        state.steps = ROUTES[state.routeKey].steps.slice();
        state.changed = false;
        setBadge(els.badge, 'Perfil: ' + PROFILE_LABELS[state.mobility], state.routeKey === 'accessible' ? 'teal' : 'emerald');
        resetGuide();
    }

    /* ---------- US04: guiado paso a paso ---------- */
    function renderStep() {
        var total = state.steps.length;
        var step = state.steps[state.index];
        var pct = Math.round(((state.index + 1) / total) * 100);
        els.progLabel.textContent = 'Paso ' + (state.index + 1) + ' de ' + total;
        els.progPct.textContent = pct + '%';
        els.progBar.setAttribute('aria-valuenow', String(pct));
        els.progFill.style.width = pct + '%';
        els.stepTitle.textContent = step.title;
        els.stepDetail.textContent = step.detail;
        els.prev.disabled = state.index === 0;
        els.next.textContent = state.index === total - 1 ? 'Llegué al final' : 'Siguiente paso';
        renderSummary();
    }

    function startGuide() {
        state.guiding = true;
        state.finished = false;
        state.index = 0;
        els.idle.hidden = true;
        els.arrival.hidden = true;
        els.player.hidden = false;
        els.feedback.textContent = '';
        setBadge(els.state, 'Evacuación en curso', 'teal');
        renderStep();
        els.next.focus();
    }

    function resetGuide() {
        state.guiding = false;
        state.finished = false;
        state.index = 0;
        els.player.hidden = true;
        els.arrival.hidden = true;
        els.banner.hidden = true;
        els.feedback.classList.remove('status-alert');
        els.idle.hidden = false;
        els.feedback.textContent = '';
        setBadge(els.state, 'Sin iniciar', 'amber');
        if (state.steps.length) { renderSummary(); }
    }

    /* ---------- US06 / US07 / US09: obstáculo y ruta alternativa ---------- */
    function reportObstacle() {
        var route = ROUTES[state.routeKey];
        var blocked = state.steps[state.index];
        if (state.changed) {
            els.bannerTitle.textContent = 'No hay otra ruta verificada';
            els.bannerDetail.textContent = 'Reportaste otro obstáculo en ' + blocked.place +
                '. Quédate en un lugar seguro y pulsa "Necesito ayuda" para avisar a tu red de cuidadores.';
            els.banner.hidden = false;
            showArrivalActionsOnly();
            return;
        }
        var done = state.steps.slice(0, state.index);
        state.steps = done.concat(route.alternative.steps);
        state.changed = true;
        els.bannerTitle.textContent = 'Cambiamos tu ruta';
        els.bannerDetail.textContent = 'Reportaste un obstáculo en ' + blocked.place + '. ' + route.alternative.reason +
            ' Tu destino sigue siendo ' + DESTINATION + '.';
        els.banner.hidden = false;
        setBadge(els.state, 'Ruta actualizada', 'amber');
        renderStep();
        els.feedback.textContent = 'Nueva ruta: continúas desde el paso ' + (state.index + 1) + '.';
    }

    /* ---------- US10: llegada a la zona segura ---------- */
    function finishRoute() {
        state.finished = true;
        state.index = state.steps.length;
        els.player.hidden = true;
        els.arrival.hidden = false;
        els.arrival.classList.remove('arrival-stopped');
        els.arrivalTitle.textContent = 'Llegaste a la zona segura';
        els.arrivalDetail.textContent = DESTINATION + '. Quédate aquí y sigue las indicaciones de los brigadistas.';
        els.safe.hidden = false;
        setBadge(els.state, 'En zona segura', 'emerald');
        renderSummary();
        els.arrivalTitle.focus();
    }

    function showArrivalActionsOnly() {
        els.player.hidden = true;
        els.arrival.hidden = false;
        els.arrival.classList.add('arrival-stopped');
        els.arrivalTitle.textContent = 'Detente en un lugar seguro';
        els.arrivalDetail.textContent = 'No encontramos otra ruta sin obstáculos desde aquí. Pide ayuda y espera a tu cuidador o a los brigadistas.';
        els.safe.hidden = true;
        els.feedback.textContent = '';
        setBadge(els.state, 'Detenido por obstáculo', 'red');
        els.help.focus();
    }

    function reportStatus(status) {
        var safe = status === 'safe';
        els.feedback.textContent = safe
            ? 'Registramos que estás a salvo y avisamos a tu red de cuidadores.'
            : 'Enviamos tu solicitud de ayuda con tu ubicación a tu red de cuidadores.';
        els.feedback.classList.toggle('status-alert', !safe);
        window.dispatchEvent(new CustomEvent('safepath:route-status', {
            detail: { status: status, destination: DESTINATION, reachedSafeZone: state.finished }
        }));
    }

    function speakStep() {
        var step = state.steps[state.index];
        if (!step) { return; }
        if (!('speechSynthesis' in window)) {
            els.feedback.textContent = 'Tu navegador no permite leer en voz alta.';
            return;
        }
        window.speechSynthesis.cancel();
        var u = new SpeechSynthesisUtterance(step.title + ' ' + step.detail);
        u.lang = 'es-PE';
        u.rate = 0.9;
        window.speechSynthesis.speak(u);
    }

    /* ---------- Eventos ---------- */
    els.start.addEventListener('click', startGuide);
    els.next.addEventListener('click', function () {
        if (state.index < state.steps.length - 1) { state.index++; renderStep(); }
        else { finishRoute(); }
    });
    els.prev.addEventListener('click', function () {
        if (state.index > 0) { state.index--; renderStep(); }
    });
    els.speak.addEventListener('click', speakStep);
    els.obstacle.addEventListener('click', reportObstacle);
    els.safe.addEventListener('click', function () { reportStatus('safe'); });
    els.help.addEventListener('click', function () { reportStatus('help'); });
    els.restart.addEventListener('click', function () { loadRouteFromProfile(); startGuide(); });

    window.addEventListener('safepath:profile-changed', loadRouteFromProfile);
    window.addEventListener('storage', function (e) { if (e.key === PROFILE_KEY) { loadRouteFromProfile(); } });

    loadRouteFromProfile();
})();
