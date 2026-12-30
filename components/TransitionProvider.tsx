import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useRouter } from 'next/router';
import gsap from 'gsap';

const COORDS_STORAGE_KEY = 'portfolio-coordinates-enabled-v1';

interface TransitionContextValue {
  navigateWithCurtain: (href: string, label?: string) => void;
  coordinatesEnabled: boolean;
  toggleCoordinates: () => void;
  isTransitioning: boolean;
}

const TransitionContext = createContext<TransitionContextValue>({
  navigateWithCurtain: () => {},
  coordinatesEnabled: true,
  toggleCoordinates: () => {},
  isTransitioning: false,
});

export function useSiteTransition() {
  return useContext(TransitionContext);
}

export const TransitionProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const router = useRouter();
  const [coordinatesEnabled, setCoordinatesEnabled] = useState(true);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [curtainLabel, setCurtainLabel] = useState('');

  const vermilionRef = useRef<HTMLDivElement>(null);
  const obsidianRef = useRef<HTMLDivElement>(null);
  const labelRef = useRef<HTMLDivElement>(null);
  const activeRef = useRef(false);
  const failsafeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(COORDS_STORAGE_KEY);
      if (saved === 'false') setCoordinatesEnabled(false);
    } catch {
      // Ignore storage access errors
    }
  }, []);

  const toggleCoordinates = useCallback(() => {
    setCoordinatesEnabled((prev) => {
      const next = !prev;
      try {
        localStorage.setItem(COORDS_STORAGE_KEY, String(next));
      } catch {
        // Ignore storage errors
      }
      return next;
    });
  }, []);

  const revealCurtain = useCallback(() => {
    if (failsafeTimerRef.current !== null) {
      window.clearTimeout(failsafeTimerRef.current);
      failsafeTimerRef.current = null;
    }

    const vermilion = vermilionRef.current;
    const obsidian = obsidianRef.current;
    const label = labelRef.current;
    if (!vermilion || !obsidian || !label) {
      activeRef.current = false;
      setIsTransitioning(false);
      return;
    }

    const tl = gsap.timeline({
      onComplete: () => {
        gsap.set([vermilion, obsidian], {
          yPercent: 100,
          visibility: 'hidden',
        });
        gsap.set(label, { opacity: 0, y: 12 });
        activeRef.current = false;
        setIsTransitioning(false);
      },
    });

    tl.to(label, {
      opacity: 0,
      y: -18,
      duration: 0.22,
      ease: 'power2.in',
    })
      .to(
        obsidian,
        {
          yPercent: -100,
          duration: 0.52,
          ease: 'power4.inOut',
        },
        '-=0.08',
      )
      .to(
        vermilion,
        {
          yPercent: -100,
          duration: 0.46,
          ease: 'power4.inOut',
        },
        '-=0.40',
      );
  }, []);

  useEffect(() => {
    const handleComplete = () => {
      if (!activeRef.current) return;
      window.setTimeout(revealCurtain, 110);
    };

    router.events.on('routeChangeComplete', handleComplete);
    router.events.on('routeChangeError', handleComplete);
    return () => {
      router.events.off('routeChangeComplete', handleComplete);
      router.events.off('routeChangeError', handleComplete);
      if (failsafeTimerRef.current !== null) {
        window.clearTimeout(failsafeTimerRef.current);
      }
    };
  }, [router.events, revealCurtain]);

  const navigateWithCurtain = useCallback(
    (href: string, label?: string) => {
      // Handle pure hash jumps cleanly on the current home page
      if (href.startsWith('#')) {
        if (router.pathname === '/') {
          const target = document.querySelector(href);
          if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
          }
          return;
        }
        href = `/${href}`;
      }

      const [basePath, hash] = href.split('#');
      const targetPath = basePath || '/';

      if (targetPath === router.pathname && router.asPath === href) {
        if (hash) {
          document
            .getElementById(hash)
            ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        return;
      }

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced || activeRef.current) {
        router.push(href);
        return;
      }

      const vermilion = vermilionRef.current;
      const obsidian = obsidianRef.current;
      const labelEl = labelRef.current;
      if (!vermilion || !obsidian || !labelEl) {
        router.push(href);
        return;
      }

      activeRef.current = true;
      setIsTransitioning(true);
      setCurtainLabel(label || 'Loading');

      gsap.set([vermilion, obsidian], { yPercent: 100, visibility: 'visible' });
      gsap.set(labelEl, { opacity: 0, y: 20 });

      const tl = gsap.timeline({
        onComplete: () => {
          router.push(href).catch(() => revealCurtain());
          failsafeTimerRef.current = window.setTimeout(revealCurtain, 1400);
        },
      });

      tl.to(vermilion, {
        yPercent: 0,
        duration: 0.42,
        ease: 'power4.inOut',
      })
        .to(
          obsidian,
          {
            yPercent: 0,
            duration: 0.48,
            ease: 'power4.inOut',
          },
          '-=0.34',
        )
        .to(
          labelEl,
          {
            opacity: 1,
            y: 0,
            duration: 0.24,
            ease: 'power3.out',
          },
          '-=0.14',
        );
    },
    [router, revealCurtain],
  );

  return (
    <TransitionContext.Provider
      value={{
        navigateWithCurtain,
        coordinatesEnabled,
        toggleCoordinates,
        isTransitioning,
      }}
    >
      {children}

      {/* Dual-layer vermilion + obsidian architectural curtain transition */}
      <div
        ref={vermilionRef}
        aria-hidden="true"
        className="fixed inset-0 z-[120] bg-[#ff3b1f] pointer-events-none"
        style={{ visibility: 'hidden', transform: 'translateY(100%)' }}
      />
      <div
        ref={obsidianRef}
        aria-hidden="true"
        className="fixed inset-0 z-[121] bg-[#141413] text-[#eaeae6] flex items-center justify-center pointer-events-none"
        style={{ visibility: 'hidden', transform: 'translateY(100%)' }}
      >
        <div
          ref={labelRef}
          className="flex flex-col items-center gap-4 px-8 text-center"
          style={{ opacity: 0 }}
        >
          <span className="crosshair text-[#ff3b1f]" />
          <p className="font-display text-4xl sm:text-6xl tracking-[0.015em] text-[#eaeae6]">
            {curtainLabel}
          </p>
          <span className="font-coord text-[11px] uppercase tracking-[0.22em] text-[#eaeae6]/55">
            Transitioning
          </span>
        </div>
      </div>
    </TransitionContext.Provider>
  );
};

export default TransitionProvider;
