import { useCallback, useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { useAuth } from "../hooks/useAuth"; // Hook global para control de roles clínico

// Iconos importados de la plantilla
import {
  BoxCubeIcon,
  CalenderIcon,
  ChevronDownIcon,
  GridIcon,
  HorizontaLDots,
  ListIcon,
  PageIcon,
  PieChartIcon,
  PlugInIcon,
  TableIcon,
  UserCircleIcon,
} from "../icons";
import { useSidebar } from "../context/SidebarContext";
import SidebarWidget from "./SidebarWidget";

type NavItem = {
  name: string;
  icon: React.ReactNode;
  path?: string;
  subItems?: { name: string; path: string; pro?: boolean; new?: boolean }[];
  roles?: string[]; // Roles permitidos para ver esta opción institucional
};

// 1. MENÚ PRINCIPAL: Módulos Clínicos y de Inteligencia Artificial (RAG)
const mainNavItems: NavItem[] = [
  {
    icon: <GridIcon />,
    name: "Panel de Control",
    path: "/",
    roles: ["administrador", "personal_clinico"],
  },
  {
    icon: <PageIcon />,
    name: "Asistente IA (RAG)",
    path: "/ai-chat",
    roles: ["administrador", "personal_clinico"],
  },
  {
    icon: <ListIcon />,
    name: "Base de Conocimientos",
    subItems: [
      { name: "Historiales Clínicos", path: "/knowledge/historiales" },
      { name: "Guías Farmacológicas", path: "/knowledge/guias" },
    ],
    roles: ["administrador", "personal_clinico"],
  },
];

// 2. MENÚ SECUNDARIO: Monitoreo de Infraestructura y Gestión de Personal
const infrastructureNavItems: NavItem[] = [
  {
    icon: <PieChartIcon />,
    name: "Métricas de Servidor",
    path: "/server-metrics",
    roles: ["administrador"], // Exclusivo para el Administrador de Sistemas del Hospital
  },
  {
    icon: <UserCircleIcon />,
    name: "Gestión Clínicos",
    path: "/users-management",
    roles: ["administrador"], // Exclusivo para gestionar cuentas médicas
  },
  {
    icon: <TableIcon />,
    name: "Auditoría de Consultas",
    path: "/audit-logs",
    roles: ["administrador"], // Registros inmutables de acceso a la IA
  },
];

const AppSidebar: React.FC = () => {
  const { isExpanded, isMobileOpen, isHovered, setIsHovered } = useSidebar();
  const { user } = useAuth(); // Extraemos el usuario actual con su respectivo rol
  const location = useLocation();

  const [openSubmenu, setOpenSubmenu] = useState<{
    type: "main" | "infrastructure";
    index: number;
  } | null>(null);
  const [subMenuHeight, setSubMenuHeight] = useState<Record<string, number>>(
    {}
  );
  const subMenuRefs = useRef<Record<string, HTMLDivElement | null>>({});

  const isActive = useCallback(
    (path: string) => location.pathname === path,
    [location.pathname]
  );

  // Filtrado de ítems por Roles institucionales
  const currentRole = user?.rol?.toLowerCase() || "personal_clinico";
  
  const allowedMainItems = mainNavItems.filter(item => 
    !item.roles || item.roles.includes(currentRole)
  );
  
  const allowedInfrastructureItems = infrastructureNavItems.filter(item => 
    !item.roles || item.roles.includes(currentRole)
  );

  useEffect(() => {
    let submenuMatched = false;
    ["main", "infrastructure"].forEach((menuType) => {
      const items = menuType === "main" ? allowedMainItems : allowedInfrastructureItems;
      items.forEach((nav, index) => {
        if (nav.subItems) {
          nav.subItems.forEach((subItem) => {
            if (isActive(subItem.path)) {
              setOpenSubmenu({
                type: menuType as "main" | "infrastructure",
                index,
              });
              submenuMatched = true;
            }
          });
        }
      });
    });

    if (!submenuMatched) {
      setOpenSubmenu(null);
    }
  }, [location, isActive]);

  useEffect(() => {
    if (openSubmenu !== null) {
      const key = `${openSubmenu.type}-${openSubmenu.index}`;
      if (subMenuRefs.current[key]) {
        setSubMenuHeight((prevHeights) => ({
          ...prevHeights,
          [key]: subMenuRefs.current[key]?.scrollHeight || 0,
        }));
      }
    }
  }, [openSubmenu]);

  const handleSubmenuToggle = (index: number, menuType: "main" | "infrastructure") => {
    setOpenSubmenu((prevOpenSubmenu) => {
      if (
        prevOpenSubmenu &&
        prevOpenSubmenu.type === menuType &&
        prevOpenSubmenu.index === index
      ) {
        return null;
      }
      return { type: menuType, index };
    });
  };

  const renderMenuItems = (items: NavItem[], menuType: "main" | "infrastructure") => (
    <ul className="flex flex-col gap-4">
      {items.map((nav, index) => (
        <li key={nav.name}>
          {nav.subItems ? (
            <button
              onClick={() => handleSubmenuToggle(index, menuType)}
              className={`menu-item group ${
                openSubmenu?.type === menuType && openSubmenu?.index === index
                  ? "menu-item-active"
                  : "menu-item-inactive"
              } cursor-pointer ${
                !isExpanded && !isHovered ? "lg:justify-center" : "lg:justify-start"
              }`}
            >
              <span
                className={`menu-item-icon-size  ${
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? "menu-item-icon-active"
                    : "menu-item-icon-inactive"
                }`}
              >
                {nav.icon}
              </span>
              {(isExpanded || isHovered || isMobileOpen) && (
                <span className="menu-item-text">{nav.name}</span>
              )}
              {(isExpanded || isHovered || isMobileOpen) && (
                <ChevronDownIcon
                  className={`ml-auto w-5 h-5 transition-transform duration-200 ${
                    openSubmenu?.type === menuType && openSubmenu?.index === index
                      ? "rotate-180 text-brand-500"
                      : ""
                  }`}
                />
              )}
            </button>
          ) : (
            nav.path && (
              <Link
                to={nav.path}
                className={`menu-item group ${
                  isActive(nav.path) ? "menu-item-active" : "menu-item-inactive"
                }`}
              >
                <span
                  className={`menu-item-icon-size ${
                    isActive(nav.path) ? "menu-item-icon-active" : "menu-item-icon-inactive"
                  }`}
                >
                  {nav.icon}
                </span>
                {(isExpanded || isHovered || isMobileOpen) && (
                  <span className="menu-item-text">{nav.name}</span>
                )}
              </Link>
            )
          )}
          {nav.subItems && (isExpanded || isHovered || isMobileOpen) && (
            <div
              ref={(el) => {
                subMenuRefs.current[`${menuType}-${index}`] = el;
              }}
              className="overflow-hidden transition-all duration-300"
              style={{
                height:
                  openSubmenu?.type === menuType && openSubmenu?.index === index
                    ? `${subMenuHeight[`${menuType}-${index}`]}px`
                    : "0px",
              }}
            >
              <ul className="mt-2 space-y-1 ml-9">
                {nav.subItems.map((subItem) => (
                  <li key={subItem.name}>
                    <Link
                      to={subItem.path}
                      className={`menu-dropdown-item ${
                        isActive(subItem.path)
                          ? "menu-dropdown-item-active"
                          : "menu-dropdown-item-inactive"
                      }`}
                    >
                      {subItem.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </li>
      ))}
    </ul>
  );

  return (
    <aside
      className={`fixed mt-16 flex flex-col lg:mt-0 top-0 px-5 left-0 bg-white dark:bg-gray-900 dark:border-gray-800 text-gray-900 h-screen transition-all duration-300 ease-in-out z-50 border-r border-gray-200 
        ${isExpanded || isMobileOpen ? "w-[290px]" : isHovered ? "w-[290px]" : "w-[90px]"}
        ${isMobileOpen ? "translate-x-0" : "-translate-x-full"}
        lg:translate-x-0`}
      onMouseEnter={() => !isExpanded && setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* SECCIÓN DEL LOGO DEL SISTEMA */}
      <div className={`py-8 flex ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
        <Link to="/">
          {isExpanded || isHovered || isMobileOpen ? (
            <div className="flex items-center gap-2 font-bold text-lg text-brand-600 dark:text-white">
              <span className="text-xl">🩺</span>
              <span>PHARMAGNOSTIC AI</span>
            </div>
          ) : (
            <span className="text-2xl">🩺</span>
          )}
        </Link>
      </div>

      <div className="flex flex-col overflow-y-auto duration-300 ease-linear no-scrollbar">
        <nav className="mb-6">
          <div className="flex flex-col gap-4">
            {/* GRUPO 1: MÓDULOS CLÍNICOS */}
            {allowedMainItems.length > 0 && (
              <div>
                <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
                  {isExpanded || isHovered || isMobileOpen ? "Módulos Asistenciales" : <HorizontaLDots className="size-6" />}
                </h2>
                {renderMenuItems(allowedMainItems, "main")}
              </div>
            )}

            {/* GRUPO 2: INFRAESTRUCTURA E IA LOCAL */}
            {allowedInfrastructureItems.length > 0 && (
              <div className="pt-2">
                <h2 className={`mb-4 text-xs uppercase flex leading-[20px] text-gray-400 ${!isExpanded && !isHovered ? "lg:justify-center" : "justify-start"}`}>
                  {isExpanded || isHovered || isMobileOpen ? "Servidor e Infraestructura" : <HorizontaLDots />}
                </h2>
                {renderMenuItems(allowedInfrastructureItems, "infrastructure")}
              </div>
            )}
          </div>
        </nav>
        {isExpanded || isHovered || isMobileOpen ? <SidebarWidget /> : null}
      </div>
    </aside>
  );
};

export default AppSidebar;