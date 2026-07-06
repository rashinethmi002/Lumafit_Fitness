import { useState } from "react";
import { useTheme } from './context/ThemeContext.jsx';
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import SplashScreen  from "./pages/SplashScreen";
import HomePage      from "./pages/HomePage";
import Login         from "./pages/Login";
import Register      from "./pages/Register";
import Dashboard     from "./pages/Dashboard";
import PrivateRoute  from "./components/PrivateRoute";
import SettingsPage  from "./pages/Settings";
import AboutPage     from "./pages/About";
import Strength      from "./pages/Strength";
import Cardio        from "./pages/Cardio";
import Hiit          from "./pages/Hiit"; 
import Yoga          from "./pages/Yoga";
import Explore       from "./pages/Explore";
import Wishlist      from "./pages/Wishlist"; 
import Progress      from "./pages/Progress";
import HealthHub      from "./pages/HealthHub";
import Profile        from "./pages/Profile";

export default function App() {
  const [splashDone, setSplashDone] = useState(false);
  const { dark: darkMode, setDarkMode } = useTheme();

  return (
    <>
      {/* Splash renders on top; fades away after ~3.4 s */}
      {!splashDone && <SplashScreen onComplete={() => setSplashDone(true)} />}

      <BrowserRouter>
        <Routes>
          {/* ── Landing page ── */}
          <Route path="/" element={<HomePage />} />

          {/* ── Auth pages ── */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* ── Open to everyone ── */}
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/about"     element={<AboutPage />} />
          <Route path="/strength"  element={<PrivateRoute><Strength /></PrivateRoute>} />
          <Route path="/cardio"    element={<PrivateRoute><Cardio /></PrivateRoute>} />
          <Route path="/hiit"      element={<PrivateRoute><Hiit /></PrivateRoute>} />
          <Route path="/yoga"      element={<PrivateRoute><Yoga /></PrivateRoute>} />
          <Route path="/explore"   element={<PrivateRoute><Explore /></PrivateRoute>} />
          <Route path="/wishlist"  element={<PrivateRoute><Wishlist /></PrivateRoute>} />
          <Route path="/progress"  element={<PrivateRoute><Progress /></PrivateRoute>} />
          <Route path="/healthhub"  element={<PrivateRoute><HealthHub /></PrivateRoute>} />
          <Route path="/profile" element={<PrivateRoute><Profile /></PrivateRoute>} />
          
          {/* ── Needs login ── */}


          <Route
            path="/settings"
            element={
              <PrivateRoute>
                <SettingsPage
                  darkMode={darkMode}
                  onDarkModeToggle={setDarkMode}
                />
              </PrivateRoute>
            }
          />

          {/* ── Catch all ── */}
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}