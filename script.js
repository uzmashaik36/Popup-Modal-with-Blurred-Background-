
(function () {
    const openBtn = document.querySelector('#open-modal');
    const openSmallBtn = document.querySelector('#open-small');
    const openInfoBtn = document.querySelector('#open-info');
    const backdrop = document.querySelector('#backdrop');
    const yearEl = document.querySelector('#year');
    yearEl.textContent = new Date().getFullYear();

    /**
     * Utilities
     */
    const qs = (sel, root = document) => root.querySelector(sel);
    const qsa = (sel, root = document) => Array.from(root.querySelectorAll(sel));

    const focusableSelectors = [
        'a[href]', 'area[href]', 'input:not([disabled])', 'select:not([disabled])',
        'textarea:not([disabled])', 'button:not([disabled])', 'iframe', 'object', 'embed',
        '[contenteditable]', '[tabindex]:not([tabindex="-1"])'
    ].join(',');

    let lastFocused = null;

    function openModal(modalEl) {
        lastFocused = document.activeElement;
        backdrop.innerHTML = ''; // clear existing (if any) and mount new modal
        backdrop.appendChild(modalEl);
        document.body.classList.add('modal-open');
        backdrop.classList.add('active');
        backdrop.removeAttribute('aria-hidden');
        trapFocus(modalEl);
    }

    function closeModal() {
        backdrop.classList.remove('active');
        backdrop.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
        // Return focus back to last interactive element
        if (lastFocused && typeof lastFocused.focus === 'function') lastFocused.focus();
    }

    function trapFocus(container) {
        const focusables = qsa(focusableSelectors, container);
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (first) first.focus();

        function handleKey(e) {
            if (e.key === 'Tab') {
                if (!focusables.length) { e.preventDefault(); return; }
                if (e.shiftKey && document.activeElement === first) {
                    e.preventDefault(); last.focus();
                } else if (!e.shiftKey && document.activeElement === last) {
                    e.preventDefault(); first.focus();
                }
            }
            if (e.key === 'Escape') {
                e.preventDefault(); closeModal();
            }
        }
        container.addEventListener('keydown', handleKey);
        // Clean up when backdrop closes
        const obs = new MutationObserver(() => {
            if (!backdrop.classList.contains('active')) {
                container.removeEventListener('keydown', handleKey);
                obs.disconnect();
            }
        });
        obs.observe(backdrop, { attributes: true, attributeFilter: ['class'] });
    }

    // Build default modal from DOM (already present)
    const defaultModal = qs('.modal', backdrop).cloneNode(true);

    // Buttons inside default modal
    const bindDefaultModalEvents = (root) => {
        const closeBtn = qs('#close-modal', root) || qs('[data-close]', root);
        const cancelBtn = qs('#cancel', root);
        const confirmBtn = qs('#confirm', root);
        closeBtn && closeBtn.addEventListener('click', closeModal);
        cancelBtn && cancelBtn.addEventListener('click', closeModal);
        confirmBtn && confirmBtn.addEventListener('click', () => {
            // Demo confirm action
            confirmBtn.textContent = 'Confirmed!';
            setTimeout(closeModal, 450);
        });
    };

    // Open main modal
    openBtn.addEventListener('click', () => {
        const modal = defaultModal.cloneNode(true);
        bindDefaultModalEvents(modal);
        openModal(modal);
    });

    // Open small notice modal from template
    openSmallBtn.addEventListener('click', () => {
        const tmpl = document.getElementById('tmpl-notice');
        const modal = tmpl.content.firstElementChild.cloneNode(true);
        // Bind generic close handlers for [data-close]
        qsa('[data-close]', modal).forEach(btn => btn.addEventListener('click', closeModal));
        openModal(modal);
    });

    // Info modal dynamically created
    openInfoBtn.addEventListener('click', () => {
        const modal = document.createElement('div');
        modal.className = 'modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.innerHTML = `
          <div class="modal__header">
            <div class="modal__title">What’s inside this component?</div>
            <button class="icon-btn" data-close aria-label="Close dialog" title="Close (Esc)">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
                <path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>
          <div class="modal__body">
            <ul style="margin:0; padding-left:18px">
              <li>Backdrop blur via <code>backdrop-filter</code> with graceful fallback.</li>
              <li>Focus trap and ESC to close.</li>
              <li>Click outside the modal to close.</li>
              <li>Reusable modal API with templates or dynamic HTML.</li>
            </ul>
          </div>
          <div class="modal__footer">
            <button class="btn" data-close>Got it</button>
          </div>
        `;
        qsa('[data-close]', modal).forEach(btn => btn.addEventListener('click', closeModal));
        openModal(modal);
    });

    // Close on click outside (only when clicking the backdrop itself)
    backdrop.addEventListener('click', (e) => {
        if (e.target === backdrop) closeModal();
    });

    // Global ESC to close (when focus isn’t inside modal content)
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && backdrop.classList.contains('active')) {
            closeModal();
        }
    });
})();
