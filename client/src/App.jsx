import { Route, Routes } from "react-router-dom";
import Loading from "./components/Loading";
import { AppData } from "./context/AppContext";
import Dashboard from "./pages/Dashboard";
import ForgotPassword from "./pages/ForgotPassword";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ResetPassword from "./pages/ResetPassword";
import Verify from "./pages/Verify";
import VerifyOtp from "./pages/VerifyOtp";

export default function App() {
  const { isAuth, loading } = AppData();
  return (
    <>
      {loading ? (
        <Loading />
      ) : (
        <Routes>
          <Route path="/" element={isAuth ? <Home /> : <Login />} />
          <Route path="/login" element={isAuth ? <Home /> : <Login />} />
          <Route path="/register" element={isAuth ? <Home /> : <Register />} />
          <Route path="/verifyotp" element={isAuth ? <Home /> : <VerifyOtp />} />
          <Route path="/verify/:token" element={isAuth ? <Home /> : <Verify />} />
          <Route path="/dashboard" element={isAuth ? <Dashboard /> : <Login />} />
          <Route
            path="/forgot-password"
            element={isAuth ? <Home /> : <ForgotPassword />}
          />
          <Route
            path="/reset-password/:token"
            element={isAuth ? <Home /> : <ResetPassword />}
          />
        </Routes>
      )}
    </>
  );
}
