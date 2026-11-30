import { useEffect, useRef } from 'react';

interface CelestialCursorProps {
  disabled: boolean;
  isOverInteractive3D?: boolean;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: string;
}

export default function CelestialCursor({
  disabled,
  isOverInteractive3D = false,
}: CelestialCursorProps) {
  const outerRef = useRef<HTMLDivElement>(null);
  const coreRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const interactive3DRef = useRef(isOverInteractive3D);

  useEffect(() => {
    interactive3DRef.current = isOverInteractive3D;
  }, [isOverInteractive3D]);

  useEffect(() => {
    if (disabled) return;

    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d') ?? null;

    const resizeCanvas = () => {
      if (!canvas) return;
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resizeCanvas();

    let targetX = window.innerWidth * 0.5;
    let targetY = window.innerHeight * 0.5;
    let curX = targetX;
    let curY = targetY;
    let lastSpawnX = targetX;
    let lastSpawnY = targetY;
    let isInteractiveDOM = false;
    let raf = 0;

    const particles: DustParticle[] = [];
    const colors = [
      'rgba(244, 216, 184, ',
      'rgba(242, 191, 216, ',
      'rgba(200, 182, 255, ',
      'rgba(250, 247, 255, ',
    ];

    const spawnDust = (x: number, y: number, count = 1) => {
      if (particles.length > 36) return;
      for (let i = 0; i < count; i++) {
        particles.push({
          x: x + (Math.random() - 0.5) * 6,
          y: y + (Math.random() - 0.5) * 6,
          vx: (Math.random() - 0.5) * 0.65,
          vy: (Math.random() - 0.65) * 0.65 - 0.15,
          life: 0,
          maxLife: 24 + Math.random() * 18,
          size: 1.3 + Math.random() * 1.9,
          hue: colors[Math.floor(Math.random() * colors.length)],
        });
      }
    };

    const handleMove = (e: MouseEvent) => {
      targetX = e.clientX;
      targetY = e.clientY;
      const target = e.target as HTMLElement | null;
      isInteractiveDOM = Boolean(
        target?.closest('a, button, [role="button"], .interactive-target')
      );

      const dist = Math.hypot(targetX - lastSpawnX, targetY - lastSpawnY);
      if (dist > 14) {
        spawnDust(targetX, targetY, isInteractiveDOM || interactive3DRef.current ? 2 : 1);
        lastSpawnX = targetX;
        lastSpawnY = targetY;
      }
    };

    const animate = () => {
      curX += (targetX - curX) * 0.2;
      curY += (targetY - curY) * 0.2;
      const activeHover = isInteractiveDOM || interactive3DRef.current;

      if (outerRef.current) {
        const scale = activeHover ? 1.62 : 1;
        outerRef.current.style.transform = `translate3d(${curX}px, ${curY}px, 0) scale(${scale})`;
        outerRef.current.style.borderColor = activeHover
          ? 'rgba(244, 216, 184, 0.9)'
          : 'rgba(216, 198, 255, 0.52)';
        outerRef.current.style.boxShadow = activeHover
          ? '0 0 24px rgba(244, 216, 184, 0.45)'
          : '0 0 20px rgba(200, 182, 255, 0.28)';
      }

      if (coreRef.current) {
        coreRef.current.style.transform = `translate3d(${targetX}px, ${targetY}px, 0) scale(${activeHover ? 1.4 : 1})`;
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
          const p = particles[i];
          p.life++;
          if (p.life >= p.maxLife) {
            particles.splice(i, 1);
            continue;
          }
          p.x += p.vx;
          p.y += p.vy;
          const alpha = (1 - p.life / p.maxLife) * 0.72;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle = `${p.hue}${alpha.toFixed(3)})`;
          ctx.fill();
        }
      }

      raf = requestAnimationFrame(animate);
    };

    window.addEventListener('mousemove', handleMove, { passive: true });
    window.addEventListener('resize', resizeCanvas);
    raf = requestAnimationFrame(animate);

    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('resize', resizeCanvas);
      cancelAnimationFrame(raf);
    };
  }, [disabled]);

  if (disabled) return null;

  return (
    <div className="celestial-cursor-layer" aria-hidden="true">
      <canvas ref={canvasRef} className="cursor-dust-canvas" />
      <div ref={outerRef} className="cursor-halo" />
      <div ref={coreRef} className="cursor-core" />
    </div>
  );
}
