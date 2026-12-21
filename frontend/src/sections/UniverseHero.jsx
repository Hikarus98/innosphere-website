import { useEffect, useRef, useState } from 'react';
import { ArrowRight, BookOpen, ChevronDown } from 'lucide-react';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';

const SPACE_OBSERVATORY_VIDEO =
  'https://svs.gsfc.nasa.gov/vis/a030000/a030800/a030805/hgast-3840x2160p30.mp4';

export function UniverseHero({ onJoinClick, onExploreResearchClick }) {
  const sectionRef = useRef(null);
  const videoRef = useRef(null);
  const [videoFailed, setVideoFailed] = useState(false);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });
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
      if (document.hidden) videoEl.pause();
      else videoEl.play().catch(() => {});
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry) return;
        if (entry.isIntersecting && !document.hidden) {
          videoEl.play().catch(() => {});
        } else {
          videoEl.pause();
        }
      },
      { threshold: 0.05 }
    );

    if (sectionRef.current) observer.observe(sectionRef.current);
    document.addEventListener('visibilitychange', handleVisibility);

    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', handleVisibility);
    };
  }, [reducedMotion, videoFailed]);

  const handleMouseMove = (e) => {
    if (reducedMotion || window.innerWidth < 768) return;
    const x = (e.clientX / window.innerWidth - 0.5) * 14;
    const y = (e.clientY / window.innerHeight - 0.5) * 14;
    setParallax({ x, y });
  };

  return (
    <section
      id="home"
      ref={sectionRef}
      onMouseMove={handleMouseMove}
      style={{
        position: 'relative',
        minHeight: '100svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        padding: '6.5rem 1.25rem 4rem',
        background: '#03050C',
      }}
    >
      {/* Static Deep Observatory Fallback Layer */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: '-4%',
          background:
            'radial-gradient(circle at 72% 24%, rgba(167, 139, 250, 0.22), transparent 42%), radial-gradient(circle at 24% 68%, rgba(103, 232, 249, 0.16), transparent 46%), linear-gradient(180deg, #03050C 0%, #080D1B 100%)',
          transform: reducedMotion
            ? 'none'
            : `translate3d(${parallax.x * -0.4}px, ${parallax.y * -0.4}px, 0)`,
          transition: 'transform 0.35s ease-out',
        }}
      />

      {/* Single Muted Space Observatory Video */}
      {!reducedMotion && !videoFailed && (
        <video
          ref={videoRef}
          src={SPACE_OBSERVATORY_VIDEO}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onError={() => setVideoFailed(true)}
          aria-hidden="true"
          className="universe-video-zoom"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            opacity: 0.58,
            pointerEvents: 'none',
          }}
        />
      )}

      {/* Atmospheric Depth & Readability Gradient Overlay */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(3,5,12,0.58) 0%, rgba(3,5,12,0.42) 45%, rgba(3,5,12,0.92) 100%)',
          pointerEvents: 'none',
        }}
      />

      {/* Subtle Realistic Astronomical Depth Orbs */}
      <div
        aria-hidden="true"
        style={{
          position: 'absolute',
          width: 'min(52vw, 560px)',
          height: 'min(52vw, 560px)',
          borderRadius: '50%',
          right: '-8%',
          top: '10%',
          background:
            'radial-gradient(circle at 35% 35%, rgba(103, 232, 249, 0.14), rgba(8, 13, 27, 0.02) 65%, transparent 72%)',
          border: '1px solid rgba(103, 232, 249, 0.08)',
          filter: 'blur(0.5px)',
          transform: reducedMotion
            ? 'none'
            : `translate3d(${parallax.x * 0.6}px, ${parallax.y * 0.6}px, 0)`,
          transition: 'transform 0.45s ease-out',
          pointerEvents: 'none',
        }}
      />

      <div
        className="container"
        style={{
          position: 'relative',
          zIndex: 2,
          maxWidth: '880px',
          textAlign: 'center',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '0.65rem',
            padding: '0.45rem 1rem',
            borderRadius: '999px',
            background: 'rgba(255, 255, 255, 0.045)',
            border: '1px solid rgba(103, 232, 249, 0.25)',
            backdropFilter: 'blur(12px)',
            marginBottom: '1.5rem',
          }}
        >
          <img
            src={gnuEmblem}
            alt="Guru Nanak University Emblem"
            style={{ width: '24px', height: '24px', borderRadius: '50%', objectFit: 'cover' }}
          />
          <span
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: '0.75rem',
              letterSpacing: '0.12em',
              color: '#67E8F9',
              textTransform: 'uppercase',
            }}
          >
            GURU NANAK UNIVERSITY &bull; UICSA
          </span>
        </div>

        <h1
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2.75rem, 7vw, 5.25rem)',
            fontWeight: 700,
            lineHeight: 1.04,
            letterSpacing: '-0.03em',
            marginBottom: '0.6rem',
            background: 'linear-gradient(135deg, #F8FAFC 0%, #67E8F9 55%, #A78BFA 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          InnoSphere
        </h1>

        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(1.1rem, 2.2vw, 1.45rem)',
            fontWeight: 500,
            color: '#F8FAFC',
            marginBottom: '0.55rem',
          }}
        >
          Research &amp; Development Club
        </p>

        <p
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: '0.95rem',
            letterSpacing: '0.08em',
            color: '#67E8F9',
            marginBottom: '1.15rem',
          }}
        >
          Explore Beyond Boundaries.
        </p>

        <p
          style={{
            color: '#94A3B8',
            fontSize: 'clamp(0.98rem, 1.6vw, 1.12rem)',
            lineHeight: 1.7,
            maxWidth: '640px',
            margin: '0 auto 2rem',
          }}
        >
          A student-driven research community empowering curiosity, innovation and interdisciplinary
          discovery at Guru Nanak University.
        </p>

        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: '0.9rem',
            justifyContent: 'center',
            marginBottom: '3rem',
          }}
        >
          <button type="button" className="btn btn--primary" onClick={onJoinClick}>
            Join InnoSphere <ArrowRight size={17} />
          </button>
          <button type="button" className="btn btn--secondary" onClick={onExploreResearchClick}>
            <BookOpen size={17} /> Explore Research
          </button>
        </div>

        <a
          href="#join"
          aria-label="Scroll to Join InnoSphere"
          style={{
            display: 'inline-flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '0.3rem',
            color: '#94A3B8',
            fontSize: '0.78rem',
            fontFamily: 'var(--font-mono)',
            textDecoration: 'none',
          }}
        >
          <span>SCROLL TO EXPLORE</span>
          <ChevronDown size={18} />
        </a>
      </div>
    </section>
  );
}
