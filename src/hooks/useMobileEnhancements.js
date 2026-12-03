// Hooks para mejoras móviles/PWA
import { useEffect, useCallback, useState } from 'react';

// Haptic feedback
export function useHaptic() {
  const vibrate = useCallback((pattern = 10) => {
    if ('vibrate' in navigator && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  }, []);

  const hapticLight = useCallback(() => vibrate(5), [vibrate]);
  const hapticMedium = useCallback(() => vibrate(15), [vibrate]);
  const hapticHeavy = useCallback(() => vibrate([10, 5, 10]), [vibrate]);
  const hapticSuccess = useCallback(() => vibrate([10, 50, 10]), [vibrate]);
  const hapticError = useCallback(() => vibrate([50, 30, 50]), [vibrate]);

  return { vibrate, hapticLight, hapticMedium, hapticHeavy, hapticSuccess, hapticError };
}

// Keyboard shortcuts para práctica rápida
export function useKeyboardShortcuts(enabled, onAction) {
  useEffect(() => {
    if (!enabled) return;

    const handler = (e) => {
      // Ignorar si hay input/focus en elementos editables
      if (e.target.isContentEditable ||
          ['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        return;
      }

      const key = e.key.toUpperCase();
      const actions = {
        'H': 'H',    // Hit / Pedir
        'S': 'S',    // Stand / Plantarse
        'D': 'D',    // Double / Doblar
        'P': 'P',    // Split / Dividir
        'R': 'R',    // Surrender / Rendirse
        'ENTER': null, // Next question
        ' ': null,     // Next question (space)
        '?': null,     // Toggle hint
        'H': 'H',      // Hint toggle (Shift+H)
      };

      if (key in actions && actions[key] !== null) {
        e.preventDefault();
        onAction(actions[key]);
      } else if (key === 'ENTER' || key === ' ') {
        e.preventDefault();
        onAction('NEXT');
      } else if (e.shiftKey && key === 'H') {
        e.preventDefault();
        onAction('HINT');
      }
    };

    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [enabled, onAction]);
}

// Prevenir pull-to-refresh en área de quiz
export function usePullToRefreshBlock(enabled = true) {
  useEffect(() => {
    if (!enabled) return;

    let startY = 0;
    let isScrolling = false;

    const onTouchStart = (e) => {
      startY = e.touches[0].clientY;
      isScrolling = false;
    };

    const onTouchMove = (e) => {
      const y = e.touches[0].clientY;
      const deltaY = y - startY;

      // Solo bloquear si está en la parte superior y tirando hacia abajo
      if (deltaY > 0 && window.scrollY === 0) {
        const quizArea = document.querySelector('.quiz-card');
        if (quizArea && quizArea.contains(e.target)) {
          e.preventDefault();
        }
      }
    };

    document.addEventListener('touchstart', onTouchStart, { passive: true });
    document.addEventListener('touchmove', onTouchMove, { passive: false });

    return () => {
      document.removeEventListener('touchstart', onTouchStart);
      document.removeEventListener('touchmove', onTouchMove);
    };
  }, [enabled]);
}

// Detectar si está instalado como PWA
export function useIsPWA() {
  const [isPWA, setIsPWA] = useState(false);

  useEffect(() => {
    const checkPWA = () => {
      const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
      const isIOSStandalone = window.navigator.standalone === true;
      setIsPWA(isStandalone || isIOSStandalone);
    };

    checkPWA();
    const mq = window.matchMedia('(display-mode: standalone)');
    mq.addEventListener('change', checkPWA);
    return () => mq.removeEventListener('change', checkPWA);
  }, []);

  return isPWA;
}

// Detectar online/offline
export function useOnlineStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}

// Touch-friendly: mejorar áreas de toque
export function useTouchOptimization() {
  useEffect(() => {
    // Añadir clase para CSS touch-optimized
    document.documentElement.classList.add('touch-optimized');

    // Prevenir zoom en inputs en iOS (font-size >= 16px)
    const style = document.createElement('style');
    style.textContent = `
      @media (max-width: 768px) {
        input, select, textarea { font-size: 16px !important; }
        .action-btn { min-height: 60px; min-width: 60px; }
      }
    `;
    document.head.appendChild(style);

    return () => {
      document.documentElement.classList.remove('touch-optimized');
      style.remove();
    };
  }, []);
}