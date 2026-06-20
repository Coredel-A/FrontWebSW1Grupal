import { Navigate } from "react-router";
import { useAuth } from "../../hooks/useAuth";
import { dashboardPathForRole } from "../../utils/roles";

// Componente de la ruta índice ("/"): redirige a cada usuario al panel de su rol.
export default function RootRedirect() {
  const { user } = useAuth();
  return <Navigate to={dashboardPathForRole(user?.rol)} replace />;
}
