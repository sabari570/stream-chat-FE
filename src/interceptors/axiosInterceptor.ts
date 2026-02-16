import axios, { AxiosError, type AxiosRequestHeaders } from "axios";
import { notify } from "../utils/toastUtils";

const API_BASE_URL = import.meta.env.VITE_API_URL || "";

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

const EXCLUDED_ENDPOINTS = ["/auth/login", "/auth/register"];

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");

    const isExcluded = EXCLUDED_ENDPOINTS.some((url) =>
      config.url?.includes(url)
    );

    if (!isExcluded && token) {
      if (!config.headers) {
        config.headers = {} as AxiosRequestHeaders;
      }

      if (typeof config.headers.set === "function") {
        config.headers.set("Authorization", `Bearer ${token}`);
      } else {
        (config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
      }
    }

    if (config.data instanceof FormData) {
      delete config.headers?.["Content-Type"];
    } else {
      config.headers = config.headers || {};
      config.headers["Content-Type"] = "application/json";
    }

    return config;
  },
  (error: AxiosError) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    let message = "Something went wrong.";

    if (error.response) {
      console.log("Error response: ", error);
      const status = error.response.status;
      const data = error.response.data as any;

      message =
        data?.message ||
        data?.detail ||
        data?.error ||
        `Request failed with status ${status}`;

      if (status === 401) {
        console.warn("⚠️ Unauthorized: clearing user session");

        // 🧹 Clear local storage & redirect to login
        localStorage.removeItem("user");

        // ✅ Optional: show toast (import notify from utils)
        notify.error("Session expired. Please log in again.");

        // ✅ Redirect to login (safe even outside React)
        window.location.href = "/auth/login";
      }
    } else if (error.request) {
      message = "No response from server. Please try again.";
    } else {
      message = error.message;
    }

    // ❌ Reject with a readable error message
    return Promise.reject(message);
  }
);


export default api;