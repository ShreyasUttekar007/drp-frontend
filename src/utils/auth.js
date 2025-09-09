import localforage from "localforage";
import { jwtDecode } from "jwt-decode";

// ✅ Get user from localforage
export const getUser = async () => {
  try {
    const name = await localforage.getItem("name");
    const email = await localforage.getItem("email");
    const id = await localforage.getItem("userId");
    const code = await localforage.getItem("code");
    const number = await localforage.getItem("number");
    const role = await localforage.getItem("role");

    if (name && id) {
      return { name, email, id, code, role, number };
    }

    return null;
  } catch (error) {
    console.error("Failed to fetch user data", error);
    return null;
  }
};

// ✅ Check login status via token
export const isLoggedIn = async () => {
  try {
    const token = await localforage.getItem("token");
    if (!token) return false;

    const decoded = jwtDecode(token);
    const isExpired = decoded.exp * 1000 < Date.now();

    if (isExpired) {
      await localforage.removeItem("token");
      return false;
    }

    return true;
  } catch (error) {
    console.error("Failed to validate token", error);
    await localforage.removeItem("token");
    return false;
  }
};

// ✅ Check if user has a specific role
export const hasRole = async (role) => {
  try {
    const storedRole = await localforage.getItem("role");
    // Compare lowercase to avoid case mismatch
    return storedRole && storedRole.toLowerCase() === role.toLowerCase();
  } catch (error) {
    console.error("Failed to fetch role", error);
    return false;
  }
};
