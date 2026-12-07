import React, { useEffect, useRef } from 'react';

/**
 * Fondo decorativo global e interactivo.
 * - Degradado suave con manchas de luz en la gama cyan de la marca que flotan lentamente.
 * - Una trama de puntos muy sutil.
 * - Un halo de luz que sigue al cursor y un leve efecto de profundidad (parallax).
 * Va fijo detrás de todo el contenido, no recibe clics y respeta "reducir movimiento".
 * Los colores de cada modo (claro/oscuro) están en index.html (.site-bg*).
 */
const InteractiveBackground: React.FC = () => {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const finePointer = window.matchMedia('(pointer: fine)').matches;
    if (reduce || !finePointer) return;

    let frame = 0;
    let tx = window.innerWidth / 2, ty = window.innerHeight / 3;
    let x = tx, y = ty;

    const tick = () => {
      // Suavizado para que el halo acompañe al cursor sin saltos
      x += (tx - x) * 0.08;
      y += (ty - y) * 0.08;
      el.style.setProperty('--mx', `${x}px`);
      el.style.setProperty('--my', `${y}px`);
      el.style.setProperty('--px', `${(x / window.innerWidth - 0.5).toFixed(3)}`);
      el.style.setProperty('--py', `${(y / window.innerHeight - 0.5).toFixed(3)}`);
      if (Math.abs(tx - x) > 0.5 || Math.abs(ty - y) > 0.5) frame = requestAnimationFrame(tick);
      else frame = 0;
    };
    const onMove = (e: PointerEvent) => {
      tx = e.clientX; ty = e.clientY;
      el.classList.add('is-active');
      if (!frame) frame = requestAnimationFrame(tick);
    };
    const onLeave = () => el.classList.remove('is-active');

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerleave', onLeave);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return (
    <div ref={ref} className="site-bg" aria-hidden="true">
      <div className="site-bg__blob site-bg__blob--1" />
      <div className="site-bg__blob site-bg__blob--2" />
      <div className="site-bg__blob site-bg__blob--3" />
      <div className="site-bg__grid" />
      <div className="site-bg__spot" />
    </div>
  );
};

export default InteractiveBackground;
