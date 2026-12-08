import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.resolve(__dirname, '../data');
const STORE_PATH = path.join(DATA_DIR, 'store.json');

const DEFAULT_STORE = {
  memberships: [],
  submissions: [],
  topics: [
    {
      id: 'topic-past-astrolabe',
      title: 'Ancient Astronomical Computation & Brass Astrolabes',
      era: 'Past',
      domain: 'Science & Engineering',
      description:
        'Sample placeholder: Investigating how medieval and classical observatories modeled planetary motion with mechanical analog instruments.',
      background:
        'Before digital computers, mechanical sky calculators encoded spherical trigonometry into precision brass plates.',
      tags: ['History of Science', 'Astronomy', 'Analog Computing'],
      popularity: 42,
      createdAt: '2026-11-18',
      publications: ['[Sample Reference: Historical Observatory Mechanisms]'],
      relatedProjects: ['[Sample Slot: 3D Printed Astrolabe Simulator]'],
      contributors: ['[Contributor Placeholder]'],
    },
    {
      id: 'topic-present-edge-ai',
      title: 'Low-Power Edge AI for Campus Environmental Sensing',
      era: 'Present',
      domain: 'AI & Emerging Technologies',
      description:
        'Sample placeholder: Deploying quantized neural models on microcontroller nodes for real-time air quality and energy telemetry.',
      background:
        'Edge inference reduces cloud bandwidth and latency while enabling resilient campus-wide sustainability monitoring.',
      tags: ['Edge AI', 'IoT', 'Sustainability'],
      popularity: 68,
      createdAt: '2026-12-01',
      publications: ['[Sample Reference: TinyML Sensor Benchmark]'],
      relatedProjects: ['[Sample Slot: Campus Microclimate Node]'],
      contributors: ['[Contributor Placeholder]'],
    },
    {
      id: 'topic-future-bci',
      title: 'Non-Invasive Neural Interfaces for Collaborative Design',
      era: 'Future',
      domain: 'Design & Creative Innovation',
      description:
        'Sample placeholder: Exploring speculative human-computer interaction paradigms combining EEG intent signals with spatial canvases.',
      background:
        'Next-generation research environments may translate cognitive state and attention directly into adaptive 3D interfaces.',
      tags: ['BCI', 'Spatial Computing', 'Speculative UX'],
      popularity: 54,
      createdAt: '2026-12-04',
      publications: ['[Sample Reference: Spatial HCI Survey]'],
      relatedProjects: ['[Sample Slot: Thought-to-Canvas Prototype]'],
      contributors: ['[Contributor Placeholder]'],
    },
    {
      id: 'topic-special-mycelium',
      title: 'Bio-Inspired Mycelial Networks as Self-Healing Sensor Grids',
      era: 'Special Research',
      domain: 'Science & Engineering',
      description:
        'Sample placeholder: Experimental interdisciplinary inquiry bridging mycology, bio-electronics, and resilient network topology.',
      background:
        'Fungal hyphae naturally optimize nutrient transport across damaged paths—offering blueprints for fault-tolerant infrastructure.',
      tags: ['Biomimicry', 'Experimental', 'Interdisciplinary'],
      popularity: 77,
      createdAt: '2026-12-06',
      publications: ['[Sample Reference: Bio-Network Topology Notes]'],
      relatedProjects: ['[Sample Slot: Bio-Grid Simulation]'],
      contributors: ['[Contributor Placeholder]'],
    },
  ],
  questions: [
    {
      id: 'q-1',
      title: 'How can classical geometric algorithms inform modern low-power spatial shaders?',
      description:
        'Looking for interdisciplinary perspectives combining historical mathematical methods with WebGL optimization.',
      topicId: 'topic-past-astrolabe',
      era: 'Past',
      domain: 'Research & Publications',
      references: ['[Reference Placeholder: Spherical Projection Notes]'],
      contributions: [],
    },
    {
      id: 'q-2',
      title: 'What is the minimum viable dataset size for reliable campus anomaly detection?',
      description:
        'Comparing synthetic augmentation vs. small curated sensor streams on resource-constrained hardware.',
      topicId: 'topic-present-edge-ai',
      era: 'Present',
      domain: 'AI & Emerging Technologies',
      references: ['[Reference Placeholder: TinyML Benchmarks]'],
      contributions: [],
    },
    {
      id: 'q-3',
      title: 'Can bio-inspired mycelial routing outperform standard mesh protocols under node failure?',
      description:
        'Seeking collaborators from Life Sciences and Computer Science to model adaptive routing weights.',
      topicId: 'topic-special-mycelium',
      era: 'Special Research',
      domain: 'Science & Engineering',
      references: [],
      contributions: [],
    },
  ],
  feedItems: [
    {
      id: 'feed-paper-1',
      type: 'Research Papers',
      era: 'Present',
      domain: 'AI & Emerging Technologies',
      title: '[Sample Paper Slot] Quantized Vision Transformers for Resource-Constrained Labs',
      abstract:
        'Sample placeholder abstract: Evaluates 4-bit and 8-bit quantization tradeoffs for student research clusters without dedicated GPU servers.',
      authors: ['[Author Placeholder — Dept. of CSE]'],
      publicationDetails: '[Target Venue / Student Journal — Editable]',
      references: ['[Citation Placeholder 1]'],
      documentUrl: '',
      likes: 0,
      bookmarks: 0,
      comments: [],
    },
    {
      id: 'feed-project-1',
      type: 'Student Projects',
      era: 'Past',
      domain: 'Science & Engineering',
      title: '[Sample Project Slot] Interactive 3D Brass Astrolabe Reconstruction',
      abstract:
        'Sample placeholder: Cross-departmental build combining historical astronomy manuscripts with browser-based 3D simulation.',
      authors: ['[Team Member Placeholder]'],
      techStack: ['Three.js', 'CAD', 'Historical Archives'],
      repoUrl: '',
      likes: 0,
      bookmarks: 0,
      comments: [],
    },
    {
      id: 'feed-innovation-1',
      type: 'Innovation Showcase',
      era: 'Future',
      domain: 'Entrepreneurship & Startups',
      title: '[Sample Innovation Slot] Modular Micro-Lab Telemetry Kit',
      abstract:
        'Sample placeholder prototype: Low-cost, open-hardware lab instrument kit designed for interdisciplinary student cohorts.',
      authors: ['[Innovator Placeholder]'],
      techStack: ['ESP32', 'React', 'Open Hardware'],
      repoUrl: '',
      likes: 0,
      bookmarks: 0,
      comments: [],
    },
  ],
  discussions: [
    {
      id: 'disc-1',
      title: 'Forming an Interdisciplinary Cohort for AI + Life Sciences',
      author: '[Member Placeholder]',
      domain: 'Skills & Collaboration',
      category: 'Collaboration Request',
      body: 'Looking for 2 students from Biology/Biotech and 2 from CSE/Design to co-author a literature review this semester.',
      createdAt: '2026-12-05',
      replies: [],
    },
    {
      id: 'disc-2',
      title: 'Open Peer-Review Circle: Share Draft Abstracts Here',
      author: '[Research Lead Placeholder]',
      domain: 'Research & Publications',
      category: 'Q&A',
      body: 'Post your 150-word problem statement to receive structured methodology feedback from peers and faculty mentors.',
      createdAt: '2026-12-07',
      replies: [],
    },
  ],
  events: [
    {
      id: 'evt-1',
      title: '[Event Placeholder] ResearchVerse Orientation & Cohort Kickoff',
      date: '[Date TBA]',
      venue: '[Campus Innovation Center]',
      details: 'Introductory session for all departments to form research & prototype teams.',
    },
    {
      id: 'evt-2',
      title: '[Event Placeholder] Paper Writing & Literature Synthesis Lab',
      date: '[Date TBA]',
      venue: '[Seminar Hall / Hybrid]',
      details: 'Hands-on workshop covering citation workflows, problem framing, and peer review.',
    },
  ],
};

export function readStore(customPath = STORE_PATH) {
  const dir = path.dirname(customPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(customPath)) {
    fs.writeFileSync(customPath, JSON.stringify(DEFAULT_STORE, null, 2), 'utf8');
    return structuredClone(DEFAULT_STORE);
  }
  try {
    const raw = fs.readFileSync(customPath, 'utf8');
    const parsed = JSON.parse(raw);
    return { ...structuredClone(DEFAULT_STORE), ...parsed };
  } catch {
    return structuredClone(DEFAULT_STORE);
  }
}

export function writeStore(nextStore, customPath = STORE_PATH) {
  const dir = path.dirname(customPath);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  fs.writeFileSync(customPath, JSON.stringify(nextStore, null, 2), 'utf8');
}
