import * as React from 'react';
import { cn } from '@/lib/utils';

export function BrandMark({ className }) {
  const gradId = React.useId();

  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('h-9 w-9 shrink-0', className)}
      role="img"
      aria-label="CareerPilot AI logo"
    >
      <title>CareerPilot AI</title>
      <defs>
        <linearGradient id={gradId} x1="12" y1="8" x2="52" y2="56" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#1A8F82" />
          <stop offset="55%" stopColor="#0F5C53" />
          <stop offset="100%" stopColor="#0F2C3D" />
        </linearGradient>
      </defs>

      {/* Outer sweeping teal-to-navy crescent arc */}
      <path
        d="M44.5 11.4C37.8 7.5 29.5 6.8 21.8 10.1C10.1 15.1 4.7 28.6 9.7 40.3C14.7 52.0 28.2 57.4 39.9 52.4C45.3 50.1 49.6 46.2 52.4 41.3C49.6 47.9 43.9 53.3 36.6 55.6C23.6 59.7 9.8 52.4 5.7 39.4C1.6 26.4 8.9 12.6 21.9 8.5C29.8 6.0 38.1 7.3 44.5 11.4Z"
        fill={`url(#${gradId})`}
      />

      {/* 3-step dark navy ascending staircase */}
      <path
        d="M21 44.5H30.5V37.5H40.5V30.5H51V39.2C47.7 45.4 41.3 49.8 33.8 50.6C28.9 51.1 24.4 49.5 21 46.8V44.5Z"
        fill="#13263B"
      />

      {/* Climbing figure reaching toward the star */}
      <circle cx="35.5" cy="18.2" r="3.2" fill="#0F5C53" />
      <path
        d="M46.2 15.6C46.7 16.2 46.6 17.1 45.9 17.6L38.3 23.4L36.5 28.7L41.8 32.1C42.5 32.5 42.8 33.3 42.5 34.1L40.9 37.5H37.2L38.4 34.6L33.5 31.6L30.2 38.1L27.1 43.6H23.2L27.6 35.9L31.4 27.6L26.8 29.1L24.1 33.1C23.6 33.8 22.7 33.9 22.0 33.5C21.3 33.0 21.2 32.1 21.6 31.4L24.8 26.7C25.1 26.3 25.5 26.0 25.9 25.9L33.2 23.2C33.8 22.9 34.5 22.8 35.1 22.9L44.2 15.3C44.8 14.8 45.7 14.9 46.2 15.6Z"
        fill="#0F5C53"
      />

      {/* Four-pointed amber star */}
      <path
        d="M50.5 5.5L52.4 10.6L57.5 12.5L52.4 14.4L50.5 19.5L48.6 14.4L43.5 12.5L48.6 10.6L50.5 5.5Z"
        fill="#ECA116"
      />
    </svg>
  );
}
