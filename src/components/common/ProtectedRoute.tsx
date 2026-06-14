import { Navigate, Outlet } from "react-router"; // Usando react-router de la plantilla
import { useAuth } from "../../hooks/useAuth";

interface ProtectedRouteProps {
  rolesPermitidos?: string[];
}

export default function ProtectedRoute({ rolesPermitidos }: ProtectedRouteProps) {
  const { user, isAuthenticated, loading } = useAuth();

  // 1. Mientras el contexto está descifrando el JWT en el localStorage, mostramos pantalla de carga
  if (loading) {
    return (
      <div className="flex items-center justify-center w-screen h-screen bg-white dark:bg-gray-900">
        <div className="w-10 h-10 border-4 border-brand-500 rounded-full animate-spin border-t-transparent"></div>
      </div>
    );
  }

  // 2. Si el usuario no está autenticado, lo redirigimos directo al login
  if (!isAuthenticated || !user) {
    return <Navigate to="/signin" replace />;
  }

  // 3. Si la ruta requiere roles específicos y el rol del usuario no está en la lista, bloqueamos
  if (rolesPermitidos && !rolesPermitidos.includes(user.rol)) {
    // Redirigimos a una página de no autorizado o al home de forma segura
    return <Navigate to="/blank" replace />; 
  }

  // 4. Si pasa todos los filtros, permitimos que se renderice la ruta hija
  return <Outlet />;
}