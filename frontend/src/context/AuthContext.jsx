import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import {
  getCurrentUser,
  loginUser,
  logoutUser,
} from "../api/authApi";

import {
  clearAccessToken,
  getAccessToken,
} from "../api/client";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] =
    useState(true);
  const [authError, setAuthError] =
    useState(null);

  const isAuthenticated =
    Boolean(user) &&
    Boolean(getAccessToken());

  useEffect(() => {
    let mounted = true;

    async function restoreSession() {
      const token = getAccessToken();

      if (!token) {
        if (mounted) {
          setLoading(false);
        }
        return;
      }

      try {
        const response =
          await getCurrentUser();

        if (!mounted) {
          return;
        }

        setUser(response?.data || null);
        setAuthError(null);
      } catch (error) {
        if (!mounted) {
          return;
        }

        clearAccessToken();
        setUser(null);

        setAuthError(
          error?.message ||
            "Your session has expired."
        );
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    restoreSession();

    return () => {
      mounted = false;
    };
  }, []);

  async function login(email, password) {
    setAuthError(null);

    try {
      const response =
        await loginUser(
          email,
          password
        );

      const loggedInUser =
        response?.data?.user;

      if (!loggedInUser) {
        throw new Error(
          "Login response did not contain user information."
        );
      }

      setUser(loggedInUser);

      return {
        success: true,
        user: loggedInUser,
      };
    } catch (error) {
      setUser(null);

      setAuthError(
        error?.message ||
          "Unable to sign in."
      );

      return {
        success: false,
        message:
          error?.message ||
          "Unable to sign in.",
      };
    }
  }

  function logout() {
    logoutUser();
    setUser(null);
    setAuthError(null);
  }

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated,
      authError,
      login,
      logout,
    }),
    [
      user,
      loading,
      isAuthenticated,
      authError,
    ]
  );

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context =
    useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
}