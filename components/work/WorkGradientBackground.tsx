"use client";

import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import Aurora from "../Aurora";
import styles from "../Work.module.css";

type WorkGradientBackgroundProps = {
  animated?: boolean;
  detailRoute?: boolean;
  detailRevealComplete?: boolean;
  detailRevealStarted?: boolean;
  isActive?: boolean;
  onDetailRevealComplete?: () => void;
  palette: string[];
  showNoise?: boolean;
  visible?: boolean;
};

function cn(...classNames: Array<string | false | null | undefined>) {
  return classNames.filter(Boolean).join(" ");
}

type NoiseOverlayProps = {
  className: string;
  style?: CSSProperties;
};

export function NoiseOverlay({ className, style }: NoiseOverlayProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;

    if (!canvas) {
      return;
    }

    const context = canvas.getContext("2d", { alpha: true });

    if (!context) {
      return;
    }

    let frameId = 0;

    const draw = () => {
      const bounds = canvas.getBoundingClientRect();
      const width = Math.max(1, Math.round(bounds.width));
      const height = Math.max(1, Math.round(bounds.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const resolutionScale = 0.94;
      const pixelWidth = Math.max(1, Math.round(width * dpr * resolutionScale));
      const pixelHeight = Math.max(1, Math.round(height * dpr * resolutionScale));

      if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
        canvas.width = pixelWidth;
        canvas.height = pixelHeight;
      }

      const imageData = context.createImageData(pixelWidth, pixelHeight);
      const { data } = imageData;

      for (let index = 0; index < data.length; index += 4) {
        const value = 56 + Math.floor(Math.random() * 200);

        data[index] = value;
        data[index + 1] = value;
        data[index + 2] = value;
        data[index + 3] = 255;
      }

      context.putImageData(imageData, 0, 0);
    };

    const redraw = () => {
      window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(draw);
    };

    redraw();
    window.addEventListener("resize", redraw);
    const resizeObserver = new ResizeObserver(redraw);
    resizeObserver.observe(canvas);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", redraw);
      resizeObserver.disconnect();
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className={className} style={style} />;
}

function toHexColor(color: string) {
  if (color.startsWith("#")) {
    return color;
  }

  if (typeof document === "undefined") {
    return "#5227FF";
  }

  const canvas = document.createElement("canvas");
  const context = canvas.getContext("2d");
  if (!context) {
    return "#5227FF";
  }

  context.fillStyle = color;
  context.fillRect(0, 0, 1, 1);
  const [red, green, blue] = context.getImageData(0, 0, 1, 1).data;
  return `#${[red, green, blue].map((channel) => channel.toString(16).padStart(2, "0")).join("")}`;
}

export function WorkGradientBackground({
  animated = true,
  detailRoute = false,
  detailRevealComplete = false,
  detailRevealStarted = false,
  isActive = false,
  onDetailRevealComplete,
  palette,
  showNoise = false,
  visible = true,
}: WorkGradientBackgroundProps) {
  const [isDesktopViewport, setIsDesktopViewport] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(min-width: 768px)");
    const updateViewport = () => setIsDesktopViewport(mediaQuery.matches);

    updateViewport();
    mediaQuery.addEventListener("change", updateViewport);

    return () => mediaQuery.removeEventListener("change", updateViewport);
  }, []);

  // Aurora accepts hexadecimal stops. Convert the existing OKLCH/HSL project palette
  // and retain its beginning, middle, and final colours for the three-stop shader.
  const colorStops = useMemo(
    () => [palette[0], palette[Math.floor(palette.length / 2)], palette[palette.length - 1]].map(toHexColor),
    [palette],
  );
  return (
    <>
      <div
        className={cn(
          styles.gradientStage,
          visible && styles.gradientStageVisible,
          detailRoute && styles.gradientStageDetail,
          detailRoute && styles.gradientStageDetailLayer,
          detailRoute && detailRevealStarted && detailRevealComplete && styles.gradientStageDetailVisible,
          detailRoute && detailRevealStarted && !detailRevealComplete && styles.gradientStageDetailIntro,
          isActive && styles.gradientStageActive,
          "pointer-events-none fixed inset-0 z-0 overflow-hidden",
        )}
        style={{
          bottom: "calc(-1 * env(safe-area-inset-bottom))",
          top: "calc(-1 * env(safe-area-inset-top))",
        }}
        onAnimationEnd={(event) => {
          if (
            event.target === event.currentTarget &&
            detailRoute &&
            detailRevealStarted
          ) {
            onDetailRevealComplete?.();
          }
        }}
        aria-hidden="true"
      >
      <div
        className={cn(
          styles.gradientStageSurface,
          detailRoute && styles.gradientStageSurfaceDetail,
          detailRoute && detailRevealStarted && !detailRevealComplete && styles.gradientStageSurfaceDetailIntro,
        )}
      >
        <Aurora
          colorStops={colorStops}
          blend={0.5}
          amplitude={1.0}
          speed={animated ? 0.5 : 0}
          verticalStretch={isDesktopViewport ? 1.2 : 1.5}
          colorTransitionDuration={animated ? 1200 : 150}
        />
        {showNoise ? (
          <NoiseOverlay className={cn(styles.noiseOverlay, "absolute inset-0 z-[1]")} />
        ) : null}
      </div>
      </div>
    </>
  );
}
