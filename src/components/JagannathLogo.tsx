export type JagannathIconStyle =
  | 'emerald-gold'
  | 'pattachitra'
  | 'minimal-flat'
  | '3d-clay'
  | 'css';

export interface JagannathIconSample {
  id: JagannathIconStyle;
  label: string;
  tagline: string;
  imageSrc?: string;
  imageClassName?: string;
  recommended?: boolean;
}

export const JAGANNATH_ICON_SAMPLES: JagannathIconSample[] = [
  {
    id: 'emerald-gold',
    label: 'Emerald & Gold',
    tagline: 'BillDesk theme ke saath best match · Chakra & Shankha',
    imageSrc: '/src/assets/images/jagannath_emerald_gold_1797617685073.jpg',
    imageClassName: 'scale-[1.36]',
    recommended: true,
  },
  {
    id: 'pattachitra',
    label: 'Pattachitra Classic',
    tagline: 'Traditional Odisha mandala aur mala ke saath',
    imageSrc: '/src/assets/images/jagannath_pattachitra_gold_1797617688293.jpg',
    imageClassName: 'scale-[1.15]',
  },
  {
    id: 'minimal-flat',
    label: 'Minimal Flat',
    tagline: 'Clean vector style · Chhote header size me super clear',
    imageSrc: '/src/assets/images/jagannath_minimal_flat_1797617685301.jpg',
    imageClassName: 'scale-[1.36]',
  },
  {
    id: '3d-clay',
    label: '3D Royal Gloss',
    tagline: 'Golden pearl mukut aur smooth 3D look',
    imageSrc: '/src/assets/images/jagannath_3d_clay_1797617686627.jpg',
    imageClassName: 'scale-[1.36]',
  },
  {
    id: 'css',
    label: 'Pure HTML + CSS',
    tagline: 'Code se bana lightweight emblem (zero image file)',
  },
];

const ICON_STYLE_STORAGE_KEY = 'billdesk_jagannath_icon_style_v1';

export function loadJagannathIconStyle(): JagannathIconStyle {
  try {
    const saved = window.localStorage.getItem(ICON_STYLE_STORAGE_KEY);
    if (saved && JAGANNATH_ICON_SAMPLES.some((item) => item.id === saved)) {
      return saved as JagannathIconStyle;
    }
  } catch {
    // Ignore storage access errors in restricted browsers
  }
  return 'css';
}

export function saveJagannathIconStyle(style: JagannathIconStyle): void {
  try {
    window.localStorage.setItem(ICON_STYLE_STORAGE_KEY, style);
  } catch {
    // Ignore storage access errors in restricted browsers
  }
}

interface JagannathLogoProps {
  style?: JagannathIconStyle;
  className?: string;
}

export function JagannathLogo({
  style = 'css',
  className = 'w-9 h-9 md:w-[42px] md:h-[42px]',
}: JagannathLogoProps) {
  const sample = JAGANNATH_ICON_SAMPLES.find((item) => item.id === style);

  if (sample?.imageSrc) {
    return (
      <span
        role="img"
        aria-label={`Lord Jagannath Ji (${sample.label})`}
        title={`Jai Jagannath — ${sample.label}`}
        className={`relative inline-flex items-center justify-center rounded-full overflow-hidden shrink-0 ring-1 ring-black/10 shadow-xs bg-white ${className}`}
      >
        <img
          src={sample.imageSrc}
          alt={`Lord Jagannath Ji ${sample.label} icon`}
          referrerPolicy="no-referrer"
          className={`w-full h-full object-cover object-center ${sample.imageClassName ?? ''}`}
        />
      </span>
    );
  }

  return (
    <span
      role="img"
      aria-label="Lord Jagannath Ji"
      title="Jai Jagannath"
      className={`jagannath-emblem ${className}`}
    >
      <span className="jagannath-crest" aria-hidden="true" />
      <span className="jagannath-crown" aria-hidden="true" />
      <span className="jagannath-face" aria-hidden="true">
        <span className="jagannath-tilak" />
        <span className="jagannath-eye jagannath-eye-left" />
        <span className="jagannath-eye jagannath-eye-right" />
        <span className="jagannath-nose" />
        <span className="jagannath-smile" />
        <span className="jagannath-chin-dot" />
      </span>
      <span className="jagannath-garland" aria-hidden="true" />
    </span>
  );
}
