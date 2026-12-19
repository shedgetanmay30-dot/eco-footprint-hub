
import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback
} from "react";

export const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {

  // Load saved user information
  const [user, setUser] = useState(() => {
    try {
      const savedUser = localStorage.getItem("user");
      const savedToken = localStorage.getItem("token");

      if (!savedUser || !savedToken) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
      }

      const parsedUser = JSON.parse(savedUser);

      if (!parsedUser || !parsedUser._id || !parsedUser.role) {
        localStorage.removeItem("user");
        localStorage.removeItem("token");
        return null;
      }

      return parsedUser;

    } catch (error) {
      console.error("Error loading saved user:", error);

      localStorage.removeItem("user");
      localStorage.removeItem("token");

      return null;
    }
  });

  // LOGIN
  const login = useCallback((data) => {
    if (!data || !data.token || !data.user) {
      throw new Error("Invalid login response from server.");
    }

    if (!["user", "admin"].includes(data.user.role)) {
      throw new Error("Invalid user role received from server.");
    }

    try {
      localStorage.setItem("token", data.token);
      localStorage.setItem("user", JSON.stringify(data.user));

      setUser(data.user);

      return true;

    } catch (error) {
      console.error("Login storage error:", error);

      localStorage.removeItem("token");
      localStorage.removeItem("user");

      setUser(null);

      throw new Error("Unable to save login information.");
    }
  }, []);

  // LOGOUT
  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    setUser(null);
  }, []);

  // Listen for authentication changes in other browser tabs
  useEffect(() => {
    const handleStorageChange = (event) => {
      if (event.key === "token" || event.key === "user") {
        try {
          const savedToken = localStorage.getItem("token");
          const savedUser = localStorage.getItem("user");

          if (!savedToken || !savedUser) {
            setUser(null);
            return;
          }

          const parsedUser = JSON.parse(savedUser);

          if (!parsedUser?._id || !parsedUser?.role) {
            setUser(null);
            return;
          }

          setUser(parsedUser);

        } catch (error) {
          console.error("Storage synchronization error:", error);
          setUser(null);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  const value = {
    user,
    login,
    logout,
    isLoggedIn: !!user && !!localStorage.getItem("token"),
    isAdmin: user?.role === "admin"
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// CUSTOM AUTH HOOK
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside an AuthProvider.");
  }

  return context;
};

export default AuthContext;
