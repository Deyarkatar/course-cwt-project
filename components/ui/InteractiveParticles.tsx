'use client';

import { useEffect, useRef } from 'react';

type Particle = {
  x: number;
  y: number;
  originX: number;
  originY: number;
  velocityX: number;
  velocityY: number;
  radius: number;
  color: string;
};

type PointerState = {
  active: boolean;
  lastActiveAt: number;
  x: number;
  y: number;
};

type InteractiveParticlesProps = {
  className?: string;
  disabled?: boolean;
  particleCount?: number;
  interactionRadius?: number;
  particleRadius?: number;
  returnForce?: number;
  damping?: number;
};

const DEFAULT_INTERACTION_RADIUS = 140;
const DEFAULT_PARTICLE_RADIUS = 1.6;
const DEFAULT_RETURN_FORCE = 0.018;
const DEFAULT_DAMPING = 0.9;

function parseRgbVariable(rawValue: string | null | undefined, fallback: [number, number, number]) {
  if (!rawValue) {
    return fallback;
  }

  const parts = rawValue
    .trim()
    .split(/\s+/)
    .map((part) => Number.parseInt(part, 10))
    .filter((part) => Number.isFinite(part));

  if (parts.length !== 3) {
    return fallback;
  }

  return [parts[0], parts[1], parts[2]] as [number, number, number];
}

function rgba(color: [number, number, number], alpha: number) {
  return `rgba(${color[0]}, ${color[1]}, ${color[2]}, ${alpha})`;
}

function getResponsiveParticleCount(width: number, height: number) {
  const areaBasedCount = Math.round((width * height) / 22000);

  if (width < 640) {
    return Math.max(18, Math.min(28, areaBasedCount));
  }

  if (width < 1024) {
    return Math.max(28, Math.min(42, areaBasedCount));
  }

  return Math.max(42, Math.min(70, areaBasedCount));
}

function createParticles({
  width,
  height,
  particleCount,
  particleRadius,
  colors
}: {
  width: number;
  height: number;
  particleCount: number;
  particleRadius: number;
  colors: string[];
}) {
  const aspectRatio = width / Math.max(height, 1);
  const columns = Math.max(5, Math.round(Math.sqrt(particleCount * aspectRatio)));
  const rows = Math.max(4, Math.round(particleCount / columns));
  const xStep = width / columns;
  const yStep = height / rows;
  const particles: Particle[] = [];

  for (let row = 0; row < rows; row += 1) {
    for (let column = 0; column < columns; column += 1) {
      const jitterX = (Math.random() - 0.5) * xStep * 0.5;
      const jitterY = (Math.random() - 0.5) * yStep * 0.5;
      const originX = column * xStep + xStep / 2 + jitterX;
      const originY = row * yStep + yStep / 2 + jitterY;

      particles.push({
        x: originX,
        y: originY,
        originX,
        originY,
        velocityX: 0,
        velocityY: 0,
        radius: particleRadius + Math.random() * particleRadius * 0.9,
        color: colors[(row + column) % colors.length]
      });
    }
  }

  return particles.slice(0, particleCount);
}

export function InteractiveParticles({
  className,
  disabled = false,
  particleCount,
  interactionRadius = DEFAULT_INTERACTION_RADIUS,
  particleRadius = DEFAULT_PARTICLE_RADIUS,
  returnForce = DEFAULT_RETURN_FORCE,
  damping = DEFAULT_DAMPING
}: InteractiveParticlesProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (disabled) {
      return;
    }

    const canvas = canvasRef.current;
    const host = canvas?.parentElement;

    if (!canvas || !host) {
      return;
    }

    const context = canvas.getContext('2d');

    if (!context) {
      return;
    }

    const canvasElement = canvas;
    const hostElement = host;
    const context2d = context;

    const rootStyles = getComputedStyle(document.documentElement);
    const accent = parseRgbVariable(rootStyles.getPropertyValue('--cwt-accent'), [37, 99, 235]);
    const accentSoft = parseRgbVariable(rootStyles.getPropertyValue('--cwt-accent-soft'), [219, 234, 254]);
    const teal = parseRgbVariable(rootStyles.getPropertyValue('--cwt-teal'), [45, 212, 191]);
    const blue = parseRgbVariable(rootStyles.getPropertyValue('--cwt-blue'), [96, 165, 250]);
    const muted = parseRgbVariable(rootStyles.getPropertyValue('--cwt-muted'), [158, 171, 191]);
    const colors = [
      rgba(accent, 0.26),
      rgba(accentSoft, 0.20),
      rgba(teal, 0.18),
      rgba(blue, 0.14),
      rgba(muted, 0.16)
    ];

    const pointer: PointerState = {
      active: false,
      lastActiveAt: 0,
      x: 0,
      y: 0
    };

    const state = {
      width: 0,
      height: 0,
      reducedMotion: false,
      inView: true,
      frameId: 0,
      particles: [] as Particle[]
    };

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    function updatePointer(clientX: number, clientY: number) {
      const rect = hostElement.getBoundingClientRect();
      pointer.active = true;
      pointer.lastActiveAt = performance.now();
      pointer.x = clientX - rect.left;
      pointer.y = clientY - rect.top;
    }

    function clearPointer() {
      pointer.active = false;
      syncAnimation();
    }

    function draw() {
      context2d.clearRect(0, 0, state.width, state.height);

      const lineDistance = state.width < 640 ? 78 : 118;
      context2d.lineWidth = 1;

      for (let index = 0; index < state.particles.length; index += 1) {
        const first = state.particles[index];

        for (let nextIndex = index + 1; nextIndex < state.particles.length; nextIndex += 1) {
          const second = state.particles[nextIndex];
          const distance = Math.hypot(first.x - second.x, first.y - second.y);

          if (distance > lineDistance) {
            continue;
          }

          const alpha = (1 - distance / lineDistance) * (state.width < 640 ? 0.055 : 0.085);
          context2d.strokeStyle = `rgba(37, 99, 235, ${alpha})`;
          context2d.beginPath();
          context2d.moveTo(first.x, first.y);
          context2d.lineTo(second.x, second.y);
          context2d.stroke();
        }
      }

      for (const particle of state.particles) {
        context2d.beginPath();
        context2d.fillStyle = particle.color;
        context2d.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
        context2d.fill();
      }
    }

    function resize() {
      const rect = hostElement.getBoundingClientRect();
      const width = Math.max(1, Math.floor(rect.width));
      const height = Math.max(1, Math.floor(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);

      state.width = width;
      state.height = height;
      canvasElement.width = Math.floor(width * dpr);
      canvasElement.height = Math.floor(height * dpr);
      canvasElement.style.width = `${width}px`;
      canvasElement.style.height = `${height}px`;
      context2d.setTransform(dpr, 0, 0, dpr, 0, 0);

      state.particles = createParticles({
        width,
        height,
        particleCount: particleCount ?? getResponsiveParticleCount(width, height),
        particleRadius,
        colors
      });

      draw();
    }

    function tick() {
      state.frameId = 0;
      const pointerInfluenceActive = pointer.active && performance.now() - pointer.lastActiveAt < 700;
      let hasActiveMotion = pointerInfluenceActive;

      if (!pointerInfluenceActive) {
        pointer.active = false;
      }

      for (const particle of state.particles) {
        const toOriginX = particle.originX - particle.x;
        const toOriginY = particle.originY - particle.y;
        particle.velocityX += toOriginX * returnForce;
        particle.velocityY += toOriginY * returnForce;

        if (pointerInfluenceActive) {
          const deltaX = pointer.x - particle.x;
          const deltaY = pointer.y - particle.y;
          const distance = Math.hypot(deltaX, deltaY) || 1;

          if (distance < interactionRadius) {
            const normalizedDistance = distance / interactionRadius;
            const falloff = (1 - normalizedDistance) ** 2;
            const direction = normalizedDistance < 0.36 ? -1.15 : 0.55;
            const impulse = falloff * 0.22 * direction;

            particle.velocityX += (deltaX / distance) * impulse;
            particle.velocityY += (deltaY / distance) * impulse;
          }
        }

        particle.velocityX *= damping;
        particle.velocityY *= damping;
        particle.x += particle.velocityX;
        particle.y += particle.velocityY;

        if (
          Math.abs(particle.velocityX) > 0.01 ||
          Math.abs(particle.velocityY) > 0.01 ||
          Math.abs(particle.originX - particle.x) > 0.35 ||
          Math.abs(particle.originY - particle.y) > 0.35
        ) {
          hasActiveMotion = true;
        }
      }

      draw();

      if (!state.reducedMotion && state.inView && hasActiveMotion) {
        state.frameId = window.requestAnimationFrame(tick);
      }
    }

    function syncAnimation() {
      if (state.reducedMotion || !state.inView) {
        if (state.frameId !== 0) {
          window.cancelAnimationFrame(state.frameId);
          state.frameId = 0;
        }

        draw();
        return;
      }

      if (state.frameId === 0) {
        state.frameId = window.requestAnimationFrame(tick);
      }
    }

    function handleMotionPreferenceChange() {
      state.reducedMotion = motionQuery.matches;
      syncAnimation();
    }

    const resizeObserver = new ResizeObserver(() => {
      resize();
      syncAnimation();
    });

    const intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        state.inView = Boolean(entry?.isIntersecting);
        syncAnimation();
      },
      {
        threshold: 0.05
      }
    );

    const pointerMoveHandler = (event: PointerEvent) => {
      updatePointer(event.clientX, event.clientY);
      syncAnimation();
    };

    const touchMoveHandler = (event: TouchEvent) => {
      const touch = event.touches[0];

      if (!touch) {
        return;
      }

      updatePointer(touch.clientX, touch.clientY);
      syncAnimation();
    };

    state.reducedMotion = motionQuery.matches;
    resize();
    syncAnimation();
    resizeObserver.observe(hostElement);
    intersectionObserver.observe(hostElement);

    hostElement.addEventListener('pointermove', pointerMoveHandler, { passive: true });
    hostElement.addEventListener('pointerleave', clearPointer, { passive: true });
    hostElement.addEventListener('touchstart', touchMoveHandler, { passive: true });
    hostElement.addEventListener('touchmove', touchMoveHandler, { passive: true });
    hostElement.addEventListener('touchend', clearPointer, { passive: true });
    hostElement.addEventListener('touchcancel', clearPointer, { passive: true });
    motionQuery.addEventListener('change', handleMotionPreferenceChange);

    return () => {
      if (state.frameId !== 0) {
        window.cancelAnimationFrame(state.frameId);
      }

      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      hostElement.removeEventListener('pointermove', pointerMoveHandler);
      hostElement.removeEventListener('pointerleave', clearPointer);
      hostElement.removeEventListener('touchstart', touchMoveHandler);
      hostElement.removeEventListener('touchmove', touchMoveHandler);
      hostElement.removeEventListener('touchend', clearPointer);
      hostElement.removeEventListener('touchcancel', clearPointer);
      motionQuery.removeEventListener('change', handleMotionPreferenceChange);
    };
  }, [damping, disabled, interactionRadius, particleCount, particleRadius, returnForce]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      data-cwt-particles="true"
      className={`pointer-events-none absolute inset-0 h-full w-full ${className ?? ''}`}
    />
  );
}
