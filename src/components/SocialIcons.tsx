import React, { useId } from 'react';

export const InstagramIcon: React.FC<{ className?: string }> = ({
  className = 'h-5 w-5',
}) => {
  const gradId = useId();
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <defs>
        <radialGradient
          id={gradId}
          cx="30%"
          cy="107%"
          r="150%"
          fx="30%"
          fy="107%"
        >
          <stop offset="0%" stopColor="#FDF497" />
          <stop offset="5%" stopColor="#FDF497" />
          <stop offset="45%" stopColor="#FD5949" />
          <stop offset="60%" stopColor="#D6249F" />
          <stop offset="90%" stopColor="#285AEB" />
        </radialGradient>
      </defs>
      <rect
        x="2"
        y="2"
        width="20"
        height="20"
        rx="5.5"
        fill={`url(#${gradId})`}
      />
      <rect
        x="5.75"
        y="5.75"
        width="12.5"
        height="12.5"
        rx="3.6"
        stroke="#FFFFFF"
        strokeWidth="1.65"
      />
      <circle
        cx="12"
        cy="12"
        r="3.1"
        stroke="#FFFFFF"
        strokeWidth="1.65"
      />
      <circle cx="15.8" cy="8.2" r="0.95" fill="#FFFFFF" />
    </svg>
  );
};

export const TikTokIcon: React.FC<{
  className?: string;
  variant?: 'light' | 'dark';
}> = ({ className = 'h-5 w-5', variant = 'light' }) => {
  const coreColor = variant === 'dark' ? '#FFFFFF' : '#111111';
  const notePath =
    'M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z';

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path d={notePath} fill="#25F4EE" transform="translate(-0.7 -0.6)" />
      <path d={notePath} fill="#FE2C55" transform="translate(0.7 0.6)" />
      <path d={notePath} fill={coreColor} />
    </svg>
  );
};
