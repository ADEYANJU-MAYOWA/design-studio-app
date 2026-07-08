import React, { createContext, useContext, useEffect, useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from "firebase/auth";
import { doc, setDoc, getDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [currentUser, setCurrentUser] = useState(null);
  const [profile, setProfile] = useState(null); // { fullName, role, createdAt }
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (user) => {
      setCurrentUser(user);
      if (user) {
        const snap = await getDoc(doc(db, "users", user.uid));
        setProfile(snap.exists() ? snap.data() : null);
      } else {
        setProfile(null);
      }
      setLoading(false);
    });
    return unsub;
  }, []);

  async function signup({ fullName, email, password, role }) {
    const cred = await createUserWithEmailAndPassword(auth, email, password);
    await setDoc(doc(db, "users", cred.user.uid), {
      fullName,
      email,
      role, // "shoe_maker" | "fashion_designer"
      createdAt: serverTimestamp(),
    });
    setProfile({ fullName, email, role });
    return cred.user;
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password);
  }

  // Logs the user out AND force-refreshes the whole app so no stale
  // state (colors picked, designs generated, cached profile) survives
  // into the next session.
  async function logout() {
    await signOut(auth);
    window.location.assign("/signin");
    // assign() (not replace) intentionally creates a fresh navigation
    // entry and forces the browser to reload every module/state from
    // scratch, satisfying the "auto refresh after every logout" requirement.
    setTimeout(() => window.location.reload(), 50);
  }

  const value = { currentUser, profile, loading, signup, login, logout };

  return <AuthContext.Provider value={value}>{!loading && children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
