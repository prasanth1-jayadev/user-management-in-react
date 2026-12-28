import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./AuthContext";
import { AuthForm, Profile, Admin } from "./pages";
import "./WelcomePage.css";

function AppRoutes() {
  const { user, loading } = useAuth();
  if (loading) return <p>Loading...</p>;

  const homePath = user?.role === "admin" ? "/admin" : "/";

  return (
    <>
      <Routes>
        <Route path="/login" element={user ? <Navigate to={homePath} /> : <AuthForm key="login" mode="login" />} />
        <Route path="/register" element={user ? <Navigate to={homePath} /> : <AuthForm key="register" mode="register" />} />
        <Route path="/admin/login" element={user ? <Navigate to={homePath} /> : <AuthForm key="admin-login" mode="admin" />} />
        <Route path="/" element={user ? (user.role === "admin" ? <Navigate to="/admin" /> : <Profile />) : <Navigate to="/login" />} />
        <Route path="/admin" element={user?.role === "admin" ? <Admin /> : <Navigate to={user ? "/" : "/admin/login"} />} />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}