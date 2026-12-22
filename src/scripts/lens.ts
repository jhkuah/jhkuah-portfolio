import { gsap } from 'gsap';

const RADIUS = 120;
let started = false;

/** Shows the thermal copy of a picture in a circle around the pointer. */
export function startLenses(): void {
  if (started) return;
  started = true;

  gsap.matchMedia().add('(hover: hover) and (prefers-reduced-motion: no-preference)', () => {
    const cleanups = [...document.querySelectorAll<HTMLElement>('[data-lens]')].map((lens) => {
      const heat = lens.querySelector<HTMLElement>('.lens-heat');
      if (!heat) return () => {};
      const state = { x: 0, y: 0, r: 0 };
      const apply = () => {
        heat.style.visibility = state.r > 0.5 ? 'visible' : 'hidden';
        heat.style.setProperty('--lens-x', `${state.x}px`);
        heat.style.setProperty('--lens-y', `${state.y}px`);
        heat.style.setProperty('--lens-r', `${state.r}px`);
      };
      const at = (event: PointerEvent) => {
        const box = lens.getBoundingClientRect();
        return { x: event.clientX - box.left, y: event.clientY - box.top };
      };
      const enter = (event: PointerEvent) => {
        gsap.killTweensOf(state);
        Object.assign(state, at(event));
        gsap.to(state, { r: RADIUS, duration: 0.45, ease: 'back.out(1.6)', onUpdate: apply });
      };
      const move = (event: PointerEvent) => {
        gsap.to(state, { ...at(event), duration: 0.25, ease: 'power2.out', onUpdate: apply });
      };
      const leave = () => {
        // The circle may still be opening, and that would outlast the closing.
        gsap.killTweensOf(state, 'r');
        gsap.to(state, { r: 0, duration: 0.3, ease: 'power2.in', onUpdate: apply });
      };
      lens.addEventListener('pointerenter', enter);
      lens.addEventListener('pointermove', move);
      lens.addEventListener('pointerleave', leave);
      return () => {
        gsap.killTweensOf(state);
        state.r = 0;
        apply();
        lens.removeEventListener('pointerenter', enter);
        lens.removeEventListener('pointermove', move);
        lens.removeEventListener('pointerleave', leave);
      };
    });
    return () => cleanups.forEach((cleanup) => cleanup());
  });
}
