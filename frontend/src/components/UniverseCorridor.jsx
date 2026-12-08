import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  ArrowRight,
  Compass,
  Cpu,
  FlaskConical,
  History,
  Orbit,
  Sparkles,
} from 'lucide-react';
import innoLogo from '../assets/innosphere-logo.jpg';
import gnuEmblem from '../assets/gnu-emblem.png';
import gnuFullLogo from '../assets/gnu-full-logo.jpg';

gsap.registerPlugin(ScrollTrigger);

const ERA_SCENES = [
  {
    id: 'past',
    number: '01',
    eraLabel: 'THE PAST',
    heading: 'Discover the Origins',
    description:
      'Explore historical discoveries, foundational research, ancient knowledge and the ideas that shaped civilization.',
    themeClass: 'era-scene--past',
    icon: History,
    accent: '#fbbf24',
    highlights: [
      'Ancient Astronomical Observatories & Astrolabes',
      'Foundational Mathematical & Philosophical Treatises',
      'Origins of Scientific Method & Archival Manuscripts',
    ],
    ctaLabel: 'Explore Past Topics',
    filterEra: 'Past',
  },
  {
    id: 'present',
    number: '02',
    eraLabel: 'THE PRESENT',
    heading: "Understand Today's World",
    description:
      'Discover current research, emerging technologies, scientific developments and contemporary challenges.',
    themeClass: 'era-scene--present',
    icon: Cpu,
    accent: '#38bdf8',
    highlights: [
      'Artificial Intelligence & Autonomous Systems',
      'Biomedical, Climate & Sustainable Engineering',
      'Open-Source Student Prototypes & Peer Publications',
    ],
    ctaLabel: 'Explore Present Topics',
    filterEra: 'Present',
  },
  {
    id: 'future',
    number: '03',
    eraLabel: 'THE FUTURE',
    heading: "Imagine What's Next",
    description:
      'Explore future technologies, speculative research, new possibilities and transformative innovations.',
    themeClass: 'era-scene--future',
    icon: Orbit,
    accent: '#c084fc',
    highlights: [
      'Quantum Computing & Neural-Symbolic Architectures',
      'Orbital Habitats, Clean Fusion & Space Robotics',
      'Speculative Design & Next-Generation Interfaces',
    ],
    ctaLabel: 'Explore Future Topics',
    filterEra: 'Future',
  },
];

const SPECIAL_DISCOVERIES = [
  {
    tag: 'Unusual Question',
    title: 'Can bio-inspired mycelial networks form self-healing campus sensor grids?',
    domain: 'Science & Engineering',
  },
  {
    tag: 'Interdisciplinary',
    title: 'Translating classical Indian astronomical geometry into modern orbital mechanics',
    domain: 'Research & Publications',
  },
  {
    tag: 'Experimental Concept',
    title: 'Zero-latency spatial knowledge graphs for collaborative student research labs',
    domain: 'AI & Emerging Tech',
  },
];

const SCENE_PRESETS = [
  { id: 'observatory', label: '1. Space Observatory' },
  { id: 'neural', label: '2. Neural Lattice' },
  { id: 'corridor', label: '3. Museum Corridor' },
  { id: 'warp', label: '4. Cosmic Warp' },
];

const PLAYABLE_VIDEOS = [
  {
    id: 'galaxy-traverse',
    label: 'Video A: Galaxy Traverse 3D',
    url: 'https://svs.gsfc.nasa.gov/vis/a030000/a031000/a031025/galaxy_traverse-1920x1080.mp4',
  },
  {
    id: 'hubble-flight',
    label: 'Video B: Hubble Space Flight',
    url: 'https://svs.gsfc.nasa.gov/vis/a030000/a030800/a030805/hgast-3840x2160p30.mp4',
  },
  {
    id: 'galaxy-collision',
    label: 'Video C: Milky Way Collision',
    url: 'https://svs.gsfc.nasa.gov/vis/a030000/a030900/a030955/mw_m31_m33_a-b-3840x2160.mp4',
  },
];

export function UniverseCorridor({
  corridorRef,
  activeProgress,
  scenePreset = 'observatory',
  videoUrl = '',
  onChangePreset,
  onSelectVideoUrl,
  onSelectVideoFile,
  onEnterPlatform,
  onExploreEra,
  onOpenSpecial,
}) {
  const scenesRootRef = useRef(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reducedMotion || !scenesRootRef.current) return undefined;

    const ctx = gsap.context(() => {
      const panels = gsap.utils.toArray('.era-panel-3d');
      panels.forEach((panel) => {
        gsap.fromTo(
          panel,
          { opacity: 0.25, scale: 0.88, y: 40 },
          {
            opacity: 1,
            scale: 1,
            y: 0,
            ease: 'power2.out',
            scrollTrigger: {
              trigger: panel,
              start: 'top 82%',
              end: 'top 35%',
              scrub: 0.6,
            },
          }
        );
      });
    }, scenesRootRef);

    return () => ctx.revert();
  }, []);

  const scrollToScene = (id) => {
    const el = document.getElementById(id);
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div ref={corridorRef} className="universe-corridor">
      <div ref={scenesRootRef}>
        {/* SCENE 1: HERO — RESEARCHVERSE INTRODUCTION */}
        <section id="home" className="corridor-scene corridor-scene--hero">
          <div className="container">
            <div className="hero-3d-stage">
              <div className="hero-3d-badge">
                <img src={innoLogo} alt="UICSA InnoSphere" className="brand-logo-img" />
                <span>UICSA InnoSphere &times; ResearchVerse</span>
                <img src={gnuEmblem} alt="Guru Nanak University" className="university-emblem" />
              </div>

              <h1 className="hero-3d-title">
                <span className="gradient-text">RESEARCHVERSE</span>
              </h1>

              <p className="hero-3d-tagline">
                &ldquo;Explore the Past. Understand the Present. Invent the Future.&rdquo;
              </p>

              <p className="hero-3d-desc">
                Discover knowledge, explore research and connect ideas across time.
              </p>

              <div className="hero-3d-actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={onEnterPlatform}
                >
                  Enter ResearchVerse <ArrowRight size={17} />
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={() => scrollToScene('past')}
                >
                  Explore Research <Compass size={17} />
                </button>
              </div>

              <div className="university-strip" style={{ marginBottom: '1.5rem' }}>
                <img
                  src={innoLogo}
                  alt="UICSA InnoSphere Official Emblem"
                  className="university-emblem"
                  style={{ width: '44px', height: '44px', borderRadius: '50%' }}
                />
                <img
                  src={gnuEmblem}
                  alt="Guru Nanak University Emblem"
                  className="university-emblem"
                />
                <div className="university-banner-pill">
                  <img
                    src={gnuFullLogo}
                    alt="Guru Nanak University Hyderabad - Empowering Youth"
                    className="university-banner-img"
                  />
                </div>
              </div>

              <div className="hero-3d-hud" aria-label="Scroll progress" style={{ marginBottom: '1.15rem' }}>
                <span>Scroll to travel through time</span>
                <div className="hero-3d-hud__bar">
                  <div
                    className="hero-3d-hud__fill"
                    style={{ width: `${Math.round(activeProgress * 100)}%` }}
                  />
                </div>
              </div>

              <div aria-label="3D Background Style Switcher">
                <span style={{ fontSize: '0.74rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.08em', display: 'block', marginBottom: '0.45rem' }}>
                  Live 3D Background Preview (Click to Switch)
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.45rem', alignItems: 'center' }}>
                  {SCENE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      className={`btn btn--sm ${scenePreset === preset.id ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => onChangePreset?.(preset.id)}
                    >
                      {preset.label}
                    </button>
                  ))}
                  {PLAYABLE_VIDEOS.map((vid) => (
                    <button
                      key={vid.id}
                      type="button"
                      className={`btn btn--sm ${videoUrl === vid.url ? 'btn--primary' : 'btn--secondary'}`}
                      onClick={() => onSelectVideoUrl?.(videoUrl === vid.url ? '' : vid.url)}
                    >
                      {vid.label}
                    </button>
                  ))}
                  <label className="btn btn--secondary btn--sm" style={{ cursor: 'pointer' }}>
                    + Load .MP4 Video
                    <input
                      type="file"
                      accept="video/mp4,video/webm"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) onSelectVideoFile?.(file);
                      }}
                    />
                  </label>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SCENES 2, 3, 4: THE PAST, THE PRESENT, THE FUTURE */}
        {ERA_SCENES.map((scene) => {
          const EraIcon = scene.icon;
          return (
            <section
              key={scene.id}
              id={scene.id}
              className={`corridor-scene ${scene.themeClass}`}
            >
              <div className="container">
                <div className="era-panel-3d">
                  <div className="era-panel-3d__eyebrow" style={{ color: scene.accent }}>
                    <EraIcon size={16} />
                    <span>
                      {scene.number}. {scene.eraLabel}
                    </span>
                  </div>

                  <h2 className="era-panel-3d__title">{scene.heading}</h2>
                  <p className="era-panel-3d__desc">{scene.description}</p>

                  <div className="era-highlights">
                    {scene.highlights.map((item) => (
                      <div key={item} className="era-highlight-chip">
                        <Sparkles size={14} style={{ color: scene.accent, flexShrink: 0 }} />
                        <span>{item}</span>
                      </div>
                    ))}
                  </div>

                  <div className="era-panel-3d__actions">
                    <button
                      type="button"
                      className="btn btn--primary btn--sm"
                      onClick={() => onExploreEra?.(scene.filterEra)}
                    >
                      {scene.ctaLabel} <ArrowRight size={15} />
                    </button>
                    <button
                      type="button"
                      className="btn btn--secondary btn--sm"
                      onClick={() =>
                        scrollToScene(
                          scene.id === 'past'
                            ? 'present'
                            : scene.id === 'present'
                            ? 'future'
                            : 'special-research'
                        )
                      }
                    >
                      Continue Journey
                    </button>
                  </div>
                </div>
              </div>
            </section>
          );
        })}

        {/* SCENE 5: SPECIAL RESEARCH */}
        <section id="special-research" className="corridor-scene era-scene--special">
          <div className="container">
            <div className="era-panel-3d era-panel-3d--wide">
              <div className="era-panel-3d__eyebrow" style={{ color: '#22d3ee' }}>
                <FlaskConical size={16} />
                <span>04. SPECIAL RESEARCH UNIVERSE</span>
              </div>

              <h2 className="era-panel-3d__title">
                Unusual Questions &amp; Interdisciplinary Discoveries
              </h2>
              <p className="era-panel-3d__desc">
                Enter a hidden research universe featuring experimental concepts, frontier
                questions, and bold student-led prototypes across departments.
              </p>

              <div className="special-grid">
                {SPECIAL_DISCOVERIES.map((item) => (
                  <article key={item.title} className="special-card">
                    <span className="badge">{item.tag}</span>
                    <h3 className="special-card__title">{item.title}</h3>
                    <span className="special-card__domain">{item.domain}</span>
                  </article>
                ))}
              </div>

              <div className="era-panel-3d__actions">
                <button
                  type="button"
                  className="btn btn--primary"
                  onClick={onOpenSpecial}
                >
                  Open Special Research Hub <ArrowRight size={16} />
                </button>
                <button
                  type="button"
                  className="btn btn--secondary"
                  onClick={onEnterPlatform}
                >
                  Launch Full Dashboard
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
