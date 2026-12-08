import { useEffect, useRef } from 'react';
import { ScanPhase, Verdict } from '../types/analysis';

interface InteractiveBackdropProps {
  scanPhase: ScanPhase;
  verdict?: Verdict;
}

interface NodePoint {
  x: number;
  y: number;
  vx: number;
  vy: number;
  baseRadius: number;
}

interface Ripple {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: string;
}

function getAccentRgb(scanPhase: ScanPhase, verdict?: Verdict): string {
  if (scanPhase === 'complete') {
    if (verdict === 'HIGH') return '232, 93, 127'; // #E85D7F
    if (verdict === 'MEDIUM') return '227, 183, 120'; // #E3B778
    if (verdict === 'LOW') return '79, 163, 160'; // #4FA3A0
  }
  return '218, 123, 147'; // --pink #DA7B93
}

export function InteractiveBackdrop({
  scanPhase,
  verdict,
}: InteractiveBackdropProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stateRef = useRef({ scanPhase, verdict });

  useEffect(() => {
    stateRef.current = { scanPhase, verdict };
  }, [scanPhase, verdict]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)'
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let isMobile = width < 768;
    let dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

    const nodes: NodePoint[] = [];
    const ripples: Ripple[] = [];
    const pointer = {
      x: width * 0.5,
      y: height * 0.32,
      active: false,
    };

    const seedNodes = () => {
      nodes.length = 0;
      const count = isMobile ? 16 : 44;
      for (let i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.28),
          vy: (Math.random() - 0.5) * (isMobile ? 0.2 : 0.28),
          baseRadius: isMobile ? 1.6 : 1.9,
        });
      }
    };

    const applyCanvasSize = (forceReseed = false) => {
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = Math.abs(nextWidth - width) > 20;
      const heightChangedBig = Math.abs(nextHeight - height) > 140;

      width = nextWidth;
      height = nextHeight;
      isMobile = width < 768;
      dpr = isMobile ? 1 : Math.min(window.devicePixelRatio || 1, 1.5);

      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (forceReseed || widthChanged || heightChangedBig) {
        seedNodes();
      }
    };

    applyCanvasSize(true);

    const spawnRipple = (x: number, y: number, color?: string) => {
      if (prefersReducedMotion) return;
      const accent =
        color ?? getAccentRgb(stateRef.current.scanPhase, stateRef.current.verdict);
      ripples.push({
        x,
        y,
        radius: 6,
        maxRadius: Math.min(width, height) * (isMobile ? 0.26 : 0.34),
        alpha: 0.38,
        color: accent,
      });
      if (ripples.length > 4) ripples.shift();
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'mouse' || e.buttons > 0) {
        pointer.x = e.clientX;
        pointer.y = e.clientY;
        pointer.active = true;
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      spawnRipple(e.clientX, e.clientY);
    };

    const onPointerLeave = () => {
      pointer.active = false;
    };

    const onResize = () => applyCanvasSize(false);

    window.addEventListener('resize', onResize, { passive: true });
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('pointerdown', onPointerDown, { passive: true });
    window.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    let lastFrameTime = 0;

    const render = (now: number) => {
      if (document.hidden) {
        rafId = requestAnimationFrame(render);
        return;
      }

      // Throttle mobile canvas to ~30fps so touch scrolling & UI stay silky smooth
      const minInterval = isMobile ? 32 : 16;
      if (now - lastFrameTime < minInterval && !prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
        return;
      }
      lastFrameTime = now;

      const { scanPhase: phase, verdict: currentVerdict } = stateRef.current;
      const accentRgb = getAccentRgb(phase, currentVerdict);

      // Clear over the static CSS vertical gradient (--slate to --forest)
      ctx.clearRect(0, 0, width, height);

      // Subtle interactive pointer halo (only when pointer active or desktop ambient)
      if (pointer.active || !isMobile) {
        const haloX = pointer.active ? pointer.x : width * 0.5;
        const haloY = pointer.active ? pointer.y : height * 0.28;
        const haloRadius = Math.min(width, height) * 0.44;
        const halo = ctx.createRadialGradient(
          haloX,
          haloY,
          0,
          haloX,
          haloY,
          haloRadius
        );
        halo.addColorStop(
          0,
          `rgba(${accentRgb}, ${pointer.active ? 0.13 : 0.07})`
        );
        halo.addColorStop(0.55, 'rgba(55, 110, 111, 0.05)');
        halo.addColorStop(1, 'transparent');
        ctx.fillStyle = halo;
        ctx.fillRect(0, 0, width, height);
      }

      const maxLinkDist = isMobile ? 115 : 145;
      const maxLinkDistSq = maxLinkDist * maxLinkDist;
      const interactRadius = isMobile ? 120 : 185;
      const interactRadiusSq = interactRadius * interactRadius;

      // Update & gently pull nodes near cursor/touch
      if (!prefersReducedMotion) {
        for (const n of nodes) {
          n.x += n.vx;
          n.y += n.vy;

          if (n.x < 0 || n.x > width) n.vx *= -1;
          if (n.y < 0 || n.y > height) n.vy *= -1;
          n.x = Math.max(0, Math.min(width, n.x));
          n.y = Math.max(0, Math.min(height, n.y));

          if (pointer.active) {
            const dx = pointer.x - n.x;
            const dy = pointer.y - n.y;
            const distSq = dx * dx + dy * dy;
            if (distSq > 576 && distSq < interactRadiusSq) {
              const dist = Math.sqrt(distSq);
              const force = (1 - dist / interactRadius) * 0.35;
              n.x += (dx / dist) * force;
              n.y += (dy / dist) * force;
            }
          }
        }
      }

      // Draw subtle hairline constellation links using squared distance first
      ctx.lineWidth = 1;
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = a.x - b.x;
          const dy = a.y - b.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxLinkDistSq) {
            const dist = Math.sqrt(distSq);
            const fade = 1 - dist / maxLinkDist;
            let nearCursor = false;
            if (pointer.active) {
              const pdx = (a.x + b.x) * 0.5 - pointer.x;
              const pdy = (a.y + b.y) * 0.5 - pointer.y;
              nearCursor = pdx * pdx + pdy * pdy < interactRadiusSq;
            }
            ctx.strokeStyle = nearCursor
              ? `rgba(${accentRgb}, ${(fade * 0.34).toFixed(2)})`
              : `rgba(169, 184, 190, ${(fade * 0.14).toFixed(2)})`;
            ctx.beginPath();
            ctx.moveTo(a.x, a.y);
            ctx.lineTo(b.x, b.y);
            ctx.stroke();
          }
        }
      }

      // Draw node points
      for (const n of nodes) {
        let prox = 0;
        let nearCursor = false;
        if (pointer.active) {
          const dx = n.x - pointer.x;
          const dy = n.y - pointer.y;
          const distSq = dx * dx + dy * dy;
          if (distSq < interactRadiusSq) {
            nearCursor = true;
            prox = 1 - Math.sqrt(distSq) / interactRadius;
          }
        }

        ctx.fillStyle = nearCursor
          ? `rgba(${accentRgb}, ${(0.45 + prox * 0.5).toFixed(2)})`
          : 'rgba(169, 184, 190, 0.32)';
        ctx.beginPath();
        ctx.arc(n.x, n.y, n.baseRadius + prox * 1.4, 0, Math.PI * 2);
        ctx.fill();

        if (nearCursor && pointer.active) {
          ctx.strokeStyle = `rgba(${accentRgb}, ${(prox * 0.25).toFixed(2)})`;
          ctx.beginPath();
          ctx.moveTo(n.x, n.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.stroke();
        }
      }

      // Click / tap ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const rp = ripples[i];
        rp.radius += isMobile ? 4.2 : 3.6;
        rp.alpha *= 0.955;
        if (rp.alpha < 0.015 || rp.radius > rp.maxRadius) {
          ripples.splice(i, 1);
          continue;
        }
        ctx.strokeStyle = `rgba(${rp.color}, ${rp.alpha.toFixed(2)})`;
        ctx.lineWidth = 1.25;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.radius, 0, Math.PI * 2);
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = requestAnimationFrame(render);
      }
    };

    rafId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerleave', onPointerLeave);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      <canvas ref={canvasRef} className="h-full w-full block" />
    </div>
  );
}
