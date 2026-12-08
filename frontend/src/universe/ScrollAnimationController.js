import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * Connects Lenis smooth inertia scrolling with GSAP ScrollTrigger to drive
 * the 2.5D museum camera corridor.
 */
export class ScrollAnimationController {
  constructor({ triggerElement, onProgress, reducedMotion = false }) {
    this.triggerElement = triggerElement;
    this.onProgress = onProgress;
    this.reducedMotion = reducedMotion;
    this.lenis = null;
    this.scrollTrigger = null;
    this._rafCallback = null;

    this._init();
  }

  _init() {
    if (!this.reducedMotion) {
      this.lenis = new Lenis({
        duration: 1.25,
        easing: (t) => Math.min(1, 1.001 - 2 ** (-10 * t)),
        smoothWheel: true,
        touchMultiplier: 1.4,
      });

      this.lenis.on('scroll', ScrollTrigger.update);

      this._rafCallback = (time) => {
        this.lenis?.raf(time * 1000);
      };
      gsap.ticker.add(this._rafCallback);
      gsap.ticker.lagSmoothing(0);
    }

    if (this.triggerElement) {
      this.scrollTrigger = ScrollTrigger.create({
        trigger: this.triggerElement,
        start: 'top top',
        end: 'bottom bottom',
        scrub: this.reducedMotion ? false : 0.8,
        onUpdate: (self) => {
          this.onProgress?.(self.progress);
        },
      });
    }
  }

  scrollTo(target) {
    if (this.lenis) {
      this.lenis.scrollTo(target, { duration: 1.2 });
    } else if (typeof target === 'string') {
      const el = document.querySelector(target);
      el?.scrollIntoView({ behavior: 'auto' });
    }
  }

  destroy() {
    if (this.scrollTrigger) {
      this.scrollTrigger.kill();
      this.scrollTrigger = null;
    }
    if (this._rafCallback) {
      gsap.ticker.remove(this._rafCallback);
      this._rafCallback = null;
    }
    if (this.lenis) {
      this.lenis.destroy();
      this.lenis = null;
    }
  }
}
