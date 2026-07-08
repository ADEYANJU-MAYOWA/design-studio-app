import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Header() {
  const { currentUser, profile, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  async function handleLogout() {
    setMenuOpen(false);
    await logout(); // signs out + hard-refreshes the app (see AuthContext)
  }

  function go(path) {
    setMenuOpen(false);
    navigate(path);
  }

  return (
    <header className="site-header">
      <div className="brand" onClick={() => go(currentUser ? "/catalogue" : "/")} style={{ cursor: "pointer" }}>
        <span className="brand-mark">DS</span>
        Design Studio
      </div>

      <button
        className="nav-toggle"
        aria-label={menuOpen ? "Close menu" : "Open menu"}
        aria-expanded={menuOpen}
        onClick={() => setMenuOpen((v) => !v)}
      >
        {menuOpen ? "✕" : "☰"}
      </button>

      <nav className={`nav-links ${menuOpen ? "open" : ""}`}>
        {currentUser ? (
          <>
            <Link to="/catalogue" onClick={() => setMenuOpen(false)}>Catalogue</Link>
            <Link to="/studio" onClick={() => setMenuOpen(false)}>Create Design</Link>
            <Link to="/my-designs" onClick={() => setMenuOpen(false)}>My Designs</Link>
            <span className="mono nav-user-tag">
              {profile?.fullName} · {profile?.role === "shoe_maker" ? "Shoe Maker" : "Fashion Designer"}
            </span>
            <button className="btn-logout" onClick={handleLogout}>Log out</button>
          </>
        ) : (
          <>
            <Link to="/signin" onClick={() => setMenuOpen(false)}>Sign in</Link>
            <Link to="/signup" onClick={() => setMenuOpen(false)}>Sign up</Link>
          </>
        )}
      </nav>
    </header>
  );
}
