/**
 * Security utilities to protect data from being easily inspected.
 * Note: These are client-side protections and can be bypassed by advanced users,
 * but they help against common inspection methods.
 */

const initSecurity = () => {
    // LLAVE MAESTRA: Si la URL contiene '?MrydevMode=true', saltamos toda la seguridad.
    const isDevMode = window.location.search.includes('MrydevMode=true') || localStorage.getItem('debug_access') === 'true';

    if (isDevMode) {
        console.log("🛡️ Modo Desarrollador Activo: Seguridad desactivada.");
        // Guardamos en localStorage para que persista mientras navegas
        localStorage.setItem('debug_access', 'true');
        return;
    }

    // Si estamos en localhost, tampoco activamos las restricciones para no molestarte al programar
    if (window.location.hostname === 'localhost') return;

    // 1. Disable Console Logs and clear periodically
    const noop = () => { };
    console.log = noop;
    console.info = noop;
    console.warn = noop;
    console.error = noop;
    console.debug = noop;
    console.table = noop;
    console.clear();

    setInterval(() => {
        console.clear();
    }, 1000);

    // 2. Disable right-click context menu
    document.addEventListener('contextmenu', (e) => {
        e.preventDefault();
    });

    // 3. Disable common DevTools keyboard shortcuts
    document.addEventListener('keydown', (e) => {
        // F12
        if (e.key === 'F12') e.preventDefault();

        // Ctrl+Shift+I, J, C
        if (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) {
            e.preventDefault();
        }

        // Ctrl+U (View Source)
        if (e.ctrlKey && e.key === 'u') e.preventDefault();

        // Cmd+Option+I (Mac)
        if (e.metaKey && e.altKey && e.key === 'i') e.preventDefault();

        // Prevent Print
        if (e.ctrlKey && e.key === 'p') e.preventDefault();
    });

    // 4. Prevent dragging images
    document.addEventListener('dragstart', (e) => {
        if (e.target.tagName === 'IMG') e.preventDefault();
    });

    // 5. Protection against debugger
    const emitDebugger = () => {
        try {
            (function () {
                return false;
            }['constructor']('debugger')['call']());
        } catch (e) { }
    };
    setInterval(emitDebugger, 100);

    // 6. Aggressive DevTools detection and content hiding
    const checkDevTools = () => {
        const widthThreshold = window.outerWidth - window.innerWidth > 160;
        const heightThreshold = window.outerHeight - window.innerHeight > 160;

        if (widthThreshold || heightThreshold) {
            document.body.style.display = 'none';
            // Optional: redirect or show a "Protection active" message
            alert("Protección de datos activa. No se permite la inspección.");
            window.location.reload();
        }
    };
    setInterval(checkDevTools, 500);

    // Alternative detection via debugger timing
    setInterval(() => {
        const start = performance.now();
        debugger;
        const end = performance.now();
        if (end - start > 100) {
            // If the execution took long, a debugger was hit
            document.body.style.display = 'none';
        }
    }, 500);
};

export default initSecurity;
