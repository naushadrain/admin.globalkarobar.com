import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import { TOKEN_NAME } from "../constant/constant";
import type { IAuthContext } from "../interface/global.interface";
import toast from "react-hot-toast";
import { forceLogout, LOGOUT_REASON_KEY } from "../utils/logout";
import { decodeToken, isValidToken } from "../utils/validateToken";



const AuthContext = createContext<IAuthContext | undefined>(undefined);

const UseAuth = (): IAuthContext => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // UseEffect to fetch token asynchronously and avoid calling setState synchronously
  useEffect(() => {
    const fetchToken = async () => {
      const logoutReason = sessionStorage.getItem(LOGOUT_REASON_KEY);
      if (logoutReason) {
        sessionStorage.removeItem(LOGOUT_REASON_KEY);
        toast.error(logoutReason);
      }

      const storedToken = localStorage.getItem(TOKEN_NAME);
      if (storedToken && isValidToken(storedToken)) {
        setToken(storedToken);
      } else if (storedToken) {
        // Expired or malformed token: drop it so the user lands on login
        localStorage.removeItem(TOKEN_NAME);
        toast.error("Session expired. Please login again.");
      }
      setLoading(false);
    };

    fetchToken();
  }, []);

  // Log out automatically the moment the token expires
  useEffect(() => {
    const exp = token ? decodeToken(token)?.exp : undefined;
    if (!exp) return;

    const msUntilExpiry = exp * 1000 - Date.now();
    if (msUntilExpiry <= 0) {
      forceLogout();
      return;
    }
    // setTimeout overflows above ~24.8 days; skip scheduling for longer tokens
    if (msUntilExpiry > 2_147_483_647) return;

    const timer = setTimeout(() => forceLogout(), msUntilExpiry);
    return () => clearTimeout(timer);
  }, [token]);

  const login = (newToken: string) => {
    setToken(newToken);
    localStorage.setItem(TOKEN_NAME, newToken);
  };

  const logout = () => {
    setToken(null);
    localStorage.removeItem(TOKEN_NAME);
  };

  return (
    <AuthContext.Provider value={{ token, login, logout, setToken, loading }}>
      {children}
    </AuthContext.Provider>
  );
};


export { AuthProvider, UseAuth };
