
import { useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import API from "../services/api";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [message, setMessage] = useState(
    location.state?.message || ""
  );

  const [messageType, setMessageType] = useState(
    location.state?.message ? "success" : ""
  );

  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (loading) return;

    setMessage("");

    const email = form.email.trim().toLowerCase();
    const password = form.password;

    if (!email || !password) {
      setMessageType("error");
      setMessage("Please enter your email and password.");
      return;
    }

    setLoading(true);

    try {
      // Send login request to backend
      const response = await API.post("/auth/login", {
        email,
        password,
      });

      const data = response.data;

      // Extract authentication token
      const token = data?.token || data?.accessToken;

      // Extract user information
      const user = data?.user || data?.data?.user;

      // Do not proceed without a valid response
      if (!token) {
        throw new Error(
          "Login response did not contain an authentication token."
        );
      }

      if (!user || !user.email) {
        throw new Error(
          "Login response did not contain valid user information."
        );
      }

      // Save authentication information
      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      setMessageType("success");
      setMessage("Login successful! Redirecting...");

      // Navigate according to user role
      const role = String(user.role || "user").toLowerCase();

      if (role === "admin") {
        navigate("/admin", { replace: true });
      } else {
        navigate("/dashboard", { replace: true });
      }

    } catch (error) {
      console.error("Login Error:", error);

      // Do not retain a stale session after failed login
      localStorage.removeItem("token");
      localStorage.removeItem("user");

      const errorMessage =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Login failed. Please try again.";

      setMessageType("error");
      setMessage(errorMessage);

    } finally {
      setLoading(false);
    }
  };

  const styles = {
    wrapper: {
      backgroundColor: "#0d1117",
      backgroundImage:
        "radial-gradient(circle at top right, rgba(35,134,54,0.08), transparent 400px), radial-gradient(circle at bottom left, rgba(88,166,255,0.05), transparent 400px)",
      color: "#c9d1d9",
      minHeight: "100vh",
      display: "flex",
      justifyContent: "center",
      alignItems: "center",
      padding: "24px",
      fontFamily:
        "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
    },

    card: {
      backgroundColor: "#161b22",
      border: "1px solid #30363d",
      borderRadius: "12px",
      padding: "40px 36px",
      width: "100%",
      maxWidth: "420px",
      boxShadow: "0 16px 36px rgba(0,0,0,0.4)",
    },

    heading: {
      fontSize: "2rem",
      fontWeight: "700",
      color: "#f0f6fc",
      textAlign: "center",
      marginBottom: "8px",
    },

    subheading: {
      fontSize: "0.9rem",
      color: "#8b949e",
      textAlign: "center",
      marginBottom: "24px",
      lineHeight: "1.5",
    },

    userInfo: {
      backgroundColor: "rgba(35,134,54,0.12)",
      border: "1px solid rgba(46,160,67,0.3)",
      borderRadius: "7px",
      padding: "12px",
      color: "#3fb950",
      textAlign: "center",
      fontSize: "0.9rem",
      marginBottom: "22px",
    },

    formGroup: {
      display: "flex",
      flexDirection: "column",
      gap: "18px",
    },

    inputWrapper: {
      display: "flex",
      flexDirection: "column",
      gap: "7px",
    },

    label: {
      fontSize: "0.85rem",
      fontWeight: "500",
      color: "#8b949e",
    },

    input: (fieldName) => ({
      backgroundColor: "#0d1117",
      border:
        focusedField === fieldName
          ? "1px solid #58a6ff"
          : "1px solid #30363d",
      borderRadius: "6px",
      color: "#f0f6fc",
      padding: "12px 16px",
      fontSize: "0.95rem",
      outline: "none",
      width: "100%",
      boxSizing: "border-box",
      boxShadow:
        focusedField === fieldName
          ? "0 0 0 3px rgba(88,166,255,0.15)"
          : "none",
    }),

    passwordContainer: {
      position: "relative",
      width: "100%",
    },

    passwordButton: {
      position: "absolute",
      right: "12px",
      top: "50%",
      transform: "translateY(-50%)",
      background: "transparent",
      border: "none",
      color: "#58a6ff",
      cursor: "pointer",
      fontSize: "0.8rem",
    },

    button: {
      backgroundColor: "#238636",
      color: "#ffffff",
      border: "1px solid rgba(240,246,252,0.1)",
      borderRadius: "6px",
      padding: "14px",
      fontSize: "1rem",
      fontWeight: "600",
      cursor: loading ? "not-allowed" : "pointer",
      marginTop: "8px",
      opacity: loading ? 0.7 : 1,
    },

    messageBox: {
      backgroundColor:
        messageType === "success"
          ? "rgba(54,166,109,0.1)"
          : "rgba(248,81,73,0.1)",
      border:
        messageType === "success"
          ? "1px solid rgba(54,166,109,0.2)"
          : "1px solid rgba(248,81,73,0.2)",
      borderRadius: "6px",
      padding: "12px",
      color:
        messageType === "success" ? "#56d364" : "#ff7b72",
      fontSize: "0.9rem",
      textAlign: "center",
    },

    footerText: {
      fontSize: "0.9rem",
      color: "#8b949e",
      textAlign: "center",
      marginTop: "24px",
      marginBottom: "0",
    },

    link: {
      color: "#58a6ff",
      textDecoration: "none",
      fontWeight: "600",
    },
  };

  return (
    <div style={styles.wrapper}>
      <div style={styles.card}>
        <h2 style={styles.heading}>Welcome Back 🌱</h2>

        <p style={styles.subheading}>
          Login to Eco Footprint Hub and continue your
          journey towards a greener planet.
        </p>

        <div style={styles.userInfo}>
          🌍 Together for a Sustainable Future
        </div>

        <form onSubmit={handleSubmit} style={styles.formGroup}>
          {/* EMAIL */}
          <div style={styles.inputWrapper}>
            <label style={styles.label}>
              Email Address
            </label>

            <input
              type="email"
              name="email"
              placeholder="name@example.com"
              required
              autoComplete="email"
              style={styles.input("email")}
              value={form.email}
              disabled={loading}
              onFocus={() => setFocusedField("email")}
              onBlur={() => setFocusedField("")}
              onChange={handleChange}
            />
          </div>

          {/* PASSWORD */}
          <div style={styles.inputWrapper}>
            <label style={styles.label}>
              Password
            </label>

            <div style={styles.passwordContainer}>
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter your password"
                required
                autoComplete="current-password"
                style={{
                  ...styles.input("password"),
                  paddingRight: "65px",
                }}
                value={form.password}
                disabled={loading}
                onFocus={() => setFocusedField("password")}
                onBlur={() => setFocusedField("")}
                onChange={handleChange}
              />

              <button
                type="button"
                style={styles.passwordButton}
                onClick={() =>
                  setShowPassword((previous) => !previous)
                }
              >
                {showPassword ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* LOGIN BUTTON */}
          <button
            type="submit"
            style={styles.button}
            disabled={loading}
          >
            {loading ? "Logging In..." : "Login"}
          </button>

          {/* MESSAGE */}
          {message && (
            <div style={styles.messageBox} role="alert">
              {message}
            </div>
          )}

          {/* REGISTER LINK */}
          <p style={styles.footerText}>
            Don't have an account?{" "}
            <Link to="/register" style={styles.link}>
              Register Here
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
