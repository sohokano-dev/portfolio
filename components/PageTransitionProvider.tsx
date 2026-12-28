"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import styles from "./Work.module.css";
import { NoiseOverlay, WorkGradientBackground } from "./work/WorkGradientBackground";
import { defaultPalette } from "./work/workProjects";

// 画像の気持ちよい拡大は残しつつ、詳細ページの表示開始を遅らせない。
const IMAGE_EXPAND_DURATION_MS = 420;
const DETAIL_REVEAL_DURATION_MS = 700;

type ImageRect = {
  height: number;
  left: number;
  top: number;
  width: number;
};

type ImageTransitionOptions = {
  imageSrc: string;
  sourceElement: HTMLElement;
};

type ImageTransitionState = {
  from: ImageRect;
  phase: "covering" | "expanding";
  radius: string;
  src: string;
  window?: {
    bottom: number;
    top: number;
  };
};

type WorkBackgroundContextValue = {
  auroraAnimated: boolean;
  canHover: boolean;
  headerTone: "dark" | "light";
  palette: string[];
  setAuroraAnimated: (animated: boolean) => void;
  setActive: (active: boolean) => void;
  setPalette: (palette: string[]) => void;
  navigateWithViewTransition: (href: string, options?: ImageTransitionOptions) => void;
};

const WorkBackgroundContext = createContext<null | WorkBackgroundContextValue>(null);

function cn(...classNames: Array<string | false | null | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

function isWorkRoute(pathname: string) {
  return pathname === "/" || pathname.startsWith("/work/");
}

function getOklchLightness(color: string) {
  const oklchMatch = color.match(/oklch\(\s*([\d.]+)%?/i);
  if (oklchMatch) {
    const value = Number(oklchMatch[1]);
    return value > 1 ? value / 100 : value;
  }

  const hslMatch = color.match(/hsla?\(\s*[\d.]+(?:deg)?\s+[\d.]+%\s+([\d.]+)%/i);
  return hslMatch ? Number(hslMatch[1]) / 100 : null;
}

function getHeaderTone(palette: string[]): "dark" | "light" {
  const lightnessValues = palette
    .map(getOklchLightness)
    .filter((value): value is number => value !== null)

  if (!lightnessValues.length) {
    return "light";
  }

  const averageLightness =
    lightnessValues.reduce((sum, value) => sum + value, 0) / lightnessValues.length;

  return averageLightness >= 0.64 ? "dark" : "light";
}

export function PageTransitionProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [canHover, setCanHover] = useState(false);
  const [backgroundPalette, setBackgroundPalette] = useState(defaultPalette);
  const [backgroundActive, setBackgroundActive] = useState(false);
  const [auroraAnimated, setAuroraAnimated] = useState(true);
  const [detailBackgroundRevealStarted, setDetailBackgroundRevealStarted] = useState(false);
  const [detailBackgroundRevealComplete, setDetailBackgroundRevealComplete] = useState(false);
  const [imageTransition, setImageTransition] = useState<ImageTransitionState | null>(null);
  const pendingViewTransitionResolve = useRef<(() => void) | null>(null);
  const imageTransitionNavigationTimer = useRef<number | null>(null);
  const showWorkBackground = isWorkRoute(pathname);
  const isWorkDetailRoute = pathname.startsWith("/work/");

  useEffect(() => {
    return () => {
      if (imageTransitionNavigationTimer.current) {
        window.clearTimeout(imageTransitionNavigationTimer.current);
      }
    };
  }, []);

  useEffect(() => {
    const resolveViewTransition = pendingViewTransitionResolve.current;

    if (!resolveViewTransition) return;

    pendingViewTransitionResolve.current = null;
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(resolveViewTransition);
    });
  }, [pathname]);

  useLayoutEffect(() => {
    if (!isWorkDetailRoute) {
      setDetailBackgroundRevealStarted(false);
      setDetailBackgroundRevealComplete(false);
      return;
    }

    setDetailBackgroundRevealComplete(false);
    setDetailBackgroundRevealStarted(true);
  }, [isWorkDetailRoute, pathname]);

  useEffect(() => {
    if (detailBackgroundRevealStarted) {
      document.documentElement.dataset.workDetailReveal = "active";
    } else {
      delete document.documentElement.dataset.workDetailReveal;
    }

    return () => {
      delete document.documentElement.dataset.workDetailReveal;
    };
  }, [detailBackgroundRevealStarted]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (!isWorkDetailRoute || !detailBackgroundRevealStarted) {
      root.style.setProperty(
        "--detail-reveal-progress",
        isWorkDetailRoute ? "0" : "1",
      );
      root.style.setProperty("--detail-reveal-offset", "0px");
      return;
    }

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      root.style.setProperty("--detail-reveal-progress", "1");
      root.style.setProperty("--detail-reveal-offset", "0px");
      setDetailBackgroundRevealComplete(true);
      return;
    }

    let animationFrame = 0;
    const startedAt = performance.now();

    const updateProgress = (now: number) => {
      const linearProgress = Math.min(
        Math.max((now - startedAt) / DETAIL_REVEAL_DURATION_MS, 0),
        1,
      );
      const easeOutQuint = 1 - (1 - linearProgress) ** 5;
      const overlayHeight = Number.parseFloat(
        getComputedStyle(root).getPropertyValue("--work-detail-overlay-height"),
      ) || 0;

      root.style.setProperty(
        "--detail-reveal-progress",
        easeOutQuint.toString(),
      );
      root.style.setProperty(
        "--detail-reveal-offset",
        `${(1 - easeOutQuint) * overlayHeight * -1}px`,
      );

      if (linearProgress < 1) {
        animationFrame = window.requestAnimationFrame(updateProgress);
      } else {
        setDetailBackgroundRevealComplete(true);
      }
    };

    animationFrame = window.requestAnimationFrame(updateProgress);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, [detailBackgroundRevealStarted, isWorkDetailRoute]);

  useLayoutEffect(() => {
    const root = document.documentElement;

    if (!imageTransition || imageTransition.phase !== "expanding") {
      root.style.setProperty("--work-image-expand-progress", "1");
      return;
    }

    let animationFrame = 0;
    const startedAt = performance.now();

    const updateProgress = (now: number) => {
      const linearProgress = Math.min(
        Math.max((now - startedAt) / IMAGE_EXPAND_DURATION_MS, 0),
        1,
      );
      const easeOutQuint = 1 - (1 - linearProgress) ** 5;

      root.style.setProperty(
        "--work-image-expand-progress",
        easeOutQuint.toString(),
      );

      if (linearProgress < 1) {
        animationFrame = window.requestAnimationFrame(updateProgress);
      }
    };

    root.style.setProperty("--work-image-expand-progress", "0");
    animationFrame = window.requestAnimationFrame(updateProgress);

    return () => {
      window.cancelAnimationFrame(animationFrame);
    };
  }, [imageTransition]);

  useEffect(() => {
    if (!detailBackgroundRevealComplete) return;

    setImageTransition((current) =>
      current?.phase === "covering" ? null : current,
    );
  }, [detailBackgroundRevealComplete]);

  useEffect(() => {
    if (!isWorkDetailRoute || imageTransition?.phase !== "expanding") return;

    let firstFrame = 0;
    let secondFrame = 0;

    firstFrame = window.requestAnimationFrame(() => {
      secondFrame = window.requestAnimationFrame(() => {
        const target = document.querySelector<HTMLElement>(".work-main-image-frame");

        if (!target) {
          setImageTransition(null);
          return;
        }

        const targetBounds = target.getBoundingClientRect();
        const windowHeight = Math.min(targetBounds.height, window.innerHeight);
        const windowTop = Math.min(
          Math.max(targetBounds.top, 0),
          Math.max(0, window.innerHeight - windowHeight),
        );
        const targetSrc = target.dataset.workMainImageSrc;

        setImageTransition((current) => {
          if (!current || current.phase !== "expanding") return current;

          return {
            ...current,
            phase: "covering",
            src: targetSrc ?? current.src,
            window: {
              bottom: windowTop + windowHeight,
              top: windowTop,
            },
          };
        });
      });
    });

    return () => {
      window.cancelAnimationFrame(firstFrame);
      window.cancelAnimationFrame(secondFrame);
    };
  }, [imageTransition, isWorkDetailRoute]);

  useEffect(() => {
    if (!isWorkDetailRoute && imageTransition?.phase === "covering") {
      setImageTransition(null);
    }
  }, [imageTransition?.phase, isWorkDetailRoute]);

  useEffect(() => {
    if (imageTransition) {
      document.documentElement.dataset.workImageTransition = "active";
    } else {
      delete document.documentElement.dataset.workImageTransition;
    }

    return () => {
      delete document.documentElement.dataset.workImageTransition;
    };
  }, [imageTransition]);

  const navigateWithViewTransition = useCallback(
    (href: string, options?: ImageTransitionOptions) => {
      if (options) {
        const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        if (!prefersReducedMotion) {
          const sourceBounds = options.sourceElement.getBoundingClientRect();
          const sourceRect: ImageRect = {
            height: sourceBounds.height,
            left: sourceBounds.left,
            top: sourceBounds.top,
            width: sourceBounds.width,
          };

          if (imageTransitionNavigationTimer.current) {
            window.clearTimeout(imageTransitionNavigationTimer.current);
          }

          setImageTransition({
            from: sourceRect,
            phase: "expanding",
            radius: window.getComputedStyle(options.sourceElement).borderRadius,
            src: options.imageSrc,
          });
          document.documentElement.style.setProperty(
            "--work-image-expand-progress",
            "0",
          );

          imageTransitionNavigationTimer.current = window.setTimeout(() => {
            router.push(href);
          }, IMAGE_EXPAND_DURATION_MS);
          return;
        }
      }

      const viewTransitionDocument = document as Document & {
        startViewTransition?: (
          updateCallback: () => void | Promise<void>,
        ) => { finished: Promise<void> };
      };

      if (!viewTransitionDocument.startViewTransition) {
        router.push(href);
        return;
      }

      viewTransitionDocument.startViewTransition(
        () =>
          new Promise<void>((resolve) => {
            const timeoutId = window.setTimeout(resolve, 1600);

            pendingViewTransitionResolve.current = () => {
              window.clearTimeout(timeoutId);
              resolve();
            };

            router.push(href);
          }),
      );
    },
    [router],
  );

  const imageTransitionStyle = imageTransition
    ? ({
        "--work-transition-from-height": `${imageTransition.from.height}px`,
        "--work-transition-from-left": `${imageTransition.from.left}px`,
        "--work-transition-from-top": `${imageTransition.from.top}px`,
        "--work-transition-from-width": `${imageTransition.from.width}px`,
        "--work-transition-radius": imageTransition.radius,
        "--work-transition-image": `url("${imageTransition.src}")`,
      } as CSSProperties)
    : undefined;

  useEffect(() => {
    const mediaQuery = window.matchMedia("(hover: hover) and (pointer: fine)");
    const updateHoverCapability = () => setCanHover(mediaQuery.matches);

    updateHoverCapability();
    mediaQuery.addEventListener("change", updateHoverCapability);

    return () => mediaQuery.removeEventListener("change", updateHoverCapability);
  }, []);

  const headerTone = getHeaderTone(backgroundPalette);

  useEffect(() => {
    document.documentElement.dataset.headerTone = headerTone;

    return () => {
      delete document.documentElement.dataset.headerTone;
    };
  }, [headerTone]);

  const workBackgroundValue = useMemo(
    () => ({
      auroraAnimated,
      canHover,
      headerTone,
      palette: backgroundPalette,
      setAuroraAnimated,
      setActive: setBackgroundActive,
      setPalette: setBackgroundPalette,
      navigateWithViewTransition,
    }),
    [auroraAnimated, backgroundPalette, canHover, headerTone, navigateWithViewTransition],
  );

  return (
    <WorkBackgroundContext.Provider value={workBackgroundValue}>
      <WorkGradientBackground
        isActive={backgroundActive}
        palette={backgroundPalette}
        animated={auroraAnimated}
        detailRoute={isWorkDetailRoute}
        detailRevealStarted={detailBackgroundRevealStarted}
        detailRevealComplete={detailBackgroundRevealComplete}
        onDetailRevealComplete={() => {
          setImageTransition((current) =>
            current?.phase === "covering" ? null : current,
          );
        }}
        showNoise
        visible={showWorkBackground}
      />
      {imageTransition ? (
        <div
          aria-hidden="true"
          className={cn(
            styles.imageTransition,
            imageTransition.phase === "covering"
              ? styles.imageTransitionSettled
              : styles.imageTransitionExpand,
          )}
          style={imageTransitionStyle}
        />
      ) : null}
      {children}
      {!imageTransition && (!isWorkDetailRoute || detailBackgroundRevealComplete) ? (
        <NoiseOverlay className="global-noise pointer-events-none fixed inset-0 z-[230]" />
      ) : null}
    </WorkBackgroundContext.Provider>
  );
}

export function useWorkBackground() {
  const context = useContext(WorkBackgroundContext);

  if (!context) {
    throw new Error("useWorkBackground must be used within PageTransitionProvider");
  }

  return context;
}
