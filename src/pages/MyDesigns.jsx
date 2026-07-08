import React, { useEffect, useState } from "react";
import { collection, query, where, orderBy, getDocs } from "firebase/firestore";
import { db } from "../firebase";
import { useAuth } from "../context/AuthContext";
import { generateDesigns, downloadSvgAsPng } from "../utils/designGenerator";

// Firestore stores only the *selections* (category, subtype, material, colors),
// not the image itself — the SVG engine is deterministic, so we simply
// regenerate the exact same two variants from the saved selections whenever
// the person revisits this page. This keeps Firestore storage (and cost) tiny.

export default function MyDesigns() {
  const { currentUser } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [openRecord, setOpenRecord] = useState(null); // record currently shown in modal
  const [modalResults, setModalResults] = useState(null);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const q = query(
          collection(db, "designs"),
          where("userId", "==", currentUser.uid),
          orderBy("createdAt", "desc")
        );
        const snap = await getDocs(q);
        if (!cancelled) {
          setRecords(snap.docs.map((d) => ({ id: d.id, ...d.data() })));
        }
      } catch (err) {
        // Most common cause: the composite index Firestore asks for on first run.
        // Firestore's error message includes a direct link to auto-create it.
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    if (currentUser) load();
    return () => { cancelled = true; };
  }, [currentUser]);

  function openDesign(record) {
    const filled = [...record.colors];
    while (filled.length < 3) filled.push(record.colors[filled.length % record.colors.length]);
    const results = generateDesigns({
      category: record.category,
      subtype: record.subtype,
      colors: filled,
      material: record.material,
    });
    setOpenRecord(record);
    setModalResults(results);
  }

  function formatDate(ts) {
    if (!ts?.toDate) return "";
    return ts.toDate().toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });
  }

  return (
    <div>
      <div className="catalogue-hero">
        <h1>My designs</h1>
        <p>Every design you've generated, saved automatically. Reopen any of them to re-download the PNGs.</p>
      </div>

      <div className="catalogue-grid" style={{ maxWidth: 1000 }}>
        {loading && <p style={{ opacity: 0.7, gridColumn: "1/-1", textAlign: "center" }}>Loading your designs…</p>}

        {!loading && error && (
          <div className="error-msg" style={{ gridColumn: "1/-1" }}>
            Couldn't load your history yet: {error}
            {error.includes("index") && (
              <> — Firestore needs a one-time index for this query; open the link in this error message once to create it automatically.</>
            )}
          </div>
        )}

        {!loading && !error && records.length === 0 && (
          <p style={{ opacity: 0.7, gridColumn: "1/-1", textAlign: "center" }}>
            No designs yet — head to <strong>Create Design</strong> to make your first one.
          </p>
        )}

        {!loading && records.map((r) => (
          <div className="figure-card" key={r.id} style={{ animation: "none", opacity: 1, cursor: "pointer" }} onClick={() => openDesign(r)}>
            <div className="figure-svg-wrap" style={{ gap: 4 }}>
              {r.colors.map((c, i) => (
                <div key={i} style={{ width: 32, height: 32, borderRadius: 8, background: c, border: "2px solid rgba(20,20,15,0.15)" }} />
              ))}
            </div>
            <h3>{r.subtype}</h3>
            <p>{r.group} · {r.material}</p>
            <p style={{ marginTop: 6 }}>{formatDate(r.createdAt)}</p>
          </div>
        ))}
      </div>

      {openRecord && modalResults && (
        <div className="modal-backdrop" onClick={() => setOpenRecord(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setOpenRecord(null)}>✕</button>
            <h2>{openRecord.subtype}</h2>
            <p style={{ opacity: 0.7, fontSize: "0.88rem" }}>{openRecord.group} · {openRecord.material} · {formatDate(openRecord.createdAt)}</p>
            <div className="design-results">
              {modalResults.map((r, i) => (
                <div className="design-result-card" key={i}>
                  <div dangerouslySetInnerHTML={{ __html: r.svg }} />
                  <p>{r.label}</p>
                  <button
                    className="download-btn"
                    onClick={() => downloadSvgAsPng(r.svg, `${openRecord.subtype.replace(/\s+/g, "-").toLowerCase()}-design-${i === 0 ? "A" : "B"}`)}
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
