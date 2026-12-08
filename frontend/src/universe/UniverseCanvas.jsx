import { useEffect, useRef, useState } from 'react';
import { SceneManager, isWebGLAvailable } from './SceneManager';
import { EnvironmentManager } from './EnvironmentManager';
import { ScrollAnimationController } from './ScrollAnimationController';
import { SoundManager } from './SoundManager';

/**
 * Fixed 3D WebGL viewport for the ResearchVerse 2.5D museum corridor.
 * Composites realistic multi-part 3D assemblies in front of Video B (or fallback nebula)
 * and drives procedural Web Audio soundscapes.
 */
export function UniverseCanvas({
  corridorRef,
  onProgressChange,
  scenePreset = 'observatory',
  videoUrl = '',
  soundEnabled = true,
}) {
  const canvasRef = useRef(null);
  const envRef = useRef(null);
  const sceneMgrRef = useRef(null);
  const soundRef = useRef(null);
  const initialPresetRef = useRef(scenePreset);
  const initialVideoRef = useRef(Boolean(videoUrl));
  const initialSoundRef = useRef(soundEnabled);
  const [webglSupported] = useState(() => isWebGLAvailable());

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const sound = new SoundManager({
      reducedMotion,
      muted: !initialSoundRef.current,
    });
    soundRef.current = sound;

    const unlockOnGesture = () => {
      if (soundRef.current && !soundRef.current.muted) {
        soundRef.current.unlock();
      }
    };
    window.addEventListener('pointerdown', unlockOnGesture, { once: true, passive: true });
    window.addEventListener('keydown', unlockOnGesture, { once: true, passive: true });

    if (!webglSupported) {
      return () => {
        window.removeEventListener('pointerdown', unlockOnGesture);
        window.removeEventListener('keydown', unlockOnGesture);
        sound.dispose();
        soundRef.current = null;
      };
    }

    const canvas = canvasRef.current;
    if (!canvas) return undefined;

    const isMobile = window.innerWidth < 768;
    const sceneManager = new SceneManager(canvas, {
      isMobile,
      reducedMotion,
      hasVideoBackdrop: initialVideoRef.current,
    });
    sceneMgrRef.current = sceneManager;

    const environment = new EnvironmentManager(sceneManager, {
      preset: initialPresetRef.current,
    });
    envRef.current = environment;

    const scrollCtrl = new ScrollAnimationController({
      triggerElement: corridorRef?.current || document.body,
      reducedMotion,
      onProgress: (progress) => {
        environment.setScrollProgress(progress);
        sound.updateScroll(progress);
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
      soundRef.current = null;
      window.removeEventListener('pointerdown', unlockOnGesture);
      window.removeEventListener('keydown', unlockOnGesture);
      window.removeEventListener('pointermove', handlePointerMove);
      scrollCtrl.destroy();
      sceneManager.dispose();
      sound.dispose();
    };
  }, [corridorRef, onProgressChange, webglSupported]);

  useEffect(() => {
    if (envRef.current) {
      envRef.current.setPreset(scenePreset);
      soundRef.current?.playChime('era');
    }
  }, [scenePreset]);

  useEffect(() => {
    if (sceneMgrRef.current) {
      sceneMgrRef.current.setVideoBackdrop(Boolean(videoUrl));
    }
  }, [videoUrl]);

  useEffect(() => {
    if (soundRef.current) {
      soundRef.current.setMuted(!soundEnabled);
      if (soundEnabled) {
        soundRef.current.playChime('click');
      }
    }
  }, [soundEnabled]);

  return (
    <>
      {videoUrl && (
        <video
          src={videoUrl}
          autoPlay
          loop
          muted
          playsInline
          preload="metadata"
          className="universe-canvas"
          style={{ objectFit: 'cover', opacity: 0.62, zIndex: 0 }}
        />
      )}
      {!webglSupported ? (
        <div className="universe-fallback-bg" aria-hidden="true" />
      ) : (
        <canvas
          ref={canvasRef}
          className="universe-canvas"
          style={videoUrl ? { zIndex: 1 } : undefined}
          aria-hidden="true"
        />
      )}
    </>
  );
}
