import { useEffect, useRef } from 'react';

const COLORS = ['#476b50', '#9abb8c', '#c18551', '#d9a274', '#ecede7', '#f6f4ef', '#a8ada3'];

export function Confetti({ particleCount = 140, duration = 5000 }) {
  const canvasRef = useRef(null);
  const animationRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    let width, height;
    const particles = [];

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    // Launch from the center-top area so pieces rain down across the screen.
    const originX = width / 2;
    const originY = height * 0.25;

    for (let i = 0; i < particleCount; i++) {
      const angle = (Math.random() - 0.5) * Math.PI; // spread upward/outward
      const speed = Math.random() * 12 + 4;
      particles.push({
        x: originX,
        y: originY,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 6, // initial upward burst
        color: COLORS[Math.floor(Math.random() * COLORS.length)],
        size: Math.random() * 7 + 3,
        rotation: Math.random() * 360,
        rotationSpeed: (Math.random() - 0.5) * 20,
        gravity: 0.45,
        drag: 0.96,
        alpha: 1,
        fade: Math.random() * 0.015 + 0.008,
      });
    }

    let frame = 0;
    const maxFrames = duration / 16;

    function animate() {
      frame += 1;
      if (frame > maxFrames) {
        ctx.clearRect(0, 0, width, height);
        window.removeEventListener('resize', resize);
        return;
      }

      ctx.clearRect(0, 0, width, height);

      let alive = 0;
      particles.forEach((p) => {
        if (p.alpha <= 0) return;
        alive += 1;

        p.x += p.vx;
        p.y += p.vy;
        p.vy += p.gravity;
        p.vx *= p.drag;
        p.vy *= p.drag;
        p.rotation += p.rotationSpeed;
        p.alpha = Math.max(0, p.alpha - p.fade);

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.globalAlpha = p.alpha;
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      });

      if (alive === 0) {
        ctx.clearRect(0, 0, width, height);
        window.removeEventListener('resize', resize);
        return;
      }

      animationRef.current = requestAnimationFrame(animate);
    }

    animationRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationRef.current);
      window.removeEventListener('resize', resize);
      if (ctx) ctx.clearRect(0, 0, width, height);
    };
  }, [particleCount, duration]);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100vw',
        height: '100vh',
        pointerEvents: 'none',
        zIndex: 50,
      }}
    />
  );
}
