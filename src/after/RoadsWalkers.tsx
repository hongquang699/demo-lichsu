/* ---------- Hai người đi đường ----------
   Vẽ theo nét người trong tranh cổng trường: cô đạp xe đội nón và cậu đeo cặp đỏ. Mũi hướng sang phải, Roads lật lại khi đường rẽ trái.
   Biến --go (px đã đi) quay bánh xe và bước chân. */

export function Cyclist() {
  return (
    <svg viewBox="0 0 164 176" aria-hidden="true">
      {[38, 126].map((x) => (
        <g key={x} transform={`translate(${x} 140)`} className="rd-man__line">
          <circle r="31" />
          <path className="rd-man__wheel" d="M-31 0H31M0-31V31M-22-22 22 22M22-22-22 22" />
        </g>
      ))}
      <path className="rd-man__bike" d="M38 140 76 142 66 96ZM76 142 112 92 64 100M126 140 110 84" />
      <path className="rd-man__line" d="M108 84 118 78 124 84M56 94H76" />
      <path className="rd-man__cloth" d="M58 90 84 82 98 106 96 146 84 147 80 116 60 108Z" />
      <path className="rd-man__cloth" d="M60 84 50 124 34 118 48 80Z" />
      <path className="rd-man__dark" d="M82 145 100 144 104 152 82 152Z" />
      <path className="rd-man__cloth" d="M60 92 54 62 64 46 82 46 88 62 82 92Z" />
      <path className="rd-man__cloth" d="M76 50 88 60 114 78 110 87 82 74Z" />
      <path className="rd-man__dark" d="M60 24C52 38 52 56 48 72L66 70 78 46 90 42 92 26Z" />
      <path className="rd-man__skin" d="M78 26 94 24 93 38 82 42Z" />
      <path className="rd-man__hat" d="M44 32 78 2 112 24 78 33Z" />
      <path className="rd-man__cut" d="M62 27 77 9M88 25 80 9M67 66 63 86M88 92 90 138" />
    </svg>
  );
}

export function Walker() {
  return (
    <svg viewBox="0 0 90 176" aria-hidden="true">
      <g className="rd-man__leg rd-man__leg--sau">
        <path className="rd-man__dark" d="M36 100H56L54 164 64 170H40Z" />
      </g>
      <g className="rd-man__leg">
        <path className="rd-man__dark" d="M34 100H58L56 164 68 170H40Z" />
        <path className="rd-man__cut" d="M46 110 47 154" />
      </g>
      <path className="rd-man__cloth" d="M32 48 56 46 62 104 30 106Z" />
      <path className="rd-man__bag" d="M8 52 34 46 36 94 10 98Z" />
      <path className="rd-man__cut" d="M15 66 30 63M16 80 31 77" />
      <path className="rd-man__cloth" d="M42 52 54 50 60 78 74 92 68 100 48 84Z" />
      <path className="rd-man__skin" d="M38 24 58 20 60 40 46 48 38 44Z" />
      <path className="rd-man__dark" d="M30 34C26 14 44 4 60 14L62 24 46 26 42 42 34 42Z" />
    </svg>
  );
}
