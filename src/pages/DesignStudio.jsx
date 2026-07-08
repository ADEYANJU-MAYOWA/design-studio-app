import React, { useMemo, useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import {
  SHOE_CATEGORIES,
  CLOTH_CATEGORIES,
  SHOE_MATERIALS,
  CLOTH_MATERIALS,
} from "../utils/taxonomy";
import { generateDesigns, downloadSvgAsPng } from "../utils/designGenerator";

const PALETTE = [
  "#E8672A", "#FF8A3D", "#FFC15E", "#F4E04D",
  "#7CBF63", "#BFE6A6", "#2E9E7C", "#3AAFA9",
  "#3E7CB1", "#5B5FDE", "#8E5FDE", "#C15FDE",
  "#DE5F8E", "#B23A48", "#14140F", "#5A5A52",
  "#A6A69C", "#FFFFFF", "#7A4A2B", "#D9976B",
];

const MAX_COLORS = 3;

export default function DesignStudio() {
  const { currentUser, profile } = useAuth();
  const [category, setCategory] = useState("shoe"); // "shoe" | "cloth"
  const [group, setGroup] = useState(Object.keys(SHOE_CATEGORIES)[0]);
  const [subtype, setSubtype] = useState(SHOE_CATEGORIES[Object.keys(SHOE_CATEGORIES)[0]][0]);
  const [material, setMaterial] = useState(SHOE_MATERIALS[0]);
  const [colors, setColors] = useState([PALETTE[0]]);
  const [customColor, setCustomColor] = useState("#");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null); // [{svg, label}, {svg, label}]
  const [showModal, setShowModal] = useState(false);
  const [saveError, setSaveError] = useState("");

  const categories = category === "shoe" ? SHOE_CATEGORIES : CLOTH_CATEGORIES;
  const materials = category === "shoe" ? SHOE_MATERIALS : CLOTH_MATERIALS;
  const subtypes = categories[group] || [];

  function switchCategory(next) {
    setCategory(next);
    const cats = next === "shoe" ? SHOE_CATEGORIES : CLOTH_CATEGORIES;
    const firstGroup = Object.keys(cats)[0];
    setGroup(firstGroup);
    setSubtype(cats[firstGroup][0]);
    setMaterial(next === "shoe" ? SHOE_MATERIALS[0] : CLOTH_MATERIALS[0]);
  }

  function switchGroup(g) {
    setGroup(g);
    setSubtype(categories[g][0]);
  }

  function toggleColor(hex) {
    setColors((prev) => {
      if (prev.includes(hex)) return prev.filter((c) => c !== hex);
      if (prev.length >= MAX_COLORS) return prev; // hard cap at 3
      return [...prev, hex];
    });
  }

  function addCustomColor() {
    const hex = customColor.trim();
    const valid = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/.test(hex);
    if (!valid) return;
    if (colors.includes(hex) || colors.length >= MAX_COLORS) return;
    setColors((prev) => [...prev, hex]);
    setCustomColor("#");
  }

  const canGenerate = colors.length >= 1 && colors.length <= MAX_COLORS && subtype && material;

  const paletteFilled = useMemo(() => {
    // Repeats colors up to 3 slots so the generator always has 3 to draw from
    const arr = [...colors];
    while (arr.length < 3) arr.push(colors[arr.length % colors.length]);
    return arr;
  }, [colors]);

  async function handleGenerate() {
    if (!canGenerate) return;
    setLoading(true);
    setSaveError("");
    try {
      const designs = generateDesigns({ category, subtype, colors: paletteFilled, material });
      setResults(designs);
      setShowModal(true);

      // Save a record so designs persist per user (multi-user, Firestore)
      if (currentUser) {
        await addDoc(collection(db, "designs"), {
          userId: currentUser.uid,
          userName: profile?.fullName || "",
          role: profile?.role || "",
          category,
          group,
          subtype,
          material,
          colors,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      setSaveError("Design generated, but couldn't save to your history: " + err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="studio-layout">
      {/* ---------- Controls panel ---------- */}
      <div className="panel">
        <h2>Build your design</h2>

        <div className="panel-section">
          <div className="label">1. What are you designing?</div>
          <div className="category-toggle">
            <button className={category === "shoe" ? "active" : ""} onClick={() => switchCategory("shoe")}>👞 Footwear</button>
            <button className={category === "cloth" ? "active" : ""} onClick={() => switchCategory("cloth")}>👗 Clothing</button>
          </div>
        </div>

        <div className="panel-section">
          <div className="label">2. Category</div>
          <div className="chip-row">
            {Object.keys(categories).map((g) => (
              <button key={g} className={`chip ${group === g ? "active" : ""}`} onClick={() => switchGroup(g)}>{g}</button>
            ))}
          </div>
        </div>

        <div className="panel-section">
          <div className="label">3. Type</div>
          <div className="chip-row">
            {subtypes.map((s) => (
              <button key={s} className={`chip ${subtype === s ? "active" : ""}`} onClick={() => setSubtype(s)}>{s}</button>
            ))}
          </div>
        </div>

        <div className="panel-section">
          <div className="label">4. Material</div>
          <div className="chip-row">
            {materials.map((m) => (
              <button key={m} className={`chip ${material === m ? "active" : ""}`} onClick={() => setMaterial(m)}>{m}</button>
            ))}
          </div>
        </div>

        <div className="panel-section">
          <div className="label">5. Colour palette (choose 1–3)</div>
          <div className="color-swatches">
            {PALETTE.map((hex) => {
              const idx = colors.indexOf(hex);
              return (
                <div
                  key={hex}
                  className={`swatch ${idx > -1 ? "selected" : ""}`}
                  style={{ background: hex }}
                  onClick={() => toggleColor(hex)}
                  title={hex}
                >
                  {idx > -1 && <span className="swatch-order">{idx + 1}</span>}
                </div>
              );
            })}
          </div>
          <div style={{ display: "flex", gap: 8, marginTop: 10 }}>
            <input
              className="mono"
              value={customColor}
              onChange={(e) => setCustomColor(e.target.value)}
              placeholder="#RRGGBB"
              style={{ padding: "8px 10px", borderRadius: 8, border: "1.5px solid rgba(20,20,15,0.15)", width: 110 }}
            />
            <button className="chip" type="button" onClick={addCustomColor}>+ Add custom</button>
          </div>
          <p className="color-hint">{colors.length}/3 selected — numbers show the order colors will be applied in your design.</p>
        </div>

        <button className="btn-primary generate-btn" disabled={!canGenerate || loading} onClick={handleGenerate}>
          {loading ? <><span className="spinner" />Generating…</> : "Design"}
        </button>
      </div>

      {/* ---------- Live preview panel ---------- */}
      <div className="panel preview-panel">
        {!results ? (
          <>
            <div style={{ fontSize: "2.4rem", marginBottom: 10 }}>🎨</div>
            <p className="preview-placeholder">
              Pick your colors, type, and material on the left, then click <strong>Design</strong>. Two downloadable variants will pop up here.
            </p>
          </>
        ) : (
          <>
            <h2>Latest generation</h2>
            <p style={{ opacity: 0.7, fontSize: "0.85rem", marginBottom: 16 }}>{group} → {subtype} · {material}</p>
            <div style={{ display: "flex", gap: 16 }}>
              {results.map((r, i) => (
                <div key={i} style={{ width: 160 }} dangerouslySetInnerHTML={{ __html: r.svg }} />
              ))}
            </div>
            <button className="chip" style={{ marginTop: 18 }} onClick={() => setShowModal(true)}>Reopen download window</button>
          </>
        )}
      </div>

      {/* ---------- Modal with the 2 downloadable designs ---------- */}
      {showModal && results && (
        <div className="modal-backdrop" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setShowModal(false)}>✕</button>
            <h2>Your designs are ready</h2>
            <p style={{ opacity: 0.7, fontSize: "0.88rem" }}>{group} → {subtype} · {material} · {colors.length} color{colors.length > 1 ? "s" : ""}</p>
            {saveError && <div className="error-msg" style={{ marginTop: 12 }}>{saveError}</div>}
            <div className="design-results">
              {results.map((r, i) => (
                <div className="design-result-card" key={i}>
                  <div dangerouslySetInnerHTML={{ __html: r.svg }} />
                  <p>{r.label}</p>
                  <button
                    className="download-btn"
                    onClick={() => downloadSvgAsPng(r.svg, `${subtype.replace(/\s+/g, "-").toLowerCase()}-design-${i === 0 ? "A" : "B"}`)}
                  >
                    ⬇ Download PNG
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
