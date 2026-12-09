const P = '#245B4A';

function Frame({ bg, label, children, className = '' }) {
  return (
    <svg
      viewBox="0 0 320 200"
      role="img"
      aria-label={label}
      preserveAspectRatio="xMidYMid slice"
      className={`h-full w-full ${className}`}
    >
      <rect width="320" height="200" fill={bg} />
      <g stroke={P} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        {children}
      </g>
    </svg>
  );
}

const scenes = {
  hands: (
    <Frame bg="#E7EFE8" label="Illustration of hands being washed at a sink">
      <path d="M58 142h204v24a12 12 0 0 1-12 12H70a12 12 0 0 1-12-12z" fill="#FAF7EC" />
      <path d="M70 142h180" />
      <path d="M224 141V96h-26" fill="none" />
      <rect x="188" y="78" width="20" height="14" rx="6" fill="#F3E6B8" />
      <path d="M205 141c0-14 10-22 24-22" fill="none" opacity="0.55" />
      <g transform="rotate(-14 132 118)">
        <rect x="108" y="92" width="38" height="58" rx="18" fill="#F0BE9A" />
        <path d="M116 96v-14M126 94v-16M136 96v-14" fill="none" strokeWidth="2.5" />
      </g>
      <g transform="rotate(14 182 118)">
        <rect x="168" y="92" width="38" height="58" rx="18" fill="#F0BE9A" />
        <path d="M178 96v-14M188 94v-16M198 96v-14" fill="none" strokeWidth="2.5" />
      </g>
      <circle cx="112" cy="80" r="9" fill="#FFFFFF" />
      <circle cx="213" cy="84" r="6" fill="#FFFFFF" />
      <circle cx="196" cy="67" r="4" fill="#FFFFFF" />
    </Frame>
  ),
  teeth: (
    <Frame bg="#E9F0F1" label="Illustration of a tooth and a toothbrush">
      <path
        d="M156 48c-20 0-33 16-29 38 4 24 9 46 16 55 7 9 14 2 16-11 2-11 4-14 8-14s6 3 8 14c2 13 9 20 16 11 7-9 12-31 16-55 4-22-9-38-29-38-11 0-13 5-22 5s-11-5-22-5z"
        fill="#FFFFFF"
      />
      <g transform="rotate(-32 228 74)">
        <rect x="212" y="34" width="26" height="72" rx="12" fill="#F3E6B8" />
        <path d="M218 106v18M226 106v18M234 106v18" />
        <rect x="212" y="30" width="26" height="18" rx="8" fill="#EBA978" />
      </g>
      <circle cx="96" cy="144" r="16" fill="#FFFFFF" />
      <path d="M86 144c4-6 16-6 20 0-4 6-16 6-20 0z" fill="#A8C5AE" />
      <circle cx="118" cy="168" r="7" fill="#FFFFFF" />
    </Frame>
  ),
  bag: (
    <Frame bg="#F5EADF" label="Illustration of a packed school bag">
      <path d="M122 84V70a38 38 0 0 1 76 0v14" fill="none" />
      <rect x="96" y="80" width="128" height="96" rx="22" fill={P} />
      <rect x="96" y="80" width="128" height="40" rx="20" fill="#2E6B57" />
      <rect x="128" y="96" width="64" height="12" rx="6" fill="#F3E6B8" />
      <rect x="118" y="134" width="84" height="30" rx="10" fill="#F3E6B8" />
      <path d="M138 134v30M182 134v30" opacity="0.35" />
      <rect x="234" y="86" width="36" height="52" rx="8" fill="#FFFFFF" transform="rotate(12 234 86)" />
      <path d="M243 96h18M243 106h18" opacity="0.5" strokeWidth="2.5" />
      <circle cx="248" cy="176" r="3.5" fill={P} stroke="none" />
    </Frame>
  ),
  snack: (
    <Frame bg="#F7EDE2" label="Illustration of a simple snack on a plate">
      <ellipse cx="160" cy="128" rx="82" ry="34" fill="#FFFFFF" />
      <ellipse cx="160" cy="128" rx="62" ry="23" fill="#F3E6B8" />
      <circle cx="146" cy="118" r="20" fill="#EBA978" />
      <path d="M146 98c-2-10 6-16 14-16-1 9-6 15-14 16z" fill="#A8C5AE" />
      <path d="M178 132l16-18 16 18z" fill="#A8C5AE" />
      <rect x="72" y="74" width="26" height="38" rx="8" fill="#FFFFFF" />
      <path d="M79 74v-14M91 74v-14" fill="none" strokeWidth="2.5" />
      <circle cx="238" cy="88" r="12" fill="#FFFFFF" />
      <path d="M238 76v24M226 88h24" opacity="0.4" strokeWidth="2.5" />
      <path d="M64 166h192" />
    </Frame>
  ),
  sorting: (
    <Frame bg="#E9F0E8" label="Illustration of objects sorted into colour groups">
      <path d="M48 152h224" />
      <path d="M76 116h52l-8 36H84z" fill="#F3E6B8" />
      <path d="M134 116h52l-8 36h-36z" fill="#DCE8DE" />
      <path d="M192 116h52l-8 36h-36z" fill="#F7DDC9" />
      <circle cx="92" cy="96" r="12" fill="#EBA978" />
      <circle cx="114" cy="88" r="8" fill="#EBA978" />
      <circle cx="152" cy="92" r="12" fill="#A8C5AE" />
      <circle cx="176" cy="100" r="8" fill="#A8C5AE" />
      <circle cx="210" cy="94" r="12" fill="#F3E6B8" />
      <circle cx="232" cy="102" r="8" fill="#F3E6B8" />
      <path d="M60 64c8-8 20-8 28 0" fill="none" />
      <circle cx="252" cy="56" r="7" fill="#FFFFFF" />
    </Frame>
  ),
  identify: (
    <Frame bg="#EEF0E5" label="Illustration of a magnifying glass over an object card">
      <rect x="70" y="54" width="122" height="104" rx="14" fill="#FFFFFF" transform="rotate(-5 70 54)" />
      <rect x="84" y="70" width="94" height="72" rx="8" fill="#F3E6B8" transform="rotate(-5 84 70)" />
      <path d="M118 90h26l6 12v26h-38V102z" fill="#FFFFFF" transform="rotate(-5 118 90)" />
      <path d="M144 102h8" fill="none" transform="rotate(-5 144 102)" />
      <circle cx="206" cy="112" r="36" fill="#FFFFFF" fillOpacity="0.35" />
      <circle cx="206" cy="112" r="36" fill="none" strokeWidth="5" />
      <path d="M232 138l26 24" strokeWidth="8" strokeLinecap="round" />
      <path d="M206 100v10l8 5v9" fill="none" strokeWidth="2.5" />
      <circle cx="246" cy="62" r="6" fill="#EBA978" />
      <circle cx="64" cy="166" r="4" fill={P} stroke="none" />
    </Frame>
  ),
  sequence: (
    <Frame bg="#F2EDE2" label="Illustration of three order cards with arrows">
      <rect x="42" y="66" width="64" height="82" rx="12" fill="#FFFFFF" />
      <rect x="128" y="58" width="64" height="82" rx="12" fill="#FFFFFF" />
      <rect x="214" y="66" width="64" height="82" rx="12" fill="#FFFFFF" />
      <circle cx="74" cy="88" r="12" fill="#F3E6B8" />
      <circle cx="160" cy="80" r="12" fill="#DCE8DE" />
      <circle cx="246" cy="88" r="12" fill="#F7DDC9" />
      <path d="M56 126h36M140 118h40M226 126h36" opacity="0.35" />
      <path d="M104 106h16M190 106h16" />
      <path d="M116 98l8 8-8 8M202 98l8 8-8 8" fill="none" />
      <circle cx="160" cy="174" r="3" fill={P} stroke="none" />
    </Frame>
  ),
  matching: (
    <Frame bg="#E9EEEC" label="Illustration of matching pairs of cards">
      <rect x="52" y="50" width="88" height="58" rx="12" fill="#FFFFFF" />
      <rect x="180" y="50" width="88" height="58" rx="12" fill="#FFFFFF" />
      <rect x="52" y="126" width="88" height="58" rx="12" fill="#FFFFFF" />
      <rect x="180" y="126" width="88" height="58" rx="12" fill="#FFFFFF" />
      <circle cx="96" cy="79" r="15" fill="#A8C5AE" />
      <path d="M224 64l15 26h-30z" fill="#EBA978" />
      <circle cx="96" cy="155" r="15" fill="#EBA978" />
      <path d="M224 140l15 26h-30z" fill="#A8C5AE" />
      <path d="M142 78h34M142 156h34" strokeDasharray="4 6" opacity="0.5" />
      <circle cx="160" cy="116" r="5" fill="#F3E6B8" />
    </Frame>
  ),
  objects: (
    <Frame bg="#F0EEE4" label="Illustration of everyday objects on a tray">
      <rect x="44" y="136" width="232" height="26" rx="13" fill="#FFFFFF" />
      <path d="M60 136v-12a8 8 0 0 1 8-8h184a8 8 0 0 1 8 8v12" fill="none" opacity="0.4" />
      <path d="M78 108h30v28H78z" fill="#FFFFFF" />
      <path d="M108 114h8v10a10 10 0 0 1-8-10z" fill="#FFFFFF" />
      <rect x="132" y="86" width="58" height="50" rx="6" fill="#A8C5AE" transform="rotate(-6 132 86)" />
      <path d="M144 98h30M144 110h30" opacity="0.5" strokeWidth="2.5" transform="rotate(-6 144 98)" />
      <circle cx="224" cy="112" r="24" fill="#EBA978" />
      <path d="M204 104c12-8 28-8 40 0" fill="none" opacity="0.5" />
      <path d="M258 84l8 8M266 80v12h-12" fill="none" opacity="0.5" strokeWidth="2.5" />
    </Frame>
  ),
  star: (
    <Frame bg="#F6EDD3" label="Illustration of a star and sparkles to celebrate progress">
      <path
        d="M160 48l17 35 38 6-28 27 7 38-34-18-34 18 7-38-28-27 38-6z"
        fill="#EBA978"
        strokeWidth="4"
      />
      <path d="M160 76l9 19 21 3-15 15 4 21-19-10-19 10 4-21-15-15 21-3z" fill="#F3E6B8" stroke="none" />
      <path d="M70 66l10 10M250 66l-10 10M84 140l-12 8M240 140l10 8" />
      <circle cx="66" cy="118" r="5" fill="#A8C5AE" />
      <circle cx="252" cy="112" r="6" fill="#A8C5AE" />
      <circle cx="210" cy="168" r="4" fill={P} stroke="none" />
      <circle cx="104" cy="172" r="4" fill="#EBA978" stroke="none" />
    </Frame>
  ),
  leaf: (
    <Frame bg="#E7EFE8" label="Illustration of a small growing plant">
      <path d="M160 166V94" fill="none" />
      <path d="M160 120c-30 0-48-18-48-42 26 0 48 14 48 42z" fill="#A8C5AE" />
      <path d="M160 100c28 0 46-16 46-40-24 0-46 12-46 40z" fill="#F3E6B8" />
      <path d="M120 166h80" />
      <circle cx="92" cy="58" r="6" fill="#EBA978" />
      <circle cx="236" cy="120" r="5" fill="#EBA978" />
    </Frame>
  ),
};

export default function ActivityArt({ art = 'leaf', className = '' }) {
  return <div className={`overflow-hidden bg-secondary/20 ${className}`}>{scenes[art] || scenes.leaf}</div>;
}
