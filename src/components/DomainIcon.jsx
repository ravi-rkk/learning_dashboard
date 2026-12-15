import {
  Layers,
  Code2,
  Server,
  Cloud,
  Network,
  Binary,
  Coffee,
  Leaf,
  Sparkles,
  BookOpen,
} from 'lucide-react';

const SLUG_ICON = {
  'full-stack': Layers,
  frontend: Code2,
  backend: Server,
  devops: Cloud,
  'system-design': Network,
  dsa: Binary,
  java: Coffee,
  'spring-boot': Leaf,
  'generative-ai': Sparkles,
};

export function DomainIcon({ slug, size = 16, color = 'currentColor', strokeWidth = 1.8 }) {
  const Icon = SLUG_ICON[slug] || BookOpen;
  return <Icon size={size} color={color} strokeWidth={strokeWidth} />;
}
