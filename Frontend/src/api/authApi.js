const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const request = async (endpoint, options = {}) => {
  const response = await fetch(`${BASE_URL}${endpoint}`, {
    ...options,
    credentials: "include",
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(data.message || `Request failed (${response.status})`);
    error.status = response.status;
    throw error;
  }

  return data;
};

export const registerUser = (formData) =>
  request("/api/auth/register", {
    method: "POST",
    body: formData,
  });

export const loginUser = ({ email, password }) =>
  request("/api/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ email, password }),
  });

export const logoutUser = () =>
  request("/api/auth/logout", {
    method: "POST",
  });

export const getCurrentUser = () => request("/api/auth/me");

export const getDashboardData = () => request("/api/auth/dashboard");

export const getAdminData = () => request("/api/auth/admin");
