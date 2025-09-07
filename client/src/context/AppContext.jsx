import { createContext, useContext, useEffect, useState } from "react";
import toast from "react-hot-toast";
import api from "../apiInterceptor";

const AppContext = createContext(null);

export const AppProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isAuth, setIsAuth] = useState(false);

  async function fetchUser() {
    setLoading(true);
    console.log("Fetching user data...");
    try {
      const { data } = await api.get(`/api/v1/me`);
      console.log("User data received:", data);
      setUser(data.user);
      setIsAuth(true);
    } catch (error) {
      console.error("Failed to fetch user:", error.response || error);
      setUser(null);
      setIsAuth(false);
    } finally {
      setLoading(false);
    }
  }

  async function logoutUser(navigate) {
    try {
      const { data } = await api.post("/api/v1/logout");
      toast.success(data.message);
      setIsAuth(false);
      setUser(null);
      navigate("/login");
    } catch (error) {
      toast.error("Something went wrong", error);
    }
  }

  useEffect(() => {
    fetchUser();
  }, []);

  return (
    <AppContext.Provider
      value={{ setIsAuth, isAuth, user, setUser, loading, logoutUser }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const AppData = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error("useAppData must be used within AppProvider");
  }
  return context;
};
