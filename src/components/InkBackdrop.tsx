import { memo } from 'react';

type SplatterSize = 'sm' | 'md' | 'lg' | 'xl';
type SplatterVariant = 0 | 1 | 2 | 3;

interface SplatterSpec {
  id: string;
  size: SplatterSize;
  variant: SplatterVariant;
  top: string;
  left: string;
  rotate: number;
  primary: string;
  secondary: string;
  accent: string;
  primaryOpacity: number;
  secondaryOpacity: number;
}

const SPLATTERS: SplatterSpec[] = [
  {
    id: 'tl-xl',
    size: 'xl',
    variant: 0,
    top: '-6%',
    left: '-5%',
    rotate: 12,
    primary: '#FF0099',
    secondary: '#F04040',
    accent: '#FFF08A',
    primaryOpacity: 0.32,
    secondaryOpacity: 0.24,
  },
  {
    id: 'tr-lg',
    size: 'lg',
    variant: 1,
    top: '-4%',
    left: '79%',
    rotate: -18,
    primary: '#FFF08A',
    secondary: '#E05A00',
    accent: '#D80073',
    primaryOpacity: 0.68,
    secondaryOpacity: 0.25,
  },
  {
    id: 'top-mid-sm',
    size: 'sm',
    variant: 2,
    top: '8%',
    left: '34%',
    rotate: 44,
    primary: '#E05A00',
    secondary: '#FFF08A',
    accent: '#2E1C17',
    primaryOpacity: 0.24,
    secondaryOpacity: 0.56,
  },
  {
    id: 'mid-left-md',
    size: 'md',
    variant: 3,
    top: '28%',
    left: '-3%',
    rotate: -28,
    primary: '#F04040',
    secondary: '#FF0099',
    accent: '#2E1C17',
    primaryOpacity: 0.24,
    secondaryOpacity: 0.22,
  },
  {
    id: 'center-hi-sm',
    size: 'sm',
    variant: 1,
    top: '22%',
    left: '64%',
    rotate: 112,
    primary: '#FFF08A',
    secondary: '#D80073',
    accent: '#E05A00',
    primaryOpacity: 0.62,
    secondaryOpacity: 0.22,
  },
  {
    id: 'mid-right-xl',
    size: 'xl',
    variant: 2,
    top: '34%',
    left: '76%',
    rotate: 36,
    primary: '#FF0099',
    secondary: '#FFF08A',
    accent: '#F04040',
    primaryOpacity: 0.26,
    secondaryOpacity: 0.52,
  },
  {
    id: 'center-sm',
    size: 'sm',
    variant: 0,
    top: '46%',
    left: '24%',
    rotate: -62,
    primary: '#D80073',
    secondary: '#E05A00',
    accent: '#FFF08A',
    primaryOpacity: 0.2,
    secondaryOpacity: 0.22,
  },
  {
    id: 'center-mid-md',
    size: 'md',
    variant: 1,
    top: '51%',
    left: '50%',
    rotate: 19,
    primary: '#FFF08A',
    secondary: '#F04040',
    accent: '#2E1C17',
    primaryOpacity: 0.58,
    secondaryOpacity: 0.2,
  },
  {
    id: 'low-left-lg',
    size: 'lg',
    variant: 2,
    top: '63%',
    left: '4%',
    rotate: 74,
    primary: '#E05A00',
    secondary: '#FFF08A',
    accent: '#D80073',
    primaryOpacity: 0.25,
    secondaryOpacity: 0.6,
  },
  {
    id: 'low-center-sm',
    size: 'sm',
    variant: 3,
    top: '72%',
    left: '38%',
    rotate: -15,
    primary: '#FF0099',
    secondary: '#2E1C17',
    accent: '#FFF08A',
    primaryOpacity: 0.22,
    secondaryOpacity: 0.18,
  },
  {
    id: 'low-right-md',
    size: 'md',
    variant: 0,
    top: '68%',
    left: '78%',
    rotate: -42,
    primary: '#F04040',
    secondary: '#E05A00',
    accent: '#2E1C17',
    primaryOpacity: 0.24,
    secondaryOpacity: 0.22,
  },
  {
    id: 'bl-xl',
    size: 'xl',
    variant: 3,
    top: '78%',
    left: '-6%',
    rotate: 22,
    primary: '#FFF08A',
    secondary: '#E05A00',
    accent: '#D80073',
    primaryOpacity: 0.64,
    secondaryOpacity: 0.24,
  },
  {
    id: 'bot-mid-sm',
    size: 'sm',
    variant: 2,
    top: '87%',
    left: '58%',
    rotate: 138,
    primary: '#E05A00',
    secondary: '#FF0099',
    accent: '#2E1C17',
    primaryOpacity: 0.24,
    secondaryOpacity: 0.2,
  },
  {
    id: 'br-lg',
    size: 'lg',
    variant: 1,
    top: '79%',
    left: '80%',
    rotate: -84,
    primary: '#FF0099',
    secondary: '#F04040',
    accent: '#FFF08A',
    primaryOpacity: 0.28,
    secondaryOpacity: 0.22,
  },
];

function SplatterShape({ spec }: { spec: SplatterSpec }) {
  if (spec.variant === 0) {
    return (
      <>
        <path
          d="M118 28L134 56L164 44L154 78L188 86L160 106L182 134L148 132L152 164L122 146L106 176L90 144L58 158L72 126L40 116L68 94L46 66L82 64L84 30L108 52Z"
          fill={spec.primary}
          fillOpacity={spec.primaryOpacity}
        />
        <path
          d="M104 64L126 58L128 82L150 88L134 108L142 132L116 124L100 142L90 118L68 112L86 92L82 70Z"
          fill={spec.secondary}
          fillOpacity={spec.secondaryOpacity}
        />
        <circle cx="192" cy="54" r="8" fill={spec.accent} fillOpacity="0.65" />
        <circle cx="176" cy="164" r="5" fill={spec.primary} fillOpacity="0.4" />
        <circle cx="42" cy="148" r="6" fill={spec.secondary} fillOpacity="0.36" />
        <circle cx="64" cy="40" r="3.5" fill="#2E1C17" fillOpacity="0.28" />
        <circle cx="138" cy="186" r="4" fill={spec.accent} fillOpacity="0.58" />
      </>
    );
  }

  if (spec.variant === 1) {
    return (
      <>
        <path
          d="M96 24L122 46L154 32L148 66L182 72L162 100L192 122L156 134L168 168L134 156L118 186L96 154L64 170L68 136L34 128L58 100L34 74L68 68L62 34L88 52Z"
          fill={spec.primary}
          fillOpacity={spec.primaryOpacity}
        />
        <path
          d="M92 66L118 58L130 80L154 88L136 112L144 136L116 130L98 148L84 122L60 116L76 92L70 68Z"
          fill={spec.secondary}
          fillOpacity={spec.secondaryOpacity}
        />
        <circle cx="30" cy="48" r="6" fill={spec.accent} fillOpacity="0.48" />
        <circle cx="186" cy="42" r="5" fill={spec.secondary} fillOpacity="0.38" />
        <circle cx="164" cy="184" r="7" fill={spec.primary} fillOpacity="0.44" />
        <circle cx="44" cy="164" r="3.5" fill="#2E1C17" fillOpacity="0.28" />
        <circle cx="200" cy="108" r="4" fill={spec.accent} fillOpacity="0.46" />
      </>
    );
  }

  if (spec.variant === 2) {
    return (
      <>
        <path
          d="M110 22L126 54L160 48L148 78L184 96L152 114L170 148L138 140L132 178L108 148L78 168L80 132L44 132L66 102L36 78L72 72L68 38L96 54Z"
          fill={spec.primary}
          fillOpacity={spec.primaryOpacity}
        />
        <path
          d="M104 68L130 62L134 86L154 98L134 118L136 140L110 128L88 140L86 114L66 102L88 86Z"
          fill={spec.secondary}
          fillOpacity={spec.secondaryOpacity}
        />
        <circle cx="182" cy="64" r="7" fill={spec.accent} fillOpacity="0.4" />
        <circle cx="52" cy="166" r="6" fill={spec.primary} fillOpacity="0.36" />
        <circle cx="160" cy="172" r="4" fill="#2E1C17" fillOpacity="0.28" />
        <circle cx="28" cy="108" r="5" fill={spec.secondary} fillOpacity="0.46" />
      </>
    );
  }

  return (
    <>
      <path
        d="M108 26L134 48L168 40L154 74L188 88L158 112L178 144L142 138L142 174L112 150L86 176L80 138L44 142L62 110L34 86L68 74L60 40L94 52Z"
        fill={spec.primary}
        fillOpacity={spec.primaryOpacity}
      />
      <path
        d="M98 62L126 60L132 84L154 96L132 116L134 142L108 130L84 140L84 114L62 100L86 84Z"
        fill={spec.secondary}
        fillOpacity={spec.secondaryOpacity}
      />
      <circle cx="190" cy="126" r="8" fill={spec.accent} fillOpacity="0.54" />
      <circle cx="48" cy="46" r="5" fill={spec.primary} fillOpacity="0.38" />
      <circle cx="164" cy="28" r="4" fill="#2E1C17" fillOpacity="0.28" />
      <circle cx="62" cy="182" r="6" fill={spec.secondary} fillOpacity="0.34" />
      <circle cx="122" cy="192" r="3.5" fill={spec.primary} fillOpacity="0.36" />
    </>
  );
}

export const InkBackdrop = memo(function InkBackdrop() {
  return (
    <div className="ink-bg" aria-hidden="true">
      {SPLATTERS.map((spec) => (
        <svg
          key={spec.id}
          className={`ink-svg ink-${spec.size}`}
          viewBox="0 0 220 220"
          fill="none"
          style={{
            top: spec.top,
            left: spec.left,
            transform: `rotate(${spec.rotate}deg)`,
          }}
        >
          <SplatterShape spec={spec} />
        </svg>
      ))}
    </div>
  );
});
