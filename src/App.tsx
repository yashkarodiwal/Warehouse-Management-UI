
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate,
  Link,
} from "react-router-dom";

import { AuthProvider, useAuth } from "./context/AuthContext";

import Login from "./pages/Login";
import Warehouse from "./pages/Warehouse";
import Dashboard from "./pages/Dashboard";
import Users from "./pages/Users";

function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, logout } = useAuth();

  return (
    <>
      <header className="app-header">
        <h2>Warehouse Management System</h2>

        <div className="header-actions">
          {user?.role !== "TECHNICIAN" && (
            <Link to="/dashboard">Dashboard</Link>
          )}

          {user?.role !== "AUDITOR" && (
            <Link to="/warehouse">Warehouse</Link>
          )}

          {user?.role === "ADMIN" && (
            <Link to="/users">Users</Link>
          )}

          <span>
            {user?.username} ({user?.role})
          </span>

          <button onClick={logout}>Logout</button>
        </div>
      </header>

      {children}
    </>
  );
}

function AppRoutes() {
  const { user } = useAuth();

  const defaultPath =
    user?.role === "AUDITOR" ? "/dashboard" : "/warehouse";

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? <Navigate to={defaultPath} replace /> : <Login />
        }
      />

      <Route
        path="/warehouse"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : user.role === "AUDITOR" ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <AppLayout>
              <Warehouse />
            </AppLayout>
          )
        }
      />

      <Route
        path="/dashboard"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : user.role === "TECHNICIAN" ? (
            <Navigate to="/warehouse" replace />
          ) : (
            <AppLayout>
              <Dashboard />
            </AppLayout>
          )
        }
      />

      <Route
        path="/users"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : user.role !== "ADMIN" ? (
            <Navigate to={defaultPath} replace />
          ) : (
            <AppLayout>
              <Users />
            </AppLayout>
          )
        }
      />

      <Route
        path="*"
        element={
          <Navigate
            to={user ? defaultPath : "/login"}
            replace
          />
        }
      />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  );
}