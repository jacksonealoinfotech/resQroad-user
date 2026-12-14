import brandLogoUrl from '@/assets/images/brand-logo.svg';

export interface BrandMarkProps {
  className?: string;
  size?: number;
  alt?: string;
}

export function BrandMark({ className, size = 32, alt = 'Platform logo' }: BrandMarkProps) {
  return (
    <img
      src={brandLogoUrl}
      width={size}
      height={size}
      alt={alt}
      className={className}
      decoding="async"
    />
  );
}
