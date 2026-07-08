import React from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import SignUp from "./pages/SignUp";
import SignIn from "./pages/SignIn";
import Catalogue from "./pages/Catalogue";
import DesignStudio from "./pages/DesignStudio";
import MyDesigns from "./pages/MyDesigns";

function Home() {
  const { currentUser } = useAuth();
  return <Navigate to={currentUser ? "/catalogue" : "/signin"} replace />;
}

function Shell() {
  return (
    <div className="app-shell">
      <Header />
      <div style={{ flex: 1 }}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/signup" element={<SignUp />} />
          <Route path="/signin" element={<SignIn />} />
          <Route path="/catalogue" element={<ProtectedRoute><Catalogue /></ProtectedRoute>} />
          <Route path="/studio" element={<ProtectedRoute><DesignStudio /></ProtectedRoute>} />
          <Route path="/my-designs" element={<ProtectedRoute><MyDesigns /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Shell />
      </AuthProvider>
    </BrowserRouter>
  );
}
