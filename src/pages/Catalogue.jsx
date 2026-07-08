import React from "react";

// Stylized illustrated figure (not a photo — see chat note on cost/licensing).
// pose: "sitting" (legs stretched, shoes visible) | "standing" (stylish pose)
function Figure({ pose, skin, outfit, outfitColors, shoeColor, animClass }) {
  const [c1, c2, c3] = outfitColors;

  if (pose === "sitting") {
    return (
      <svg viewBox="0 0 220 220" className={animClass}>
        {/* seat */}
        <ellipse cx="110" cy="196" rx="70" ry="10" fill="#00000010" />
        {/* stretched legs */}
        <rect x="70" y="150" width="95" height="20" rx="10" fill={skin} />
        <rect x="55" y="150" width="95" height="20" rx="10" fill={skin} opacity="0.85" transform="translate(0,14)"/>
        {/* shoes at end of stretched legs */}
        <ellipse cx="172" cy="160" rx="18" ry="11" fill={shoeColor} />
        <ellipse cx="160" cy="176" rx="18" ry="11" fill={shoeColor} opacity="0.9" />
        {/* torso seated */}
        <rect x="80" y="90" width="60" height="70" rx="20" fill={c1} />
        {outfit === "skirt" && <path d={`M78 150 L60 170 L162 170 L142 150 Z`} fill={c2} />}
        {/* arms */}
        <rect x="60" y="100" width="18" height="55" rx="9" fill={c2} transform="rotate(-10 60 100)"/>
        <rect x="142" y="100" width="18" height="55" rx="9" fill={c2} transform="rotate(10 142 100)"/>
        {/* head */}
        <circle cx="110" cy="60" r="26" fill={skin} />
        <path d="M84 55 Q110 30 136 55 Q136 40 110 38 Q84 40 84 55 Z" fill="#2b2019" />
        {c3 && <circle cx="110" cy="95" r="6" fill={c3} />}
      </svg>
    );
  }

  // standing, stylish pose (hand on hip, slight lean)
  return (
    <svg viewBox="0 0 220 260" className={animClass}>
      <ellipse cx="110" cy="248" rx="55" ry="9" fill="#00000010" />
      {/* legs */}
      <path d="M92 170 L86 236 L104 236 L108 176 Z" fill={skin} />
      <path d="M118 176 L122 236 L138 236 L128 170 Z" fill={skin} />
      {/* shoes */}
      <ellipse cx="94" cy="240" rx="16" ry="9" fill={shoeColor} />
      <ellipse cx="130" cy="240" rx="16" ry="9" fill={shoeColor} />
      {/* garment (gown / skirt+top) */}
      {outfit === "gown" ? (
        <path d="M78 100 Q110 90 142 100 L150 190 Q110 205 70 190 Z" fill={c1} />
      ) : (
        <>
          <rect x="82" y="100" width="56" height="55" rx="14" fill={c1} />
          <path d="M76 152 L64 195 L156 195 L144 152 Z" fill={c2} />
        </>
      )}
      {c3 && <rect x="95" y="112" width="30" height="8" rx="4" fill={c3} />}
      {/* arm on hip (stylish) */}
      <path d="M78 108 Q55 120 62 145 Q70 150 78 140 Z" fill={c2} />
      <rect x="140" y="108" width="16" height="50" rx="8" fill={c2} transform="rotate(8 140 108)" />
      {/* head */}
      <circle cx="110" cy="70" r="24" fill={skin} />
      <path d="M86 66 Q110 40 134 66 Q136 48 110 46 Q84 48 86 66 Z" fill="#2b2019" />
    </svg>
  );
}

const LOOKS = [
  { pose: "sitting", outfit: "gown", skin: "#C68863", outfitColors: ["#E8672A", "#BFE6A6", "#14140F"], shoeColor: "#14140F", title: "Caribbean gown + covered shoes", note: "Multicolor · seated, legs stretched" },
  { pose: "standing", outfit: "top-skirt", skin: "#8D5A3B", outfitColors: ["#FFFFFF", "#14140F", "#E8672A"], shoeColor: "#E8672A", title: "Top, straight skirt & heels", note: "Black & white · standing pose" },
  { pose: "sitting", outfit: "top-skirt", skin: "#E8B486", outfitColors: ["#7CBF63", "#FFDCB8", "#14140F"], shoeColor: "#7CBF63", title: "Skirt suit & flat sandals", note: "Multicolor · legs stretched, shoes visible" },
  { pose: "standing", outfit: "gown", skin: "#5C3A26", outfitColors: ["#14140F", "#FFFFFF", "#BFE6A6"], shoeColor: "#14140F", title: "Straight gown + wedge slippers", note: "Black & white accent · stylish stance" },
  { pose: "standing", outfit: "top-skirt", skin: "#D9976B", outfitColors: ["#E8672A", "#BFE6A6", "#FFFFFF"], shoeColor: "#BFE6A6", title: "Flare skirt & pleated top", note: "Multicolor · hand-on-hip pose" },
  { pose: "sitting", outfit: "gown", skin: "#B97A50", outfitColors: ["#FFFFFF", "#E8672A", "#7CBF63"], shoeColor: "#FFFFFF", title: "Caribbean gown + sandal with heel", note: "Multicolor · seated stretch" },
];

export default function Catalogue() {
  return (
    <div>
      <div className="catalogue-hero">
        <h1>Get inspired</h1>
        <p>A living lookbook of shoe and clothing combinations — every color, silhouette, and pairing here can be recreated on your own palette in the design studio.</p>
      </div>
      <div className="catalogue-grid">
        {LOOKS.map((look, i) => (
          <div className="figure-card" key={i} style={{ animationDelay: `${i * 0.12}s` }}>
            <div className="figure-svg-wrap">
              <Figure {...look} animClass={i % 3 === 0 ? "figure-pop" : i % 3 === 1 ? "figure-waggle" : "figure-pop figure-waggle"} />
            </div>
            <h3>{look.title}</h3>
            <p>{look.note}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
