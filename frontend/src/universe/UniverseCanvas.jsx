import { useEffect, useRef, useState } from 'react';
import { SceneManager, isWebGLAvailable } from './SceneManager';
import { EnvironmentManager } from './EnvironmentManager';
import { ScrollAnimationController } from './ScrollAnimationController';

const SPACE_OBSERVATORY_VIDEO =
  'https://svs.gsfc.nasa.gov/vis/a030000/a030800/a030805/hgast-3840x2160p30.mp4';

/**
 * Fixed 3D WebGL & Space Observatory video viewport for the ResearchVerse corridor.
 * Pauses video when outside the viewport or when reduced motion is preferred.
 */
export function UniverseCanvas({ corridorRef, onProgressChange }) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const envRef = useRef(null);
  const sceneMgrRef = useRef(null);
  const [webglSupported] = useState(() => isWebGLAvailable());
  const [videoFailed, setVideoFailed] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches
      : false
  );

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const videoEl = videoRef.current;
    if (!videoEl || reducedMotion || videoFailed) return undefined;

    const handleVisibility = () => {
      if (document.hidden) {
        videoEl.pause();
      } else {
        videoEl.play().catch(() => {});
      }
    };

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (!entry) return;
        if (entry.isIntersecting && !document.hidden) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.05 }
    );

    const target = corridorRef?.current || videoEl;
    observer.observe(target);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [corridorRef, reducedMotion, videoFailed]);

  useEffect(() => {
    if (!webglSupported) return undefined;
    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isMobile = window.innerWidth < 768;
    const sceneManager = new SceneManager(canvas, {
      isMobile,
      reducedMotion,
      hasVideoBackdrop: !reducedMotion && !videoFailed,
    });
    sceneMgrRef.current = sceneManager;

    const environment = new EnvironmentManager(sceneManager, {
      preset: 'observatory',
    });
    envRef.current = environment;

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
      envRef.current = null;
      sceneMgrRef.current = null;
      window.removeEventListener('pointermove', handlePointerMove);
      scrollCtrl.destroy();
      sceneManager.dispose();
    };
  }, [corridorRef, onProgressChange, webglSupported, reducedMotion, videoFailed]);

  return (
    <>
      <div className="universe-fallback-bg" aria-hidden="true" />
      {!reducedMotion && !videoFailed && (
        <video
          ref={videoRef}
          src={SPACE_OBSERVATORY_VIDEO}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          className="universe-canvas universe-video-zoom"
          style={{ objectFit: 'cover', opacity: 0.56, zIndex: 0 }}
        />
      )}
      <div
        className="universe-canvas"
        aria-hidden="true"
        style={{
          zIndex: 0,
          background:
            'radial-gradient(circle at 50% 35%, rgba(10, 18, 42, 0.35), rgba(3, 7, 18, 0.82))',
          pointerEvents: 'none',
        }}
      />
      {webglSupported && (
        <canvas
          ref={canvasRef}
          className="universe-canvas"
          style={{ zIndex: 1 }}
          aria-hidden="true"
        />
      )}
    </>
  );
}
