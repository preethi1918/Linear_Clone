import React from 'react';
import {
  Layout,
  Cpu,
  Smartphone,
  Shield,
  Compass,
  Database,
  Layers,
  Terminal,
  Globe,
  Workflow,
  FolderKanban,
} from 'lucide-react';
import { cn } from '../../services/utils';

export const PROJECT_ICON_OPTIONS = [
  { key: 'layout', label: 'Interface' },
  { key: 'cpu', label: 'Engine' },
  { key: 'smartphone', label: 'Mobile' },
  { key: 'shield', label: 'Security' },
  { key: 'compass', label: 'Strategy' },
  { key: 'database', label: 'Data' },
  { key: 'layers', label: 'System' },
  { key: 'terminal', label: 'CLI / API' },
  { key: 'globe', label: 'Web' },
  { key: 'workflow', label: 'Automation' },
] as const;

export function ProjectIcon({
  name,
  color,
  className,
}: {
  name: string;
  color?: string;
  className?: string;
}) {
  const props = { className: cn('h-4 w-4 shrink-0', className), style: color ? { color } : undefined };
  switch (name) {
    case 'layout':
      return <Layout {...props} />;
    case 'cpu':
      return <Cpu {...props} />;
    case 'smartphone':
      return <Smartphone {...props} />;
    case 'shield':
      return <Shield {...props} />;
    case 'compass':
      return <Compass {...props} />;
    case 'database':
      return <Database {...props} />;
    case 'layers':
      return <Layers {...props} />;
    case 'terminal':
      return <Terminal {...props} />;
    case 'globe':
      return <Globe {...props} />;
    case 'workflow':
      return <Workflow {...props} />;
    default:
      return <FolderKanban {...props} />;
  }
}
