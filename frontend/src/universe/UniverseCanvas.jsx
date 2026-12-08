import { useEffect, useRef, useState } from 'react';
import { SceneManager, isWebGLAvailable } from './SceneManager';
import { EnvironmentManager } from './EnvironmentManager';
import { ScrollAnimationController } from './ScrollAnimationController';

/**
 * Fixed 3D WebGL viewport for the ResearchVerse 2.5D museum corridor.
 * Falls back gracefully to a layered CSS atmospheric backdrop if WebGL is unavailable.
 */
export function UniverseCanvas({ corridorRef, onProgressChange }) {
  const canvasRef = useRef(null);
  const [webglSupported] = useState(() => isWebGLAvailable());

  useEffect(() => {
    if (!webglSupported) {
      return undefined;
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const isMobile = window.innerWidth < 768;

    const sceneManager = new SceneManager(canvas, { isMobile, reducedMotion });
    const environment = new EnvironmentManager(sceneManager);

    const scrollCtrl = new ScrollAnimationController({
      triggerElement: corridorRef?.current || document.body,
      reducedMotion,
      onProgress: (progress) => {
        environment.setScrollProgress(progress);
        onProgressChange?.(progress);
        if (reducedMotion) {
          environment.update(0);
          sceneManager.renderOnce();
        }
      },
    });

    const handlePointerMove = (e) => {
      if (reducedMotion) return;
      const normX = (e.clientX / window.innerWidth) * 2 - 1;
      const normY = (e.clientY / window.innerHeight) * 2 - 1;
      environment.setPointer(normX, normY);
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    sceneManager.start();

    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      scrollCtrl.destroy();
      sceneManager.dispose();
    };
  }, [corridorRef, onProgressChange, webglSupported]);

  if (!webglSupported) {
    return <div className="universe-fallback-bg" aria-hidden="true" />;
  }

  return (
    <canvas
      ref={canvasRef}
      className="universe-canvas"
      aria-hidden="true"
    />
  );
}
