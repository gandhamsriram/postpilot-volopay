import { Instagram, Facebook, Linkedin, Twitter } from 'lucide-react';
import { PLATFORMS } from '../../constants/platforms';

export function PlatformIcon({ platform, className = 'w-3.5 h-3.5' }) {
  switch (platform) {
    case 'instagram':
      return <Instagram className={className} />;
    case 'facebook':
      return <Facebook className={className} />;
    case 'linkedin':
      return <Linkedin className={className} />;
    case 'x':
      return <Twitter className={className} />;
    default:
      return null;
  }
}

export function PlatformBadge({ platform, showLabel = true, size = 'sm' }) {
  const meta = PLATFORMS[platform];
  if (!meta) return null;

  const sizeClass =
    size === 'xs'
      ? 'px-1.5 py-0.5 text-[11px] gap-1'
      : 'px-2 py-0.5 text-xs gap-1.5';

  return (
    <span
      className={`inline-flex items-center font-medium rounded-md border ${meta.bgLight} ${meta.textLight} ${meta.borderLight} ${sizeClass}`}
    >
      <PlatformIcon platform={platform} className={size === 'xs' ? 'w-3 h-3' : 'w-3.5 h-3.5'} />
      {showLabel && <span>{meta.name}</span>}
    </span>
  );
}
