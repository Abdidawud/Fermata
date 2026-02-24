import { api } from "../api";

export async function login(email: string, password: string) {
  const response = await api.post("/auth/login", { email, password });
  return response.data;
}

export async function register(userData: any) {
  const response = await api.post("/auth/register/passenger", userData);
  return response.data;
}

export async function registerDriver(userData: any) {
  const response = await api.post("/auth/register/driver", userData);
  return response.data;
}

export async function logout() {
  const response = await api.post("/auth/logout");
  return response.data;
}

export async function refreshToken() {
  const response = await api.post("/auth/refresh-token");
  return response.data;
}

export async function getCurrentUser() {
  if (typeof window !== "undefined") {
    const storedUser = localStorage.getItem("fermata_user");
    if (storedUser) {
      return {
        status: "success",
        data: {
          user: JSON.parse(storedUser),
        },
      };
    }
  }

  return {
    status: "error",
    message: "Not authenticated",
  };
}
