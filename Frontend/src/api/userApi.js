const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const API_URL = `${BASE_URL}/api/users`;

const handleResponse = async (response, fallbackMessage) => {
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data.message || fallbackMessage);
    error.status = response.status;
    throw error;
  }
  return data;
};

// GET ALL USERS (Admin only)
export const getUsers = async () => {
  const response = await fetch(API_URL, {
    credentials: "include",
  });
  return handleResponse(response, "Failed to fetch users");
};

// CREATE USER (Admin only)
export const createUser = async (formData) => {
  const response = await fetch(API_URL, {
    method: "POST",
    body: formData,
    credentials: "include",
  });
  return handleResponse(response, "Failed to create user");
};

// DELETE USER (Admin only)
export const deleteUser = async (id) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "DELETE",
    credentials: "include",
  });
  return handleResponse(response, "Failed to delete user");
};

// UPDATE USER
export const updateUser = async (id, formData) => {
  const response = await fetch(`${API_URL}/${id}`, {
    method: "PUT",
    body: formData,
    credentials: "include",
  });
  return handleResponse(response, "Failed to update user");
};
