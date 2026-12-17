// Animated illustration of a person working at a laptop (pure SVG + CSS, no JS).
export default function WorkerScene() {
  return (
    <svg className="worker" viewBox="0 0 420 270" role="img" aria-label="Illustration of a person working on a laptop">
      {/* backdrop */}
      <circle cx="215" cy="130" r="120" fill="rgba(255,255,255,0.07)" />
      <ellipse cx="215" cy="252" rx="180" ry="11" fill="rgba(0,0,0,0.22)" />

      {/* plant */}
      <g>
        <g className="ws-leaf" style={{ animationDelay: "0s" }}><ellipse cx="372" cy="118" rx="7" ry="22" fill="#2fa88c" transform="rotate(-18 372 140)" /></g>
        <g className="ws-leaf" style={{ animationDelay: "-1.3s" }}><ellipse cx="386" cy="116" rx="7" ry="24" fill="#3cc4a3" transform="rotate(14 386 140)" /></g>
        <g className="ws-leaf" style={{ animationDelay: "-2.2s" }}><ellipse cx="379" cy="108" rx="6" ry="22" fill="#1f8f78" /></g>
        <rect x="364" y="140" width="30" height="38" rx="6" fill="#ea6a2f" />
        <rect x="364" y="140" width="30" height="8" rx="4" fill="#cf5821" />
      </g>

      {/* chair */}
      <rect x="58" y="112" width="14" height="92" rx="7" fill="#33413d" />
      <rect x="62" y="196" width="84" height="12" rx="6" fill="#33413d" />
      <rect x="98" y="208" width="8" height="26" rx="3" fill="#26332e" />
      <path d="M70 236 H134" stroke="#26332e" strokeWidth="7" strokeLinecap="round" />
      <circle cx="72" cy="242" r="5" fill="#1b2420" /><circle cx="132" cy="242" r="5" fill="#1b2420" />

      {/* legs */}
      <rect x="84" y="188" width="82" height="19" rx="9.5" fill="#1f3a34" />
      <rect x="150" y="196" width="19" height="46" rx="9" fill="#1f3a34" />
      <ellipse cx="163" cy="244" rx="19" ry="6.5" fill="#f7f3ea" />

      {/* torso */}
      <rect x="78" y="116" width="48" height="82" rx="22" fill="#ea6a2f" />

      {/* back arm (behind laptop) */}
      <g className="ws-arm b">
        <path d="M112 140 L148 172" stroke="#cf5821" strokeWidth="13" strokeLinecap="round" />
        <path d="M148 172 L216 170" stroke="#e8a483" strokeWidth="10" strokeLinecap="round" />
      </g>

      {/* head */}
      <g className="ws-head">
        <rect x="98" y="108" width="13" height="14" rx="5" fill="#e8a483" />
        <circle cx="104" cy="92" r="22" fill="#f2b896" />
        <path d="M81 92 Q79 64 106 65 Q130 67 127 92 Q118 78 101 80 Q89 82 81 92Z" fill="#2b2118" />
        <circle cx="86" cy="96" r="4.5" fill="#e8a483" />
        <circle cx="117" cy="94" r="7.5" fill="none" stroke="#1b2420" strokeWidth="1.8" />
        <path d="M109.5 93 L88 92" stroke="#1b2420" strokeWidth="1.6" />
        <ellipse className="ws-eye" cx="117" cy="94" rx="2.4" ry="3" fill="#1b2420" />
        <path d="M110 106 Q116 110 122 105" fill="none" stroke="#a5583c" strokeWidth="2" strokeLinecap="round" />
      </g>

      {/* desk */}
      <rect x="150" y="176" width="250" height="10" rx="4" fill="#c89b6a" />
      <rect x="188" y="186" width="8" height="58" fill="#a87d4f" />
      <rect x="384" y="186" width="8" height="58" fill="#a87d4f" />

      {/* laptop */}
      <rect x="198" y="94" width="96" height="78" rx="7" fill="#2d3b37" />
      <rect x="204" y="100" width="84" height="66" rx="3" fill="#0b2b25" />
      <rect x="204" y="100" width="84" height="8" fill="#16866f" />
      <circle cx="210" cy="104" r="1.6" fill="#ffd2b8" /><circle cx="216" cy="104" r="1.6" fill="#7be3c8" />
      <rect className="ws-line" x="212" y="118" width="56" height="4" rx="2" fill="#7be3c8" style={{ transformOrigin: "212px 120px" }} />
      <rect className="ws-line" x="212" y="128" width="42" height="4" rx="2" fill="#a9efdc" style={{ transformOrigin: "212px 130px", animationDelay: "-0.8s" }} />
      <rect className="ws-line" x="212" y="138" width="50" height="4" rx="2" fill="#7be3c8" style={{ transformOrigin: "212px 140px", animationDelay: "-1.6s" }} />
      <rect className="ws-cursor" x="212" y="148" width="3" height="9" fill="#ffd2b8" />
      <rect className="ws-bar" x="256" y="140" width="7" height="22" rx="2" fill="#ea6a2f" />
      <rect className="ws-bar" x="266" y="140" width="7" height="22" rx="2" fill="#f08a57" style={{ animationDelay: "-0.6s" }} />
      <rect className="ws-bar" x="276" y="140" width="7" height="22" rx="2" fill="#ea6a2f" style={{ animationDelay: "-1.2s" }} />
      <path d="M186 172 H306 L300 178 H192 Z" fill="#cfd8d4" />

      {/* front arm (over keyboard) */}
      <g className="ws-arm">
        <path d="M112 138 L146 170" stroke="#ea6a2f" strokeWidth="14" strokeLinecap="round" />
        <path d="M146 170 L212 168" stroke="#f2b896" strokeWidth="11" strokeLinecap="round" />
      </g>

      {/* coffee mug + steam */}
      <rect x="322" y="152" width="22" height="24" rx="5" fill="#f7f3ea" />
      <path d="M344 158 q9 0 9 8 q0 8 -9 8" fill="none" stroke="#f7f3ea" strokeWidth="3.5" />
      <rect x="322" y="152" width="22" height="6" rx="3" fill="#6b3f26" />
      <path className="ws-steam" d="M328 146 q-5 -8 0 -14 q5 -6 0 -12" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />
      <path className="ws-steam" style={{ animationDelay: "-1.2s" }} d="M338 146 q-5 -8 0 -14 q5 -6 0 -12" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" />

      {/* notification bubbles */}
      <g className="ws-bubble" style={{ animationDelay: "0s" }}>
        <rect x="268" y="36" width="128" height="32" rx="16" fill="#fff" />
        <circle cx="286" cy="52" r="7" fill="#ea6a2f" />
        <path d="M282.5 52 l3 3 l5 -6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 0)" />
        <text x="300" y="56" fontSize="12" fontWeight="700" fill="#17231f">New message</text>
      </g>
      <g className="ws-bubble" style={{ animationDelay: "-3.5s" }}>
        <rect x="150" y="44" width="124" height="32" rx="16" fill="#fff" />
        <circle cx="168" cy="60" r="7" fill="#16866f" />
        <path d="M164.5 60 l3 3 l5 -6" fill="none" stroke="#fff" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        <text x="182" y="64" fontSize="12" fontWeight="700" fill="#17231f">Order saved</text>
      </g>
    </svg>
  );
}
