import type { Platform } from '@/lib/types';

const PLATFORM_COLORS: Record<Platform, string> = {
  github: 'bg-gray-800 text-white dark:bg-gray-700',
  youtube: 'bg-red-600 text-white',
  twitter: 'bg-sky-500 text-white',
  rss: 'bg-orange-500 text-white',
};

const PLATFORM_LABELS: Record<Platform, string> = {
  github: 'GitHub',
  youtube: 'YouTube',
  twitter: 'Twitter/X',
  rss: 'RSS',
};

interface BadgeProps {
  platform: Platform;
  className?: string;
}

export function PlatformBadge({ platform, className = '' }: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center rounded px-1.5 py-0.5 text-xs font-medium ${PLATFORM_COLORS[platform]} ${className}`}
    >
      {PLATFORM_LABELS[platform]}
    </span>
  );
}
