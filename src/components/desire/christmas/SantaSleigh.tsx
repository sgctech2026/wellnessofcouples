// Santa's sleigh with two reindeer that flies across the top of its (relative, overflow-hidden)
// parent now and then. Purely decorative: sits behind the content and never takes clicks.

function Reindeer({ lead = false }: { lead?: boolean }) {
  return (
    <g fill="#3b211c" stroke="#3b211c">
      {/* legs, stretched mid-leap */}
      <g strokeWidth="3" strokeLinecap="round" fill="none">
        <path d="M50 52 L69 61" />
        <path d="M45 54 L61 66" />
        <path d="M13 52 L-3 61" />
        <path d="M18 54 L3 66" />
      </g>
      <ellipse cx="31" cy="45" rx="24" ry="11" stroke="none" />
      <path d="M45 40 L57 17 L68 23 L56 47 Z" stroke="none" />
      <ellipse cx="70" cy="20" rx="10" ry="6" transform="rotate(24 70 20)" stroke="none" />
      <path d="M7 42 Q-2 38 -4 44 Q2 46 8 48 Z" stroke="none" />
      {/* antlers */}
      <g strokeWidth="2" strokeLinecap="round" fill="none">
        <path d="M65 15 L60 3 M60 3 L55 1 M61 7 L66 1 M64 12 L72 6" />
      </g>
      {lead && (
        <>
          <circle cx="80" cy="24" r="3" fill="#ff3b3b" stroke="none" />
          <circle cx="80" cy="24" r="6" fill="#ff3b3b" stroke="none" opacity="0.25" />
        </>
      )}
    </g>
  );
}

const CHRISTMAS_ON = false;

export function SantaSleigh({ top = "1.25rem", size = 250 }: { top?: string; size?: number }) {
  // Christmas theme is off (owner, 2026-12-30). Delete this line to bring it back.
  if (!CHRISTMAS_ON) return null;
  return (
    <div aria-hidden className="fx-sleigh-track" style={{ top }}>
      <svg
        className="fx-sleigh"
        viewBox="-8 -4 350 110"
        width={size}
        height={(size * 110) / 350}
        style={{ overflow: "visible" }}
      >
        {/* reins */}
        <path d="M104 64 Q150 40 176 50 M192 50 Q240 36 262 48" stroke="#a8782f" strokeWidth="1.4" fill="none" />

        <g transform="translate(205 6)">
          <Reindeer />
        </g>
        <g transform="translate(150 12)">
          <Reindeer lead />
        </g>

        {/* sleigh */}
        <path d="M-4 52 Q-8 70 8 78 L96 78 Q112 76 108 62 Q104 54 92 54 L10 54 Q0 54 -4 52 Z" fill="#c8202a" />
        <path d="M-4 52 Q-8 70 8 78 L96 78 Q112 76 108 62" fill="none" stroke="#f0c46a" strokeWidth="2.5" />
        <path d="M-6 88 Q50 92 104 86 Q116 84 114 72" fill="none" stroke="#f0c46a" strokeWidth="3" strokeLinecap="round" />
        <path d="M18 78 L18 88 M84 78 L84 87" stroke="#f0c46a" strokeWidth="2.5" />

        {/* gift sack */}
        <ellipse cx="80" cy="50" rx="14" ry="12" fill="#6b3a24" />
        <path d="M74 40 Q80 34 86 40" fill="none" stroke="#f0c46a" strokeWidth="2" />

        {/* Santa */}
        <ellipse cx="46" cy="46" rx="15" ry="14" fill="#e02a33" />
        <rect x="31" y="50" width="30" height="4" fill="#fff" />
        <circle cx="46" cy="28" r="8" fill="#f2c9a5" />
        <path d="M38 30 Q46 44 54 30 Q46 33 38 30 Z" fill="#fff" />
        <path d="M38 25 Q40 11 52 14 Q58 17 54 25 Z" fill="#e02a33" />
        <rect x="37" y="23" width="18" height="4.5" rx="2.2" fill="#fff" />
        <circle cx="57" cy="13" r="3.4" fill="#fff" />
        <circle cx="49" cy="28" r="1" fill="#2a1a14" />
      </svg>
      <span className="fx-sleigh-trail" />
    </div>
  );
}
