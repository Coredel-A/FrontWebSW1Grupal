import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router";
import SignIn from "./pages/AuthPages/SignIn";
import SignUp from "./pages/AuthPages/SignUp";
import NotFound from "./pages/OtherPage/NotFound";
import UserProfiles from "./pages/UserProfiles";
import Videos from "./pages/UiElements/Videos";
import Images from "./pages/UiElements/Images";
import Alerts from "./pages/UiElements/Alerts";
import Badges from "./pages/UiElements/Badges";
import Avatars from "./pages/UiElements/Avatars";
import Buttons from "./pages/UiElements/Buttons";
import LineChart from "./pages/Charts/LineChart";
import BarChart from "./pages/Charts/BarChart";
import Calendar from "./pages/Calendar";
import BasicTables from "./pages/Tables/BasicTables";
import FormElements from "./pages/Forms/FormElements";
import Blank from "./pages/Blank";
import AppLayout from "./layout/AppLayout";
import { ScrollToTop } from "./components/common/ScrollToTop";
import Home from "./pages/Dashboard/Home";
import ProtectedRoute from "./components/common/ProtectedRoute";
import RootRedirect from "./components/common/RootRedirect";

// PHARMAGNOSTIC AI
import CambiarPassword from "./pages/auth/CambiarPassword";
import Usuarios from "./pages/admin/Usuarios";
import Medicamentos from "./pages/admin/Medicamentos";
import Pacientes from "./pages/medico/Pacientes";
import PacienteForm from "./pages/medico/PacienteForm";
import PacienteDetalle from "./pages/medico/PacienteDetalle";
import RecetaForm from "./pages/medico/RecetaForm";
import ProximoSprint from "./pages/common/ProximoSprint";

export default function App() {
  return (
    <Router>
      <ScrollToTop />
      <Routes>
        {/* ================= RUTAS PROTEGIDAS (Cualquier rol autenticado) ================= */}
        <Route element={<ProtectedRoute />}>
          <Route element={<AppLayout />}>
            {/* La raíz redirige a cada usuario al panel de su rol */}
            <Route index element={<RootRedirect />} />
            <Route path="/cambiar-password" element={<CambiarPassword />} />
            <Route path="/profile" element={<UserProfiles />} />
            <Route path="/calendar" element={<Calendar />} />
            <Route path="/blank" element={<Blank />} />

            {/* ================= ADMINISTRADOR ================= */}
            <Route element={<ProtectedRoute rolesPermitidos={["administrador"]} />}>
              <Route path="/admin/panel" element={<Home />} />
              <Route path="/admin/usuarios" element={<Usuarios />} />
              <Route path="/admin/medicamentos" element={<Medicamentos />} />
            </Route>

            {/* ================= MÉDICO ================= */}
            <Route element={<ProtectedRoute rolesPermitidos={["medico"]} />}>
              <Route path="/medico/pacientes" element={<Pacientes />} />
              <Route path="/medico/pacientes/nuevo" element={<PacienteForm />} />
              <Route path="/medico/pacientes/:id" element={<PacienteDetalle />} />
              <Route path="/medico/pacientes/:id/editar" element={<PacienteForm />} />
              <Route path="/medico/recetas/nueva/:idPaciente" element={<RecetaForm />} />
            </Route>

            {/* ================= FARMACÉUTICO (Sprint posterior) ================= */}
            <Route element={<ProtectedRoute rolesPermitidos={["farmaceutico"]} />}>
              <Route
                path="/farmacia/scanner"
                element={<ProximoSprint titulo="Farmacia · Escáner de recetas" detalle="La dispensación y verificación por QR se implementa en el Sprint 3." />}
              />
            </Route>

            {/* ================= PACIENTE (Sprint posterior) ================= */}
            <Route element={<ProtectedRoute rolesPermitidos={["paciente"]} />}>
              <Route
                path="/paciente/portal"
                element={<ProximoSprint titulo="Portal del Paciente" detalle="El portal y el chatbot del paciente se implementan en un sprint posterior." />}
              />
            </Route>

            {/* UI Elements y Charts de la plantilla */}
            <Route path="/form-elements" element={<FormElements />} />
            <Route path="/basic-tables" element={<BasicTables />} />
            <Route path="/alerts" element={<Alerts />} />
            <Route path="/avatars" element={<Avatars />} />
            <Route path="/badge" element={<Badges />} />
            <Route path="/buttons" element={<Buttons />} />
            <Route path="/images" element={<Images />} />
            <Route path="/videos" element={<Videos />} />
            <Route path="/line-chart" element={<LineChart />} />
            <Route path="/bar-chart" element={<BarChart />} />
          </Route>
        </Route>

        {/* ================= RUTAS PÚBLICAS ================= */}
        <Route path="/login" element={<SignIn />} />
        <Route path="/signin" element={<Navigate to="/login" replace />} />
        <Route path="/signup" element={<SignUp />} />

        {/* Fallback */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}
