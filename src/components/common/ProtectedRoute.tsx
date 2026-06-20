import { Navigate, Outlet } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { dashboardPathForRole } from "../../utils/roles";

interface ProtectedRouteProps {
  rolesPermitidos?: string[];
}

export default function ProtectedRoute({ rolesPermitidos }: ProtectedRouteProps) {
  const { user, isAuthenticated, loading } = useAuth();

  // 1. Mientras el contexto descifra el JWT del localStorage, pantalla de carga
  if (loading) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-white dark:bg-gray-900">
        <div className="w-10 h-10 border-4 border-brand-500 rounded-full animate-spin border-t-transparent"></div>
      </div>
    );
  }

  // 2. Sin sesión -> al login
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // 3. Rol sin permiso -> lo devolvemos a su propio panel
  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    return <Navigate to={dashboardPathForRole(user.rol)} replace />;
  }

  // 4. Autorizado -> renderiza la ruta hija
  return <Outlet />;
}
