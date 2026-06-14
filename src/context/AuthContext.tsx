import { createContext, useState, useEffect, ReactNode } from "react";
import { jwtDecode } from "jwt-decode";

// 1. Definimos la estructura exacta de lo que contiene tu JWT decodificado
interface DecodedToken {
  sub: string;     // Por estándar de FastAPI/JWT suele ser el identificador único o correo
  correo?: string; // Aseguramos el campo correo
  rol: string;     // Rol extraído del payload del backend
  exp: number;
}

// 2. Estructura del usuario para el estado global de la app
interface AuthUser {
  correo: string;
  rol: string;
}

// 3. Estructura del Contexto Completo
interface AuthContextType {
  user: AuthUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (token: string) => void;
  logout: () => void;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  // OBTENER ESTADO INICIAL DIRECTO DEL LOCALSTORAGE (Evita parpadeos al recargar con F5)
  const [user, setUser] = useState<AuthUser | null>(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const decoded = jwtDecode<DecodedToken>(token);
        return {
          correo: decoded.correo || decoded.sub || "usuario@pharmagnostic.com",
          rol: decoded.rol || "personal_clinico",
        };
      } catch (error) {
        console.error("Token inicial inválido:", error);
        localStorage.removeItem("token");
        return null;
      }
    }
    return null;
  });

  useEffect(() => {
    // Como ya procesamos el token arriba, el useEffect solo se asegura de apagar la carga si quedó encendida
    setLoading(false);
  }, []);

  const [loading, setLoading] = useState(true);

  // Función interna para procesar el token y extraer los datos clínicos
  const processToken = (token: string) => {
    try {
      const decoded = jwtDecode<DecodedToken>(token);
      
      // Si el backend guardó el correo en la propiedad 'correo', lo usamos.
      // Si usó el estándar 'sub', mapeamos ese valor como correo.
      setUser({
        correo: decoded.correo || decoded.sub || "usuario@pharmagnostic.com",
        rol: decoded.rol || "personal_clinico",
      });
    } catch (error) {
      console.error("Error al decodificar el token JWT:", error);
      logout();
    }
  };

  // Validar sesión activa al cargar la aplicación por primera vez
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      processToken(token);
    }
    setLoading(false);
  }, []);

  // Iniciar Sesión de forma global
  const login = (token: string) => {
    localStorage.setItem("token", token);
    processToken(token);
  };

  // Destruir sesión y limpiar rastro de datos
  const logout = () => {
    localStorage.removeItem("token");
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        loading,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}