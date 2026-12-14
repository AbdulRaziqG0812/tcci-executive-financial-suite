import {
  apiGet,
  apiPost,
  setAccessToken,
  clearAccessToken,
} from "./client";

export async function loginUser(email, password) {
  const response = await apiPost(
    "/auth/login",
    {
      email,
      password,
    }
  );

  const token = response?.data?.access_token;

  if (!token) {
    throw new Error(
      "Login succeeded but no access token was returned."
    );
  }

  setAccessToken(token);

  return response;
}

export async function getCurrentUser() {
  return apiGet("/auth/me");
}

export function logoutUser() {
  clearAccessToken();
}