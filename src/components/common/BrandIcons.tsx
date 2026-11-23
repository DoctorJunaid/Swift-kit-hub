import React from 'react';

interface IconProps {
  className?: string;
}

interface BrandImageProps {
  src: string;
  className: string;
}

const BrandLogoImage: React.FC<BrandImageProps> = ({ src, className }) => (
  <img
    src={src}
    alt=""
    width={28}
    height={28}
    loading="eager"
    decoding="async"
    aria-hidden="true"
    className={`object-contain shrink-0 select-none ${className}`}
  />
);

const FlagBadgeImage: React.FC<BrandImageProps> = ({ src, className }) => (
  <img
    src={src}
    alt=""
    width={28}
    height={28}
    loading="eager"
    decoding="async"
    aria-hidden="true"
    className={`rounded-full object-cover shrink-0 select-none ring-1 ring-black/[0.08] ${className}`}
  />
);

export const ShopifyLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/shopify.svg" className={className} />
);

export const EtsyLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/etsy.svg" className={className} />
);

export const AmazonLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/amazon.svg" className={className} />
);

export const TikTokLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/tiktok.svg" className={className} />
);

export const StripeLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/stripe.svg" className={className} />
);

export const PayPalLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/paypal.svg" className={className} />
);

export const LemonSqueezyLogo: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <BrandLogoImage src="/icons/lemonsqueezy.svg" className={className} />
);

export const UsFlagIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <FlagBadgeImage src="/icons/us.svg" className={className} />
);

export const EuFlagIcon: React.FC<IconProps> = ({ className = 'w-5 h-5' }) => (
  <FlagBadgeImage src="/icons/eu.svg" className={className} />
);

export type BrandChannelId = 'shopify' | 'etsy' | 'tiktok' | 'amazon' | 'stripe' | 'paypal';

export function getChannelBrandIcon(id: BrandChannelId, className = 'w-5 h-5'): React.ReactNode {
  switch (id) {
    case 'shopify':
      return <ShopifyLogo className={className} />;
    case 'etsy':
      return <EtsyLogo className={className} />;
    case 'tiktok':
      return <TikTokLogo className={className} />;
    case 'amazon':
      return <AmazonLogo className={className} />;
    case 'stripe':
      return <StripeLogo className={className} />;
    case 'paypal':
      return <PayPalLogo className={className} />;
  }
}

export const SwiftKitHubMark: React.FC<IconProps> = ({ className = 'h-9 w-auto' }) => (
  <img
    src="/brand-mark.png"
    alt=""
    width={41}
    height={36}
    loading="eager"
    decoding="async"
    aria-hidden="true"
    className={`object-contain shrink-0 select-none aspect-[41/36] ${className}`}
  />
);

export const SwiftKitHubWordmark: React.FC<IconProps> = ({ className = 'h-[21px] w-auto' }) => (
  <img
    src="/brand-wordmark.png"
    alt="SwiftKitHub"
    width={149}
    height={22}
    loading="eager"
    decoding="async"
    className={`object-contain shrink-0 select-none aspect-[149/22] ${className}`}
  />
);

interface LockupProps {
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export const SwiftKitHubLockup: React.FC<LockupProps> = ({ size = 'md', className = '' }) => {
  const styles =
    size === 'sm'
      ? { gap: 'gap-2', mark: 'h-7 w-auto', wordmark: 'h-[17px] w-auto' }
      : size === 'lg'
        ? { gap: 'gap-3', mark: 'h-11 w-auto', wordmark: 'h-[26px] w-auto' }
        : { gap: 'gap-2.5', mark: 'h-9 w-auto', wordmark: 'h-[20px] sm:h-[22px] w-auto' };

  return (
    <span className={`inline-flex items-center ${styles.gap} ${className}`}>
      <SwiftKitHubMark className={styles.mark} />
      <SwiftKitHubWordmark className={styles.wordmark} />
    </span>
  );
};
