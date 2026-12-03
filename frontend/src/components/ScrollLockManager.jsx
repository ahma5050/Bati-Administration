import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Locks background scrolling only while a visible fullscreen modal/drawer (`fixed inset-0`)
 * inside #root is mounted. Coalesces checks via requestAnimationFrame and exits O(1) when idle
 * so button clicks, hovers, and animations never incur forced layout reflows.
 */
export default function ScrollLockManager() {
  const location = useLocation();

  useEffect(() => {
    const rootEl = document.getElementById('root') || document.body;
    let rafId = 0;

    const clearLocks = () => {
      if (document.documentElement.classList.contains('modal-scroll-locked')) {
        document.documentElement.classList.remove('modal-scroll-locked');
      }
      if (document.body.classList.contains('modal-scroll-locked')) {
        document.body.classList.remove('modal-scroll-locked');
      }
      if (document.body.style.paddingRight) {
        document.body.style.paddingRight = '';
      }
      if (document.documentElement.style.paddingRight) {
        document.documentElement.style.paddingRight = '';
      }
      document.querySelectorAll('[data-scroll-container="true"]').forEach((sc) => {
        if (sc.style.overflowY) sc.style.overflowY = '';
      });
    };

    let hadCandidates = false;

    const syncScrollLocks = () => {
      rafId = 0;
      const candidates = rootEl.querySelectorAll('.fixed.inset-0');
      if (candidates.length === 0) {
        hadCandidates = false;
        clearLocks();
        return;
      }

      const overlays = Array.from(candidates).filter((el) => {
        const style = window.getComputedStyle(el);
        return (
          style.display !== 'none' &&
          style.visibility !== 'hidden' &&
          style.opacity !== '0' &&
          style.pointerEvents !== 'none' &&
          (el.offsetWidth > 0 || el.offsetHeight > 0 || el.getClientRects().length > 0)
        );
      });

      if (overlays.length === 0) {
        hadCandidates = false;
        clearLocks();
        return;
      }

      hadCandidates = true;

      // `html` has `scrollbar-gutter: stable` in index.css, so locking `html`
      // prevents page width jump / horizontal reflow without sticky navbar glitches.
      if (!document.documentElement.classList.contains('modal-scroll-locked')) {
        const prevClientWidth = document.documentElement.clientWidth;
        document.documentElement.classList.add('modal-scroll-locked');
        const scrollbarGap = document.documentElement.clientWidth - prevClientWidth;
        if (scrollbarGap > 0) {
          document.documentElement.style.paddingRight = `${scrollbarGap}px`;
        }
      }
      if (window.matchMedia('(min-width: 768px)').matches) {
        document.querySelectorAll('[data-scroll-container="true"]').forEach((sc) => {
          sc.style.overflowY = 'hidden';
        });
      }

      const topOverlay = overlays[overlays.length - 1];
      overlays.forEach((ov) => {
        if (ov !== topOverlay && ov.classList.contains('overflow-y-auto')) {
          ov.style.overflowY = 'hidden';
        } else if (ov === topOverlay && ov.style.overflowY === 'hidden') {
          ov.style.overflowY = '';
        }
      });
    };

    const scheduleSync = () => {
      if (!hadCandidates && !rootEl.querySelector('.fixed.inset-0')) {
        return;
      }
      if (!rafId) {
        rafId = window.requestAnimationFrame(syncScrollLocks);
      }
    };

    syncScrollLocks();

    const observer = new MutationObserver(scheduleSync);
    observer.observe(rootEl, {
      childList: true,
      subtree: true,
    });

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      observer.disconnect();
      clearLocks();
    };
  }, [location.pathname, location.search]);

  return null;
}
