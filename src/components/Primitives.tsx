import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';

export function AnimatedNumber({
  value,
  decimals = 0,
  suffix = '',
  className = '',
}: {
  value: number;
  decimals?: number;
  suffix?: string;
  className?: string;
}) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 120, damping: 24, mass: 0.6 });
  const display = useTransform(spring, (latest) => `${latest.toFixed(decimals)}${suffix}`);
  const [text, setText] = useState(`${value.toFixed(decimals)}${suffix}`);

  useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  useEffect(() => {
    return display.on('change', (v) => setText(v));
  }, [display]);

  return <span className={`tabular-nums ${className}`}>{text}</span>;
}

export function ReadinessRing({
  value,
  size = 152,
  strokeWidth = 10,
  label,
  sublabel,
}: {
  value: number;
  size?: number;
  strokeWidth?: number;
  label?: string;
  sublabel?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative inline-flex items-center justify-center shrink-0" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-black/[0.06] dark:text-white/[0.1]"
        />
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="#0071E3"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: dashOffset }}
          transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <AnimatedNumber
          value={clamped}
          decimals={clamped % 1 === 0 ? 0 : 1}
          suffix="%"
          className="font-display text-3xl font-bold tracking-tight text-[#1D1D1F] dark:text-white"
        />
        {label && (
          <span className="mt-0.5 text-xs text-[#6E6E73] dark:text-[#A1A1A6] leading-tight">
            {label}
          </span>
        )}
        {sublabel && (
          <span className="mt-1 text-[11px] font-medium text-[#0071E3] tabular-nums">
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}

export function SkillMarkLogo({ size = 22 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="shrink-0"
    >
      <rect width="24" height="24" rx="6" fill="#1D1D1F" className="dark:fill-white" />
      <path
        d="M7 15.5L10.5 12L13 14.5L17 9"
        stroke="#0071E3"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="17" cy="9" r="1.5" fill="#0071E3" />
    </svg>
  );
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return (
    <div
      className={`animate-pulse rounded-xl bg-black/[0.06] dark:bg-white/[0.08] ${className}`}
    />
  );
}

export function SafeAvatar({
  src,
  name,
  size = 'md',
}: {
  src?: string;
  name: string;
  size?: 'sm' | 'md' | 'lg';
}) {
  const [failed, setFailed] = useState(false);
  const dims =
    size === 'sm' ? 'h-8 w-8 text-xs' : size === 'lg' ? 'h-16 w-16 text-lg' : 'h-10 w-10 text-sm';

  const initials = name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase())
    .join('');

  if (src && !failed) {
    return (
      <img
        src={src}
        alt={name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className={`${dims} rounded-full object-cover object-top shrink-0 border border-black/[0.08] dark:border-white/[0.12]`}
      />
    );
  }

  return (
    <div
      className={`${dims} rounded-full shrink-0 bg-[#E8E8ED] dark:bg-[#29292D] text-[#1D1D1F] dark:text-[#F5F5F7] font-display font-semibold flex items-center justify-center`}
      aria-label={name}
    >
      {initials || 'SS'}
    </div>
  );
}
