import {
  Atom,
  BookOpen,
  Code2,
  Cpu,
  Lightbulb,
  Palette,
  Presentation,
  Rocket,
  Trophy,
  Users,
  Wrench,
  MessageSquareCode,
  Sparkles,
} from 'lucide-react';

const ICON_MAP = {
  Atom,
  BookOpen,
  Code2,
  Cpu,
  Lightbulb,
  Palette,
  Presentation,
  Rocket,
  Trophy,
  Users,
  Wrench,
  MessageSquareCode,
  Sparkles,
};

export function IconResolver({ name, size = 22, className = '' }) {
  const IconComponent = ICON_MAP[name] || Sparkles;
  return <IconComponent size={size} className={className} aria-hidden="true" />;
}
