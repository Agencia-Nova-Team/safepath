import { app } from "./firebase-config.js";

console.log("Conexión exitosa con Firebase. Proyecto:", app.options.projectId);

/* SafePath – Landing page · NovaTeam */
(function () {
    'use strict';

    /* ---------- Formulario de contacto ---------- */
    var form = document.getElementById('contact-form');
    var aviso = document.getElementById('notice-modal');
    var btnCerrar = document.getElementById('notice-close');
    var ultimoFoco = null;

    if (form) {
        var error = document.createElement('p');
        error.className = 'form-error';
        error.setAttribute('role', 'alert');
        form.appendChild(error);

        form.addEventListener('submit', function (e) {
            e.preventDefault();
            var nombre = form.elements['nombre'];
            var correo = form.elements['correo'];
            var mensaje = form.elements['mensaje'];
            [nombre, correo, mensaje].forEach(function (c) { c.classList.remove('invalid'); });

            var msg = '';
            if (nombre.value.trim().length < 2) { msg = 'Escribe tu nombre completo.'; nombre.classList.add('invalid'); }
            else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo.value.trim())) { msg = 'Escribe un correo electrónico válido.'; correo.classList.add('invalid'); }
            else if (mensaje.value.trim().length < 10) { msg = 'El mensaje debe tener al menos 10 caracteres.'; mensaje.classList.add('invalid'); }

            error.textContent = msg;
            if (msg) { form.querySelector('.invalid').focus(); return; }
            form.reset();
            abrirAviso();
        });
    }

    function abrirAviso() {
        ultimoFoco = document.activeElement;
        aviso.hidden = false;
        btnCerrar.focus();
    }

    function cerrarAviso() {
        aviso.hidden = true;
        if (ultimoFoco) { ultimoFoco.focus(); }
    }

    if (aviso) {
        btnCerrar.addEventListener('click', cerrarAviso);
        aviso.addEventListener('click', function (e) { if (e.target === aviso) { cerrarAviso(); } });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !aviso.hidden) { cerrarAviso(); } });
    }

    /* ---------- Enlace activo del menú según la sección visible ---------- */
    var enlaces = document.querySelectorAll('header nav a[href^="#"]');
    if ('IntersectionObserver' in window && enlaces.length) {
        var observador = new IntersectionObserver(function (entradas) {
            entradas.forEach(function (entrada) {
                if (entrada.isIntersecting) {
                    enlaces.forEach(function (a) {
                        a.classList.toggle('active', a.getAttribute('href') === '#' + entrada.target.id);
                    });
                }
            });
        }, { rootMargin: '-40% 0px -50% 0px' });
        enlaces.forEach(function (a) {
            var seccion = document.querySelector(a.getAttribute('href'));
            if (seccion) { observador.observe(seccion); }
        });
    }

    /* ---------- Contador de caracteres del mensaje ---------- */
    var campoMensaje = document.getElementById('c-message');
    var contador = document.getElementById('char-counter');
    if (campoMensaje && contador) {
        var maximo = campoMensaje.maxLength;
        var actualizarContador = function () {
            contador.textContent = campoMensaje.value.length + '/' + maximo;
        };
        campoMensaje.addEventListener('input', actualizarContador);
        if (form) { form.addEventListener('reset', function () { setTimeout(actualizarContador, 0); }); }
    }

    /* ---------- Botón «Volver arriba» ---------- */
    var subir = document.getElementById('scroll-top');
    if (subir) {
        window.addEventListener('scroll', function () {
            subir.hidden = window.scrollY < 400;
        });
    }

    /* ---------- Menú desplegable en móvil ---------- */
    var navToggle = document.querySelector('.nav-toggle');
    var menuPrincipal = document.getElementById('main-menu');

    if (navToggle && menuPrincipal) {
        navToggle.addEventListener('click', function () {
            var abierto = menuPrincipal.classList.toggle('open');
            navToggle.setAttribute('aria-expanded', String(abierto));
            navToggle.setAttribute('aria-label', abierto ? 'Cerrar menú de navegación' : 'Abrir menú de navegación');
        });

        menuPrincipal.querySelectorAll('a').forEach(function (enlace) {
            enlace.addEventListener('click', function () {
                menuPrincipal.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
            });
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && menuPrincipal.classList.contains('open')) {
                menuPrincipal.classList.remove('open');
                navToggle.setAttribute('aria-expanded', 'false');
                navToggle.setAttribute('aria-label', 'Abrir menú de navegación');
                navToggle.focus();
            }
        });
    }

    var PROFILE_KEY = 'safepath_accessibility_profile';
    var mobilityLabels = {
        wheelchair: 'Uso silla de ruedas',
        walker: 'Necesito andador o bastón',
        'no-stairs': 'No puedo usar escaleras',
        none: 'Sin limitación de movilidad',
        unset: 'Sin definir'
    };

    var defaultProfile = {
        mobility: 'wheelchair',
        voice: true,
        visual: true,
        largeText: false,
        vibration: false,
        support: 'needs-support',
        shareWithCaregiver: true,
        updatedAt: '03/12/2026 17:45'
    };

    function loadProfile() {
        try {
            var raw = localStorage.getItem(PROFILE_KEY);
            if (raw) {
                return Object.assign({}, defaultProfile, JSON.parse(raw));
            }
        } catch (err) { /* ignore storage errors */ }
        return Object.assign({}, defaultProfile);
    }

    var currentProfile = loadProfile();
    window.SafePathProfile = currentProfile;

    var profileForm = document.getElementById('profile-form');
    var profileCancelBtn = document.getElementById('profile-cancel');
    var profileFeedback = document.getElementById('profile-feedback');
    var profileBadge = document.getElementById('profile-status-badge');
    var caregiverShareBox = document.getElementById('caregiver-share-box');

    function syncFormFromProfile(profile) {
        if (!profileForm) return;
        var mobRadio = profileForm.querySelector('input[name="mobility"][value="' + profile.mobility + '"]');
        if (mobRadio) mobRadio.checked = true;
        var supRadio = profileForm.querySelector('input[name="support"][value="' + profile.support + '"]');
        if (supRadio) supRadio.checked = true;

        document.getElementById('pref-voice').checked = !!profile.voice;
        document.getElementById('pref-visual').checked = !!profile.visual;
        document.getElementById('pref-large-text').checked = !!profile.largeText;
        document.getElementById('pref-vibration').checked = !!profile.vibration;
        document.getElementById('pref-share-caregiver').checked = !!profile.shareWithCaregiver;
    }

    function updateCaregiverPreview() {
        if (!caregiverShareBox) return;
        if (!currentProfile.shareWithCaregiver) {
            caregiverShareBox.innerHTML =
                '<strong>Privacidad activa:</strong> Tus necesidades de movilidad y apoyo no se muestran al cuidador sin tu autorización.';
            return;
        }
        var supportText = currentProfile.support === 'needs-support'
            ? 'Necesita apoyo para desplazarse'
            : 'Puede desplazarse sin acompañante';
        caregiverShareBox.innerHTML =
            '<strong>Visible para tu cuidador vinculado:</strong> ' +
            mobilityLabels[currentProfile.mobility] + ' · ' + supportText + '.';
    }

    function updateProfileBadge() {
        if (!profileBadge) return;
        if (currentProfile.mobility === 'unset') {
            profileBadge.textContent = 'Pendiente de definir';
            profileBadge.className = 'badge badge-amber';
        } else {
            profileBadge.textContent = mobilityLabels[currentProfile.mobility];
            profileBadge.className = 'badge badge-teal';
        }
    }

    if (profileForm) {
        syncFormFromProfile(currentProfile);
        updateProfileBadge();
        updateCaregiverPreview();

        profileForm.addEventListener('submit', function (e) {
            e.preventDefault();
            var mobChecked = profileForm.querySelector('input[name="mobility"]:checked');
            var supChecked = profileForm.querySelector('input[name="support"]:checked');
            var wantVibration = document.getElementById('pref-vibration').checked;

            var now = new Date();
            var stamp = String(now.getDate()).padStart(2, '0') + '/' +
                String(now.getMonth() + 1).padStart(2, '0') + '/' +
                now.getFullYear() + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' +
                String(now.getMinutes()).padStart(2, '0');

            currentProfile = {
                mobility: mobChecked ? mobChecked.value : 'unset',
                voice: document.getElementById('pref-voice').checked,
                visual: document.getElementById('pref-visual').checked,
                largeText: document.getElementById('pref-large-text').checked,
                vibration: wantVibration,
                support: supChecked ? supChecked.value : 'needs-support',
                shareWithCaregiver: document.getElementById('pref-share-caregiver').checked,
                updatedAt: stamp
            };

            window.SafePathProfile = currentProfile;
            try { localStorage.setItem(PROFILE_KEY, JSON.stringify(currentProfile)); } catch (err) { /* ignore */ }

            var note = 'Perfil guardado (' + stamp + '). ';
            if (currentProfile.mobility === 'unset') {
                note += 'Aviso: aún no definiste tu movilidad; las rutas no estarán filtradas por accesibilidad.';
            } else {
                note += 'Las rutas se adaptarán a: ' + mobilityLabels[currentProfile.mobility] + '.';
            }

            if (wantVibration && !('vibrate' in navigator)) {
                note += ' Nota: este dispositivo no admite vibración háptica; se mantendrá el aviso visual.';
            }

            profileFeedback.textContent = note;
            updateProfileBadge();
            updateCaregiverPreview();
            renderSavedRoute();
            applyStepAccessibilityClasses();

            window.dispatchEvent(new CustomEvent('safepath:profile-changed', { detail: currentProfile }));
        });

        if (profileCancelBtn) {
            profileCancelBtn.addEventListener('click', function () {
                syncFormFromProfile(currentProfile);
                profileFeedback.textContent = 'Edición cancelada. Se conserva tu configuración anterior.';
            });
        }
    }

    var gpsSelect = document.getElementById('gps-scenario-select');
    var gpsBadge = document.getElementById('gps-state-badge');
    var gpsNoSignalBanner = document.getElementById('gps-no-signal-banner');
    var gpsBannerDetail = document.getElementById('gps-banner-detail');
    var gpsRetryBtn = document.getElementById('gps-retry-btn');
    var gpsLocationPanel = document.getElementById('gps-location-panel');
    var planMismatchBanner = document.getElementById('plan-mismatch-banner');
    var savedRouteBox = document.getElementById('saved-route-box');
    var toggleSavedBtn = document.getElementById('toggle-saved-route');
    var toggleUnknownDateBtn = document.getElementById('toggle-unknown-date');

    var hasSavedRoute = true;
    var hasKnownTimestamp = true;
    var lastSavedTimestamp = '03/12/2026 17:45';

    function renderGpsState() {
        if (!gpsSelect || !gpsLocationPanel) return;
        var mode = gpsSelect.value;

        if (mode === 'no-signal') {
            gpsBadge.textContent = 'Sin señal GPS';
            gpsBadge.className = 'badge badge-red';
            gpsNoSignalBanner.hidden = false;
            gpsBannerDetail.textContent = hasKnownTimestamp
                ? 'Última actualización guardada: ' + lastSavedTimestamp + '. Mostrando recorrido local almacenado.'
                : 'Actualización desconocida. Mostrando recorrido local almacenado.';
            gpsLocationPanel.innerHTML =
                '<strong>Estado de ubicación:</strong> No se pudo obtener posición satelital ni conexión de datos. ' +
                'No se asignan coordenadas supuestas.';
            return;
        }

        gpsNoSignalBanner.hidden = true;

        if (mode === 'active') {
            gpsBadge.textContent = 'GPS activo';
            gpsBadge.className = 'badge badge-emerald';
            gpsLocationPanel.innerHTML =
                '<strong>Ubicación actual disponible:</strong> Zona de referencia Santiago de Surco, Lima ' +
                '(precisión estimada: ±12 m · actualizado: ' + lastSavedTimestamp + ').';
        } else if (mode === 'low-accuracy') {
            gpsBadge.textContent = 'Baja precisión';
            gpsBadge.className = 'badge badge-amber';
            gpsLocationPanel.innerHTML =
                '<strong>Advertencia de precisión:</strong> El dispositivo reporta ubicación aproximada (±180 m). ' +
                'No se marca un punto exacto dentro del inmueble.';
        } else if (mode === 'denied') {
            gpsBadge.textContent = 'Permiso denegado';
            gpsBadge.className = 'badge badge-red';
            gpsLocationPanel.innerHTML =
                '<strong>Permiso de ubicación desactivado:</strong> Activa el permiso de ubicación en los ajustes de tu ' +
                'navegador o celular para calcular rutas desde tu posición actual.';
        }
    }

    function renderSavedRoute() {
        if (!savedRouteBox) return;

        if (!hasSavedRoute) {
            planMismatchBanner.hidden = true;
            savedRouteBox.innerHTML =
                '<strong>Sin datos locales:</strong> No hay planes de evacuación guardados para uso sin conexión.';
            return;
        }

        if (currentProfile.mobility === 'wheelchair') {
            planMismatchBanner.hidden = false;
            planMismatchBanner.innerHTML =
                '<strong>Revisión de compatibilidad:</strong> El plan previo del domicilio incluye un escalón en la salida ' +
                'secundaria que no coincide con tu perfil de silla de ruedas. Usa la rampa principal del patio.';
        } else if (currentProfile.mobility === 'unset') {
            planMismatchBanner.hidden = false;
            planMismatchBanner.innerHTML =
                '<strong>Orientación general (no personalizada):</strong> Define tu movilidad en el perfil para filtrar escaleras.';
        } else {
            planMismatchBanner.hidden = true;
        }

        var dateLabel = hasKnownTimestamp ? lastSavedTimestamp : 'Actualización desconocida';
        var stepsHtml = currentProfile.mobility === 'wheelchair' || currentProfile.mobility === 'no-stairs' || currentProfile.mobility === 'walker'
            ? '<li>Paso 1: Sal por el pasillo principal nivelado (sin escaleras).</li>' +
            '<li>Paso 2: Desciende por la rampa oeste con pasamanos.</li>' +
            '<li>Paso 3: Ubícate en el círculo de seguridad del patio exterior.</li>'
            : '<li>Paso 1: Dirígete a la salida señalizada más cercana.</li>' +
            '<li>Paso 2: Baja con calma sin correr hasta el primer nivel.</li>' +
            '<li>Paso 3: Permanece en la zona segura exterior.</li>';

        savedRouteBox.innerHTML =
            '<p><strong>Plan previo del domicilio</strong> · Guardado: <span>' + dateLabel + '</span></p>' +
            '<p class="muted-text">Referencia preventiva: al estar sin conexión no refleja bloqueos ni alertas en tiempo real.</p>' +
            '<ul>' + stepsHtml + '</ul>';
    }

    if (gpsSelect) {
        gpsSelect.addEventListener('change', renderGpsState);
        renderGpsState();
    }

    if (gpsRetryBtn) {
        gpsRetryBtn.addEventListener('click', function () {
            gpsSelect.value = 'active';
            var now = new Date();
            lastSavedTimestamp = String(now.getDate()).padStart(2, '0') + '/' +
                String(now.getMonth() + 1).padStart(2, '0') + '/' +
                now.getFullYear() + ' ' +
                String(now.getHours()).padStart(2, '0') + ':' +
                String(now.getMinutes()).padStart(2, '0');
            renderGpsState();
            renderSavedRoute();
        });
    }

    if (toggleSavedBtn) {
        toggleSavedBtn.addEventListener('click', function () {
            hasSavedRoute = !hasSavedRoute;
            toggleSavedBtn.textContent = hasSavedRoute ? 'Simular sin ruta guardada' : 'Restaurar ruta guardada';
            renderSavedRoute();
        });
    }

    if (toggleUnknownDateBtn) {
        toggleUnknownDateBtn.addEventListener('click', function () {
            hasKnownTimestamp = !hasKnownTimestamp;
            toggleUnknownDateBtn.textContent = hasKnownTimestamp ? 'Probar fecha desconocida' : 'Restaurar fecha y hora';
            renderGpsState();
            renderSavedRoute();
        });
    }

    renderSavedRoute();

    var drillRoleSelect = document.getElementById('drill-role');
    var drillEmergencySelect = document.getElementById('drill-emergency');
    var drillStartBtn = document.getElementById('drill-start-btn');
    var drillPlayer = document.getElementById('drill-player');
    var drillModeBadge = document.getElementById('drill-mode-badge');
    var drillProgressLabel = document.getElementById('drill-progress-label');
    var drillProgressPct = document.getElementById('drill-progress-pct');
    var drillProgressBar = document.getElementById('drill-progressbar');
    var drillProgressFill = document.getElementById('drill-progress-fill');
    var drillStepBox = document.getElementById('drill-step-box');
    var drillStepTitle = document.getElementById('drill-step-title');
    var drillStepText = document.getElementById('drill-step-text');
    var drillSpeakBtn = document.getElementById('drill-speak-btn');
    var drillPrevBtn = document.getElementById('drill-prev-btn');
    var drillNextBtn = document.getElementById('drill-next-btn');
    var drillExitBtn = document.getElementById('drill-exit-btn');
    var drillSummaryBox = document.getElementById('drill-summary-box');

    var drillScripts = {
        'older-adult': {
            sismo: [
                { title: 'Paso 1: Mantén la calma y ubícate en zona interna', text: 'Aléjate de ventanas y objetos que puedan caer mientras dura el movimiento sísmico.' },
                { title: 'Paso 2: Toma tu apoyo de movilidad', text: 'Asegura tu bastón, andador o frenos de silla de ruedas antes de iniciar el desplazamiento.' },
                { title: 'Paso 3: Avanza por la ruta sin escaleras', text: 'Sigue el pasillo nivelado y la rampa señalizada evitando aglomeraciones.' },
                { title: 'Paso 4: Llega a la zona segura exterior', text: 'Ubícate en el punto de reunión despejado y confirma tu llegada en modo práctica.' }
            ],
            incendio: [
                { title: 'Paso 1: Identifica el origen del humo', text: 'No abras puertas calientes y mantente agachado si hay humo en el ambiente.' },
                { title: 'Paso 2: Usa la salida accesible libre de humo', text: 'Desplázate por la ruta horizontal hacia la salida exterior más cercana sin usar ascensores.' },
                { title: 'Paso 3: Cierra puertas a tu paso sin llave', text: 'Esto ayuda a frenar el avance del humo mientras evacúas hacia el exterior.' },
                { title: 'Paso 4: Permanece en el punto de encuentro', text: 'Aléjate de la fachada del edificio y espera indicaciones de los brigadistas.' }
            ],
            inundacion: [
                { title: 'Paso 1: Desconecta equipos eléctricos cercanos', text: 'Evita el contacto con cables o tomacorrientes si hay ingreso de agua en el piso.' },
                { title: 'Paso 2: Dirígete a una zona elevada accesible', text: 'Utiliza rampas interiores o accesos seguros hacia un nivel alto previamente definido.' },
                { title: 'Paso 3: Evita cruzar corrientes de agua', text: 'No intentes atravesar zonas inundadas donde no se distinga el suelo.' },
                { title: 'Paso 4: Mantente en resguardo y reporta situación', text: 'Espera en el área elevada hasta confirmar que el entorno es seguro.' }
            ]
        },
        caregiver: {
            sismo: [
                { title: 'Paso 1: Verifica el perfil de apoyo del familiar', text: 'Revisa si utiliza silla de ruedas o andador antes de guiar el traslado.' },
                { title: 'Paso 2: Asegura el entorno inmediato', text: 'Retira obstáculos del pasillo y acompaña con indicaciones verbales breves y tranquilas.' },
                { title: 'Paso 3: Acompaña por la ruta sin escaleras', text: 'Mantén el ritmo de desplazamiento del adulto mayor usando rampas y pasamanos.' },
                { title: 'Paso 4: Valida resguardo en zona segura', text: 'Comprueba su estado físico en el punto exterior sin alterar registros reales.' }
            ],
            incendio: [
                { title: 'Paso 1: Alerta al familiar con voz clara y contacto visual', text: 'Indícale de forma directa que iniciarán la salida preventiva por humo o fuego.' },
                { title: 'Paso 2: Asiste el desplazamiento por ruta despejada', text: 'Evita ascensores y prioriza salidas anchas para silla de ruedas o andador.' },
                { title: 'Paso 3: Protege vías respiratorias', text: 'Mantente junto a la persona a tu cargo durante todo el recorrido hacia el exterior.' },
                { title: 'Paso 4: Confirma salida completa al exterior', text: 'Verifica que ambos estén fuera del área de riesgo y finaliza la práctica.' }
            ],
            inundacion: [
                { title: 'Paso 1: Reúne medicamentos y documento de identidad', text: 'Ten a mano los artículos esenciales del adulto mayor antes de subir a zona alta.' },
                { title: 'Paso 2: Traslada hacia nivel seguro sin riesgos', text: 'Usa rampas o apoyos firmes evitando pisos resbaladizos o con agua acumulada.' },
                { title: 'Paso 3: Comunica instrucciones paso a paso', text: 'Mantén la calma y explica cada movimiento antes de asistir físicamente.' },
                { title: 'Paso 4: Verifica estabilidad en zona de resguardo', text: 'Comprueba comodidad y abrigo mientras termina el ejercicio de simulación.' }
            ]
        }
    };

    var activeDrillSteps = [];
    var currentStepIndex = 0;

    function applyStepAccessibilityClasses() {
        if (!drillStepBox) return;
        drillStepBox.classList.toggle('text-large', !!currentProfile.largeText);
        drillStepBox.classList.toggle('high-contrast', !!currentProfile.visual);
    }

    function renderDrillStep() {
        var total = activeDrillSteps.length;
        if (!total) return;
        var step = activeDrillSteps[currentStepIndex];
        var pct = Math.round(((currentStepIndex + 1) / total) * 100);

        drillProgressLabel.textContent = 'Paso ' + (currentStepIndex + 1) + ' de ' + total;
        drillProgressPct.textContent = pct + '%';
        drillProgressBar.setAttribute('aria-valuenow', String(pct));
        drillProgressFill.style.width = pct + '%';

        drillStepTitle.textContent = step.title;
        drillStepText.textContent = step.text;

        drillPrevBtn.disabled = currentStepIndex === 0;
        drillNextBtn.textContent = currentStepIndex === total - 1 ? 'Finalizar simulacro' : 'Siguiente paso';
        applyStepAccessibilityClasses();
    }

    if (drillStartBtn) {
        drillStartBtn.addEventListener('click', function () {
            var role = drillRoleSelect.value;
            var emergency = drillEmergencySelect.value;
            activeDrillSteps = drillScripts[role][emergency];
            currentStepIndex = 0;

            drillSummaryBox.hidden = true;
            drillPlayer.hidden = false;
            drillModeBadge.textContent = 'SIMULACRO ACTIVO';
            drillModeBadge.classList.add('is-active');
            renderDrillStep();
        });
    }

    if (drillPrevBtn) {
        drillPrevBtn.addEventListener('click', function () {
            if (currentStepIndex > 0) {
                currentStepIndex -= 1;
                renderDrillStep();
            }
        });
    }

    if (drillNextBtn) {
        drillNextBtn.addEventListener('click', function () {
            if (currentStepIndex < activeDrillSteps.length - 1) {
                currentStepIndex += 1;
                renderDrillStep();
            } else {
                drillPlayer.hidden = true;
                drillModeBadge.textContent = 'MODO PREPARACIÓN';
                drillModeBadge.classList.remove('is-active');
                drillSummaryBox.hidden = false;
                drillSummaryBox.innerHTML =
                    '<strong>Resumen de práctica completada:</strong> Recorriste los ' + activeDrillSteps.length +
                    ' pasos del simulacro (' + drillEmergencySelect.options[drillEmergencySelect.selectedIndex].text +
                    '). Esta fue una práctica preventiva; no se generó ninguna evacuación ni alerta real.';
            }
        });
    }

    if (drillExitBtn) {
        drillExitBtn.addEventListener('click', function () {
            if ('speechSynthesis' in window) { window.speechSynthesis.cancel(); }
            drillPlayer.hidden = true;
            drillModeBadge.textContent = 'MODO PREPARACIÓN';
            drillModeBadge.classList.remove('is-active');
            drillSummaryBox.hidden = false;
            drillSummaryBox.innerHTML =
                '<strong>Simulacro cancelado:</strong> Saliste de la práctica sin enviar alertas reales ni modificar el estado del familiar.';
        });
    }

    if (drillSpeakBtn) {
        drillSpeakBtn.addEventListener('click', function () {
            var textToRead = drillStepTitle.textContent + '. ' + drillStepText.textContent;
            if (!('speechSynthesis' in window)) {
                drillSummaryBox.hidden = false;
                drillSummaryBox.textContent = 'Este navegador no admite síntesis de voz; sigue la instrucción escrita en pantalla.';
                return;
            }
            window.speechSynthesis.cancel();
            var utterance = new SpeechSynthesisUtterance(textToRead);
            utterance.lang = 'es-PE';
            utterance.rate = 0.95;
            window.speechSynthesis.speak(utterance);
        });
    }

    var preventiveTipsData = {
        sismo: [
            { title: 'Despeja pasillos y salidas', text: 'Mantén libre de muebles o macetas el trayecto hacia la puerta o rampa de salida.', source: 'Guía preventiva INDECI', verified: true },
            { title: 'Identifica zonas seguras internas', text: 'Ubica columnas o muros estructurales lejos de vidrios si no puedes salir de inmediato.', source: 'Guía preventiva INDECI', verified: true },
            { title: 'Ten a mano calzado y apoyo', text: 'Deja tu bastón, lentes o andador junto a la cama durante la noche.', source: 'Recomendación comunitaria (sin validación oficial)', verified: false }
        ],
        incendio: [
            { title: 'No uses ascensores', text: 'Ante humo o alarma de incendio, utiliza únicamente rampas o salidas de emergencia habilitadas.', source: 'Protocolo CGBVP', verified: true },
            { title: 'Mantén llaves en lugar fijo', text: 'Coloca las llaves de la puerta principal cerca de la salida para evitar demoras.', source: 'Protocolo CGBVP', verified: true }
        ],
        inundacion: [
            { title: 'Ubica puntos altos en el hogar', text: 'Define con anticipación una habitación o nivel superior accesible en caso de aniego.', source: 'Guía preventiva CENEPRED', verified: true },
            { title: 'Protege documentos y medicinas', text: 'Guarda recetas médicas y copias de DNI en una bolsa impermeable dentro de tu mochila.', source: 'Recomendación comunitaria (sin validación oficial)', verified: false }
        ]
    };

    var tipsListContainer = document.getElementById('preventive-tips-list');
    var filterButtons = document.querySelectorAll('.pill-btn[data-filter]');

    function renderPreventiveTips(category) {
        if (!tipsListContainer) return;
        var items = preventiveTipsData[category] || [];
        var categoryLabel = category === 'sismo' ? 'Sismo' : category === 'incendio' ? 'Incendio' : 'Inundación';

        tipsListContainer.innerHTML = items.map(function (item) {
            var badgeClass = item.verified ? 'badge-teal' : 'badge-amber';
            var sourceLabel = item.verified ? item.source : 'Sin validación oficial registrada';
            return '<div class="tip-card">' +
                '<div class="tip-card-top">' +
                '<strong>' + item.title + '</strong>' +
                '<span class="badge ' + badgeClass + '">' + categoryLabel + '</span>' +
                '</div>' +
                '<p>' + item.text + '</p>' +
                '<small class="muted-text">Fuente: ' + sourceLabel + '</small>' +
                '</div>';
        }).join('');
    }

    if (filterButtons.length) {
        filterButtons.forEach(function (btn) {
            btn.addEventListener('click', function () {
                filterButtons.forEach(function (b) { b.classList.remove('active'); });
                btn.classList.add('active');
                renderPreventiveTips(btn.getAttribute('data-filter'));
            });
        });
        renderPreventiveTips('sismo');
    }

    var CHECKLIST_KEY = 'safepath_personal_checklist';
    var defaultTasks = [
        { id: 'task-contacts', text: 'Revisar contactos de emergencia vinculados', done: true },
        { id: 'task-route', text: 'Verificar ruta de evacuación sin escaleras', done: false },
        { id: 'task-kit', text: 'Preparar mochila con medicinas y linterna', done: false },
        { id: 'task-offline', text: 'Guardar plan previo para uso sin internet', done: false }
    ];

    function loadChecklist() {
        try {
            var raw = localStorage.getItem(CHECKLIST_KEY);
            if (raw) return JSON.parse(raw);
        } catch (err) { /* ignore */ }
        return defaultTasks;
    }

    var checklistItems = loadChecklist();
    var checklistEl = document.getElementById('personal-checklist');
    var checklistCounter = document.getElementById('checklist-counter');

    function renderChecklist() {
        if (!checklistEl) return;
        var completedCount = checklistItems.filter(function (t) { return t.done; }).length;
        if (checklistCounter) {
            checklistCounter.textContent = completedCount + ' de ' + checklistItems.length + ' completadas';
        }

        checklistEl.innerHTML = checklistItems.map(function (task) {
            var statusTag = task.done
                ? '<span class="badge badge-emerald">Completada</span>'
                : '<span class="badge badge-amber">Pendiente</span>';
            return '<li class="' + (task.done ? 'done' : '') + '">' +
                '<label>' +
                '<span class="checklist-left">' +
                '<input type="checkbox" data-task-id="' + task.id + '" ' + (task.done ? 'checked' : '') + '>' +
                '<span class="task-text">' + task.text + '</span>' +
                '</span>' +
                statusTag +
                '</label>' +
                '</li>';
        }).join('');

        checklistEl.querySelectorAll('input[type="checkbox"]').forEach(function (cb) {
            cb.addEventListener('change', function () {
                var id = cb.getAttribute('data-task-id');
                checklistItems.forEach(function (t) {
                    if (t.id === id) t.done = cb.checked;
                });
                try { localStorage.setItem(CHECKLIST_KEY, JSON.stringify(checklistItems)); } catch (err) { /* ignore */ }
                renderChecklist();
            });
        });
    }
    /* ---------- EP04: Coordinación con el cuidador (en memoria) ---------- */
    var memoryCoordinationState = {
        familyStatus: 'En camino', // 'A salvo' | 'Necesita ayuda' | 'En camino'
        lastUpdated: 'Ahora',
        assistanceRequested: false,
        assistanceConfirmed: false,
        isOnline: true,
        hasLinkedCaregiver: true,
        messages: [
            {
                sender: 'caregiver',
                senderLabel: 'Cuidador',
                text: 'Estoy atento a tu evacuación. Avísame si necesitas asistencia o cuando llegues a zona segura.',
                time: getShortTimeNow()
            }
        ]
    };

    function getShortTimeNow() {
        var d = new Date();
        return String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0');
    }

    var safeBtn = document.getElementById('btn-mark-safe');
    var onWayBtn = document.getElementById('btn-mark-on-way');
    var requestAssistanceBtn = document.getElementById('btn-request-assistance');
    var confirmAssistanceBtn = document.getElementById('btn-confirm-assistance');
    var clearChatBtn = document.getElementById('btn-clear-memory-chat');
    var onlineToggle = document.getElementById('toggle-caregiver-online');
    var linkedToggle = document.getElementById('toggle-caregiver-linked');
    var networkBadge = document.getElementById('caregiver-network-badge');
    var familyStatusBadge = document.getElementById('caregiver-family-status-badge');
    var caregiverSummaryBox = document.getElementById('caregiver-summary-box');
    var caregiverFeedback = document.getElementById('caregiver-action-feedback');
    var chatLogEl = document.getElementById('memory-chat-log');
    var chatFormEl = document.getElementById('memory-chat-form');
    var chatRoleEl = document.getElementById('chat-role-select');
    var chatInputEl = document.getElementById('chat-message-input');

    function pushMemoryMessage(sender, text) {
        var cleanText = text.trim();
        if (!cleanText) return;
        memoryCoordinationState.messages.push({
            sender: sender,
            senderLabel: sender === 'elder' ? 'Adulto mayor' : 'Cuidador',
            text: cleanText,
            time: getShortTimeNow()
        });
        renderMemoryChat();
    }

    function renderMemoryChat() {
        if (!chatLogEl) return;
        if (!memoryCoordinationState.messages.length) {
            chatLogEl.innerHTML = '<p class="muted-text">No hay mensajes en memoria en esta sesión.</p>';
            return;
        }

        chatLogEl.innerHTML = memoryCoordinationState.messages.map(function (msg) {
            var bubbleModifier = msg.sender === 'elder' ? 'chat-bubble--elder' : 'chat-bubble--caregiver';
            return '<div class="chat-bubble ' + bubbleModifier + '">' +
                '<div class="chat-bubble-meta">' +
                '<span>' + msg.senderLabel + '</span>' +
                '<span>' + msg.time + '</span>' +
                '</div>' +
                '<p>' + msg.text + '</p>' +
                '</div>';
        }).join('');

        chatLogEl.scrollTop = chatLogEl.scrollHeight;
    }

    function renderCaregiverPanel() {
        if (networkBadge) {
            if (memoryCoordinationState.isOnline) {
                networkBadge.className = 'badge badge-teal';
                networkBadge.innerHTML = '<i class="fa-solid fa-wifi" aria-hidden="true"></i> En línea';
            } else {
                networkBadge.className = 'badge badge-amber';
                networkBadge.innerHTML = '<i class="fa-solid fa-wifi" aria-hidden="true"></i> Sin conexión';
            }
        }

        if (familyStatusBadge) {
            var status = memoryCoordinationState.familyStatus;
            if (status === 'A salvo') {
                familyStatusBadge.className = 'badge badge-emerald';
                familyStatusBadge.innerHTML = '<i class="fa-solid fa-shield-heart" aria-hidden="true"></i> A salvo';
            } else if (status === 'Necesita ayuda') {
                familyStatusBadge.className = 'badge badge-red';
                familyStatusBadge.innerHTML = '<i class="fa-solid fa-triangle-exclamation" aria-hidden="true"></i> Necesita ayuda';
            } else {
                familyStatusBadge.className = 'badge badge-teal';
                familyStatusBadge.innerHTML = '<i class="fa-solid fa-route" aria-hidden="true"></i> En camino';
            }
        }

        if (caregiverSummaryBox) {
            var profileRef = window.SafePathProfile || {};
            var sharingNote = profileRef.shareWithCaregiver === false
                ? 'Perfil de movilidad oculto por privacidad del adulto mayor.'
                : 'Movilidad compartida: ' + (mobilityLabels[profileRef.mobility] || 'Uso silla de ruedas') + '.';

            var linkedNote = memoryCoordinationState.hasLinkedCaregiver
                ? 'Cuidador vinculado activo · Última actualización: ' + memoryCoordinationState.lastUpdated + '.'
                : 'Sin cuidador vinculado activo · Última actualización: ' + memoryCoordinationState.lastUpdated + '.';

            var confirmNote = memoryCoordinationState.assistanceConfirmed
                ? 'Recepción de asistencia confirmada por el cuidador.'
                : (memoryCoordinationState.assistanceRequested
                    ? 'Solicitud de asistencia pendiente de confirmación.'
                    : 'Sin solicitudes de asistencia pendientes.');

            caregiverSummaryBox.innerHTML =
                '<p><strong>Estado del familiar:</strong> ' + memoryCoordinationState.familyStatus + '</p>' +
                '<p>' + linkedNote + '</p>' +
                '<p>' + sharingNote + '</p>' +
                '<p class="muted-text">' + confirmNote + '</p>';
        }
    }

    function setFamilyCoordinationStatus(nextStatus, noteText) {
        memoryCoordinationState.familyStatus = nextStatus;
        memoryCoordinationState.lastUpdated = getShortTimeNow();
        if (nextStatus === 'A salvo') {
            memoryCoordinationState.assistanceRequested = false;
            memoryCoordinationState.assistanceConfirmed = false;
        }
        renderCaregiverPanel();
        if (caregiverFeedback && noteText) {
            caregiverFeedback.textContent = noteText;
        }
    }

    if (safeBtn) {
        safeBtn.addEventListener('click', function () {
            setFamilyCoordinationStatus('A salvo', 'Estado actualizado a "A salvo" en la sesión actual.');
            pushMemoryMessage('elder', 'Llegué a la zona segura y estoy a salvo.');
        });
    }

    if (onWayBtn) {
        onWayBtn.addEventListener('click', function () {
            setFamilyCoordinationStatus('En camino', 'Estado actualizado a "En camino" por ruta accesible.');
            pushMemoryMessage('elder', 'Estoy en camino siguiendo la ruta de evacuación.');
        });
    }

    if (requestAssistanceBtn) {
        requestAssistanceBtn.addEventListener('click', function () {
            memoryCoordinationState.assistanceRequested = true;
            memoryCoordinationState.assistanceConfirmed = false;

            if (!memoryCoordinationState.hasLinkedCaregiver) {
                setFamilyCoordinationStatus(
                    'Necesita ayuda',
                    'Estado "Necesita ayuda" marcado. No hay cuidador vinculado activo en esta simulación.'
                );
                pushMemoryMessage('elder', 'Solicito asistencia urgente (sin cuidador vinculado activo).');
                return;
            }

            if (!memoryCoordinationState.isOnline) {
                setFamilyCoordinationStatus(
                    'Necesita ayuda',
                    'Sin conexión: solicitud de asistencia registrada en memoria como pendiente.'
                );
                pushMemoryMessage('elder', 'Solicito asistencia (pendiente por falta de conexión).');
                return;
            }

            setFamilyCoordinationStatus(
                'Necesita ayuda',
                'Solicitud de asistencia enviada al panel del cuidador.'
            );
            pushMemoryMessage('elder', 'Solicito asistencia para evacuar.');
        });
    }

    if (confirmAssistanceBtn) {
        confirmAssistanceBtn.addEventListener('click', function () {
            if (!memoryCoordinationState.assistanceRequested && memoryCoordinationState.familyStatus !== 'Necesita ayuda') {
                if (caregiverFeedback) {
                    caregiverFeedback.textContent = 'No hay una solicitud de asistencia activa por confirmar.';
                }
                return;
            }
            memoryCoordinationState.assistanceConfirmed = true;
            memoryCoordinationState.lastUpdated = getShortTimeNow();
            renderCaregiverPanel();
            if (caregiverFeedback) {
                caregiverFeedback.textContent = 'El cuidador confirmó la recepción de la solicitud de ayuda.';
            }
            pushMemoryMessage('caregiver', 'Recibí tu solicitud de ayuda. Voy en camino a apoyarte.');
        });
    }

    if (onlineToggle) {
        onlineToggle.addEventListener('change', function () {
            memoryCoordinationState.isOnline = onlineToggle.checked;
            memoryCoordinationState.lastUpdated = getShortTimeNow();
            renderCaregiverPanel();
        });
    }

    if (linkedToggle) {
        linkedToggle.addEventListener('change', function () {
            memoryCoordinationState.hasLinkedCaregiver = linkedToggle.checked;
            memoryCoordinationState.lastUpdated = getShortTimeNow();
            renderCaregiverPanel();
        });
    }

    if (clearChatBtn) {
        clearChatBtn.addEventListener('click', function () {
            memoryCoordinationState.messages = [];
            renderMemoryChat();
        });
    }

    if (chatFormEl && chatInputEl && chatRoleEl) {
        chatFormEl.addEventListener('submit', function (e) {
            e.preventDefault();
            var val = chatInputEl.value.trim();
            if (!val) return;
            pushMemoryMessage(chatRoleEl.value, val);
            chatInputEl.value = '';
            chatInputEl.focus();
        });
    }

    window.addEventListener('safepath:profile-changed', renderCaregiverPanel);

    renderCaregiverPanel();
    renderMemoryChat();

    /* ---------- EP02 & EP03 (US11 - US24): Simulated Alerts, Drill vs Emergency & Accessibility ---------- */
    var alertAccPanel = document.getElementById('alert-acc-panel');
    var alertStatusBadge = document.getElementById('alert-status-badge');
    var btnHighContrast = document.getElementById('btn-high-contrast');
    var btnLargeText = document.getElementById('btn-large-text');
    var btnListenInstruction = document.getElementById('btn-listen-instruction');
    var btnRepeatInstruction = document.getElementById('btn-repeat-instruction');
    var btnSimulateEarthquake = document.getElementById('btn-simulate-earthquake');
    var btnTriggerEmergency = document.getElementById('btn-trigger-emergency');

    var alertDisplayBox = document.getElementById('alert-display-box');
    var alertModeLabel = document.getElementById('alert-mode-label');
    var alertTypeText = document.getElementById('alert-type-text');
    var alertInstructionText = document.getElementById('alert-instruction-text');
    var alertFeedbackNote = document.getElementById('alert-feedback-note');

    var lastSpokenInstruction = 'Primera instrucción: Mantente calmado y ubícate en zona segura.';

    if (btnHighContrast && alertAccPanel) {
        btnHighContrast.addEventListener('click', function () {
            var enabled = alertAccPanel.classList.toggle('high-contrast');
            btnHighContrast.setAttribute('aria-pressed', String(enabled));
        });
    }

    if (btnLargeText && alertAccPanel) {
        btnLargeText.addEventListener('click', function () {
            var enabled = alertAccPanel.classList.toggle('text-large');
            btnLargeText.setAttribute('aria-pressed', String(enabled));
        });
    }

    function playAlertSignal(isEmergency) {
        var feedbackParts = [];

        if ('vibrate' in navigator) {
            try {
                navigator.vibrate(isEmergency ? [400, 120, 400, 120, 550] : [200, 100, 200]);
                feedbackParts.push('Vibración activada');
            } catch (err) { /* ignore vibration errors */ }
        }

        try {
            var AudioContextClass = window.AudioContext || window.webkitAudioContext;
            if (AudioContextClass) {
                var audioCtx = new AudioContextClass();
                var oscillator = audioCtx.createOscillator();
                var gainNode = audioCtx.createGain();

                oscillator.type = isEmergency ? 'sawtooth' : 'triangle';
                oscillator.frequency.setValueAtTime(isEmergency ? 880 : 523, audioCtx.currentTime);
                gainNode.gain.setValueAtTime(0.1, audioCtx.currentTime);

                oscillator.connect(gainNode);
                gainNode.connect(audioCtx.destination);
                oscillator.start();
                oscillator.stop(audioCtx.currentTime + (isEmergency ? 0.45 : 0.25));
                feedbackParts.push('alerta sonora reproducida');
            }
        } catch (err) { /* ignore audio errors */ }

        if (alertFeedbackNote) {
            alertFeedbackNote.textContent = feedbackParts.length
                ? 'Aviso: ' + feedbackParts.join(' Y ') + '.'
                : 'Alerta visual mostrada (sin vibración ni sonido disponible en este dispositivo).';
        }
    }

    function renderAlertMode(options) {
        if (!alertDisplayBox) return;

        alertDisplayBox.hidden = false;
        alertDisplayBox.classList.remove('alert-drill', 'alert-emergency');
        alertDisplayBox.classList.add(options.isEmergency ? 'alert-emergency' : 'alert-drill');

        if (alertModeLabel) {
            alertModeLabel.textContent = options.isEmergency ? 'EMERGENCIA REAL' : 'MODO SIMULACRO';
        }
        if (alertStatusBadge) {
            alertStatusBadge.textContent = options.isEmergency ? 'EMERGENCIA ACTIVA' : 'SIMULACRO ACTIVO';
            alertStatusBadge.className = options.isEmergency ? 'badge badge-red' : 'badge badge-amber';
        }
        if (alertTypeText) {
            alertTypeText.textContent = 'Tipo de emergencia: ' + options.emergencyType;
        }
        if (alertInstructionText) {
            alertInstructionText.textContent = 'Primera instrucción: ' + options.firstInstruction;
        }

        lastSpokenInstruction =
            (options.isEmergency ? 'Emergencia Real. ' : 'Modo Simulacro. ') +
            'Tipo de emergencia: ' + options.emergencyType + '. ' +
            'Primera instrucción: ' + options.firstInstruction;

        playAlertSignal(options.isEmergency);
    }

    if (btnSimulateEarthquake) {
        btnSimulateEarthquake.addEventListener('click', function () {
            renderAlertMode({
                isEmergency: false,
                emergencyType: 'Sismo (Simulacro)',
                firstInstruction: 'Mantente calmado, alejate del vidrio y objetos pesados, y dirígete a la zona segura.'
            });
        });
    }

    if (btnTriggerEmergency) {
        btnTriggerEmergency.addEventListener('click', function () {
            renderAlertMode({
                isEmergency: true,
                emergencyType: 'Sismo (Emergencia Real)',
                firstInstruction: 'Búscate un refugio seguro, protégete de la caída de objetos y no uses los ascensores.'
            });
        });
    }

    function speakInstruction(isRepeat) {
        if (!('speechSynthesis' in window)) {
            if (alertFeedbackNote) {
                alertFeedbackNote.textContent = 'La síntesis de voz no es compatible con este navegador.';
            }
            return;
        }
        window.speechSynthesis.cancel();
        var prefix = isRepeat ? 'Repetir instrucción. ' : '';
        var utterance = new SpeechSynthesisUtterance(prefix + lastSpokenInstruction);
        utterance.lang = 'es-PE';
        utterance.rate = 0.95;
        window.speechSynthesis.speak(utterance);
    }

    if (btnListenInstruction) {
        btnListenInstruction.addEventListener('click', function () {
            speakInstruction(false);
        });
    }

    if (btnRepeatInstruction) {
        btnRepeatInstruction.addEventListener('click', function () {
            speakInstruction(true);
        });
    }

    renderChecklist();
})();