import axios, { type AxiosInstance } from "axios";
import { TOKEN_NAME } from "../constant/constant";
import { BACKEND_URL } from "../constant/endpoint";
import { forceLogout } from "../utils/logout";

const apiClient: AxiosInstance = axios.create({
  baseURL: BACKEND_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem(TOKEN_NAME);

      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

const AUTH_ERROR_PATTERN =
  /jwt expired|jwt malformed|invalid signature|invalid token|token expired|unauthorized/i;

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only log out requests that were sent with a token, so a wrong
    // password on the login page doesn't trigger a logout redirect.
    const sentWithToken = Boolean(error?.config?.headers?.Authorization);

    if (typeof window !== "undefined" && sentWithToken) {
      const status = error?.response?.status;
      const message = String(error?.response?.data?.message ?? "");
      const jwtError = String(error?.response?.data?.error ?? "");

      const isAuthError =
        status === 401 ||
        AUTH_ERROR_PATTERN.test(message) ||
        AUTH_ERROR_PATTERN.test(jwtError);

      if (isAuthError) {
        forceLogout();
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;