import { useEffect, useRef } from 'react';

/** How far the eyes turn, in units of the drawing. */
const REACH = 9;

/**
 * The face of the TigerDuck icon, whose yellow is the ground it lies on. Its eyes follow a mouse
 * over the element it is in, and it blinks while it is on screen.
 */
export function DuckFace() {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => {
    const face = ref.current!;
    const ground = face.parentElement!;
    const observer = new IntersectionObserver(([entry]) =>
      face.classList.toggle('td-duck--awake', entry.isIntersecting),
    );
    observer.observe(face);
    const look = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const box = face.getBoundingClientRect();
      const x = e.clientX - (box.left + box.width / 2);
      const y = e.clientY - (box.top + box.height * 0.3);
      const far = Math.hypot(x, y) || 1;
      const turn = REACH * Math.min(1, far / 160);
      face.style.setProperty('--look', `translate(${(x / far) * turn}px, ${(y / far) * turn}px)`);
    };
    const rest = () => face.style.removeProperty('--look');
    ground.addEventListener('pointermove', look);
    ground.addEventListener('pointerleave', rest);
    return () => {
      observer.disconnect();
      ground.removeEventListener('pointermove', look);
      ground.removeEventListener('pointerleave', rest);
    };
  }, []);

  return (
    <svg ref={ref} className="td-duck" viewBox="0 0 520 250" aria-hidden="true">
      <g className="td-duck-eyes">
        <ellipse cx="86" cy="62" rx="25" ry="32" />
        <ellipse cx="434" cy="82" rx="25" ry="32" />
      </g>
      <g className="td-duck-freckles">
        <circle cx="14" cy="122" r="8" />
        <circle cx="40" cy="122" r="8" />
        <circle cx="474" cy="146" r="8" />
        <circle cx="500" cy="146" r="8" />
      </g>
      <path
        className="td-duck-beak"
        d="M72 134C150 96 218 110 286 116C352 104 420 112 452 158C478 210 386 252 262 250C140 248 40 188 72 134Z"
      />
      <path className="td-duck-smile" d="M94 150C176 204 330 214 440 176" />
      <g className="td-duck-nose">
        <ellipse cx="224" cy="124" rx="8" ry="7" />
        <ellipse cx="282" cy="130" rx="8" ry="7" />
      </g>
    </svg>
  );
}
