
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";

import Navbar from "./components/Navbar";
import Footer from "./components/Footer";
import ProtectedRoute from "./components/ProtectedRoute";
import AdminRoute from "./components/AdminRoute";

// Public Pages
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";

// User Pages
import Dashboard from "./pages/Dashboard";
import Calculator from "./pages/Calculator";
import ActivityTracker from "./pages/ActivityTracker";
import Challenges from "./pages/Challenges";
import Leaderboard from "./pages/Leaderboard";
import Tips from "./pages/Tips";
import Recommendations from "./pages/Recommendations";
import Profile from "./pages/Profile";
import Badges from "./pages/Badges";

// Admin Pages
import AdminPanel from "./pages/AdminPanel";
import AdminAnalytics from "./pages/AdminAnalytics";
import AdminUsers from "./pages/AdminUsers";

// CSS
import "./App.css";

// 404 Page
const NotFound = () => {
  return (
    <div
      style={{
        minHeight: "70vh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        alignItems: "center",
        textAlign: "center",
        padding: "30px",
        color: "#c9d1d9"
      }}
    >
      <h1 style={{ fontSize: "4rem", marginBottom: "10px" }}>
        404
      </h1>

      <h2>Page Not Found</h2>

      <p>The page you are looking for does not exist.</p>

      <a
        href="/"
        style={{
          marginTop: "20px",
          padding: "12px 24px",
          backgroundColor: "#238636",
          color: "#ffffff",
          textDecoration: "none",
          borderRadius: "6px"
        }}
      >
        Back to Home
      </a>
    </div>
  );
};

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Navbar />

        <Routes>
          {/* ================= PUBLIC ROUTES ================= */}

          <Route path="/" element={<Home />} />

          <Route path="/login" element={<Login />} />

          <Route path="/register" element={<Register />} />


          {/* ================= USER PROTECTED ROUTES ================= */}

          <Route element={<ProtectedRoute />}>
            <Route path="/dashboard" element={<Dashboard />} />

            <Route path="/calculator" element={<Calculator />} />

            <Route path="/activities" element={<ActivityTracker />} />

            <Route path="/challenges" element={<Challenges />} />

            <Route path="/leaderboard" element={<Leaderboard />} />

            <Route path="/tips" element={<Tips />} />

            <Route
              path="/recommendations"
              element={<Recommendations />}
            />

            <Route path="/profile" element={<Profile />} />

            <Route path="/badges" element={<Badges />} />
          </Route>


          {/* ================= ADMIN PROTECTED ROUTES ================= */}

          <Route element={<AdminRoute />}>
            <Route path="/admin" element={<AdminPanel />} />

            <Route
              path="/admin/analytics"
              element={<AdminAnalytics />}
            />

            <Route
              path="/admin/users"
              element={<AdminUsers />}
            />
          </Route>


          {/* ================= FALLBACK ROUTE ================= */}

          <Route path="*" element={<NotFound />} />

        </Routes>

        <Footer />
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;
