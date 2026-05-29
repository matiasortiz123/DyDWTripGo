/**
 * main.js — Línea 60 / TripGo Metro
 * Vanilla JavaScript — sin dependencias externas.
 *
 * Módulos:
 *   1. ServiceStatus   — simula el estado del servicio en tiempo real
 *   2. MapModal        — abre / cierra el modal del mapa
 *   3. ScheduleTabs    — cambia entre las tablas de horarios por ramal
 *   4. NavHighlight    — resalta el link activo en la barra de navegación
 */

'use strict';

/* =====================================================
   1. SERVICE STATUS — Simulación de estado en tiempo real
====================================================== */

const ServiceStatus = (() => {

  /** Posibles estados del servicio */
  const STATES = [
    {
      key: 'operational',
      label: 'Servicio Normal',
      badgeClass: 'badge-operational',
      freq: 8,
      units: 34,
      next: 3,
      delay: 0,
    },
    {
      key: 'delayed',
      label: 'Demoras leves',
      badgeClass: 'badge-delayed',
      freq: 14,
      units: 28,
      next: 7,
      delay: 6,
    },
    {
      key: 'disrupted',
      label: 'Servicio interrumpido',
      badgeClass: 'badge-disrupted',
      freq: 30,
      units: 10,
      next: 18,
      delay: 22,
    },
  ];

  // Estado actual (índice en el array STATES)
  let currentIndex = 0;

  // Referencias al DOM
  const badge       = document.getElementById('service-badge');
  const badgeText   = document.getElementById('service-text');
  const lastUpdated = document.getElementById('last-updated');
  const metricFreq  = document.getElementById('metric-freq');
  const metricUnits = document.getElementById('metric-units');
  const metricNext  = document.getElementById('metric-next');
  const metricDelay = document.getElementById('metric-delay');
  const btnRefresh  = document.getElementById('btn-refresh');

  /** Formatea la hora actual como "HH:MM" */
  function formatTime(date) {
    return date.toLocaleTimeString('es-AR', { hour: '2-digit', minute: '2-digit' });
  }

  /** Actualiza el DOM con el estado proporcionado */
  function renderState(state) {
    // Badge
    badge.className  = `service-badge ${state.badgeClass}`;
    badgeText.textContent = state.label;

    // Métricas
    metricFreq.textContent  = state.freq;
    metricUnits.textContent = state.units;
    metricNext.textContent  = state.next;
    metricDelay.textContent = state.delay;

    // Timestamp
    const now = new Date();
    lastUpdated.textContent = formatTime(now);
    lastUpdated.setAttribute('datetime', now.toISOString());

    // Anuncio para lectores de pantalla
    badge.setAttribute(
      'aria-label',
      `Estado del servicio: ${state.label}. Actualizado a las ${formatTime(now)}.`
    );
  }

  /** Cicla al siguiente estado (demo) */
  function cycleState() {
    currentIndex = (currentIndex + 1) % STATES.length;
    renderState(STATES[currentIndex]);
  }

  /** Animación del botón de actualizar */
  function animateRefresh() {
    if (!btnRefresh) return;
    btnRefresh.classList.add('spinning');
    btnRefresh.disabled = true;
    setTimeout(() => {
      btnRefresh.classList.remove('spinning');
      btnRefresh.disabled = false;
    }, 850);
  }

  /** Inicializa el módulo */
  function init() {
    if (!badge) return;

    // Render inicial
    renderState(STATES[currentIndex]);

    // Botón de refresh: cicla el estado como demo
    if (btnRefresh) {
      btnRefresh.addEventListener('click', () => {
        animateRefresh();
        // Simula latencia de red antes de actualizar
        setTimeout(cycleState, 600);
      });
    }

    // Auto-refresco cada 60 segundos (simula polling)
    setInterval(cycleState, 60_000);
  }

  return { init };
})();


/* =====================================================
   2. NAV HIGHLIGHT — Resalta el link activo al hacer scroll
====================================================== */

const NavHighlight = (() => {

  function init() {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.nav-link');
    if (!sections.length || !navLinks.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            const href = link.getAttribute('href');
            link.classList.toggle('nav-link--active', href === `#${id}`);
          });
        });
      },
      {
        rootMargin: '-40% 0px -55% 0px',
        threshold: 0,
      }
    );

    sections.forEach(section => observer.observe(section));
  }

  return { init };
})();


/* =====================================================
   INICIALIZACIÓN — DOM listo
====================================================== */

document.addEventListener('DOMContentLoaded', () => {
  ServiceStatus.init();
  NavHighlight.init();

  // Re-inicializar iconos Lucide si se inyectan nodos dinámicamente
  if (typeof lucide !== 'undefined') {
    lucide.createIcons();
  }
});
