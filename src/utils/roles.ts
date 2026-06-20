// Ruta de aterrizaje (dashboard) según el rol, usada en la redirección post-login
// y en ProtectedRoute cuando un rol intenta acceder a una zona que no le corresponde.
export function dashboardPathForRole(rol?: string): string {
  switch ((rol || "").toLowerCase()) {
    case "administrador":
      return "/admin/panel";
    case "medico":
      return "/medico/pacientes";
    case "farmaceutico":
      return "/farmacia/scanner";
    case "paciente":
      return "/paciente/portal";
    default:
      return "/";
  }
}
