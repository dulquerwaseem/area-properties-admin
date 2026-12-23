import { useEffect, useState } from "react";
import { Routes, Route, Navigate, useParams } from "react-router-dom";
import { Menu } from "lucide-react";
import Sidebar from "./components/Sidebar";
import Logo from "./components/Logo";
import RequireAuth from "./components/RequireAuth";
import ListingsPage from "./pages/ListingsPage";
import WizardPage from "./pages/WizardPage";
import LoginPage from "./pages/Login";
import { SF } from "./lib/constants";
import { supabase } from "./lib/supabase";

// A fresh form for every listing, also when going straight from one to another.
function WizardRoute() {
  const { id } = useParams();
  return <WizardPage key={id || "new"} listingId={id} />;
}

// Its own page, so that the unsaved-changes warning covers logging out too.
function Logout() {
  useEffect(() => { supabase.auth.signOut(); }, []);
  return null;
}

function AdminShell() {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div style={{ fontFamily: SF }} className="min-h-screen bg-white text-neutral-900 md:flex">
      <Sidebar mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} />
      <div className="flex-1 min-w-0">
        <div className="md:hidden h-[calc(3.5rem+env(safe-area-inset-top))] pt-[env(safe-area-inset-top)] flex items-center px-4 border-b border-neutral-100 sticky top-0 bg-white z-30">
          <button onClick={() => setMobileOpen(true)} aria-label="Open menu" className="p-3 -ml-3 text-neutral-700"><Menu className="w-5 h-5" /></button>
          <div className="ml-2"><Logo small /></div>
        </div>
        <div className="p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))] sm:p-8 max-w-6xl">
          <Routes>
            <Route path="/" element={<Navigate to="/listings" replace />} />
            <Route path="/listings" element={<ListingsPage />} />
            <Route path="/wizard" element={<WizardRoute />} />
            <Route path="/wizard/:id" element={<WizardRoute />} />
            <Route path="/logout" element={<Logout />} />
          </Routes>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/*"
        element={
          <RequireAuth>
            <AdminShell />
          </RequireAuth>
        }
      />
    </Routes>
  );
}
