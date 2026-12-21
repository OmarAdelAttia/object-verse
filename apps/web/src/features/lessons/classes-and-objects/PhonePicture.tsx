import { cx } from '@/components/cx.ts';
import styles from './PhonePicture.module.scss';

/** Decorative. The label next to it says whether the phone is ringing. */
export function PhonePicture({ isRinging }: { readonly isRinging: boolean }) {
  return (
    <svg
      viewBox="0 0 160 190"
      className={cx(styles.phone, isRinging && styles.ringing)}
      aria-hidden="true"
    >
      <g className={styles.waves}>
        <path d="M34 62C24 80 24 108 34 126M20 50C4 76 4 112 20 138" />
        <path d="M126 62C136 80 136 108 126 126M140 50C156 76 156 112 140 138" />
      </g>
      <g className={styles.body}>
        <rect x="43" y="12" width="74" height="162" rx="13" fill="#1B2333" />
        <rect
          x="43.750"
          y="12.750"
          width="72.500"
          height="160.500"
          rx="12.300"
          fill="none"
          stroke="#5B6B85"
          strokeWidth="1.500"
        />
        <rect x="117" y="56" width="2.500" height="22" rx="1" fill="#3B485F" />
        <rect
          x="48"
          y="17"
          width="64"
          height="152"
          rx="8.500"
          fill={isRinging ? '#4F46E5' : '#26334B'}
        />
        <rect x="69" y="22" width="22" height="6" rx="3" fill="#0B1020" />
        <g className={styles.call}>
          <circle cx="80" cy="66" r="15" fill="#fff" fillOpacity="0.2" />
          <circle cx="80" cy="61.500" r="5.500" fill="#fff" />
          <path d="M70 76C70 69 90 69 90 76" fill="#fff" />
          <rect x="62" y="90" width="36" height="5" rx="2.500" fill="#fff" fillOpacity="0.85" />
          <circle cx="64" cy="142" r="9" fill="#E0483E" />
          <circle cx="96" cy="142" r="9" fill="#2E9E6B" />
        </g>
        <g className={styles.idle}>
          <rect x="62" y="52" width="36" height="9" rx="3" fill="#fff" fillOpacity="0.5" />
          <rect x="68" y="66" width="24" height="4" rx="2" fill="#fff" fillOpacity="0.3" />
        </g>
      </g>
    </svg>
  );
}
