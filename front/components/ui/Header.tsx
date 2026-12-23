"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import {
  BarChart3,
  Heart,
  LayoutDashboard,
  LogIn,
  LogOut,
  Menu,
  QrCode,
  Shield,
  ShoppingBag,
  Ticket,
  User,
} from "lucide-react";

import BrandLogo from "@/components/ui/BrandLogo";
import NavLink from "@/components/ui/NavLink";
import { clearToken, getSession } from "@/lib/auth";

interface HeaderProps {
  count?: number;
  menuOpen?: boolean;
  openCart?: () => void;
  setMenuOpen?: (open: boolean) => void;
  showCart?: boolean;
  onLogout?: () => void;
}

export default function Header({
  count = 0,
  menuOpen: controlledMenuOpen,
  openCart,
  setMenuOpen: controlledSetMenuOpen,
  showCart = false,
  onLogout,
}: HeaderProps) {
  const router = useRouter();
  const [session, setSession] = useState({
    isAuthenticated: false,
    isAdmin: false,
    role: "",
  });
  const [internalMenuOpen, setInternalMenuOpen] = useState(false);
  const menuOpen = controlledMenuOpen ?? internalMenuOpen;
  const setMenuOpen = controlledSetMenuOpen ?? setInternalMenuOpen;

  useEffect(() => {
    const s = getSession();
    setSession({
      isAuthenticated: s.isAuthenticated,
      isAdmin: s.isAdmin,
      role: s.role ?? "",
    });
  }, []);

  const puedeOrganizar = [
    "ORGANIZADOR",
    "PRODUCTOR",
    "ADMIN",
    "SUPERADMIN",
  ].includes(session.role);

  const cerrarSesion = () => {
    clearToken();
    onLogout?.();
    setSession({ isAuthenticated: false, isAdmin: false, role: "" });
    setMenuOpen(false);
    router.replace("/");
  };

  return (
    <header className="relative z-3 flex h-19 items-center justify-between border-b border-border bg-background px-[5.5vw] max-[800px]:px-5">
      <BrandLogo href="/" icon={<Ticket size={19} />} />

      <nav
        className={`${menuOpen ? "max-[800px]:flex" : "max-[800px]:hidden"} ml-[9%] flex items-center gap-8.5 max-[800px]:absolute max-[800px]:left-0 max-[800px]:right-0 max-[800px]:top-19 max-[800px]:m-0 max-[800px]:flex-col max-[800px]:items-start max-[800px]:gap-5 max-[800px]:border-b max-[800px]:border-border max-[800px]:bg-background max-[800px]:p-5`}
      >
        <NavLink href="/#eventos">Descubrir eventos</NavLink>

        {puedeOrganizar && (
          <NavLink href="/organizer/create">
            <LayoutDashboard size={16} />
            Crear evento
          </NavLink>
        )}
        {puedeOrganizar && (
          <NavLink href="/organizer/eventos">
            <Ticket size={16} />
            Mis eventos
          </NavLink>
        )}
        {puedeOrganizar && (
          <NavLink href="/organizer/metricas">
            <BarChart3 size={16} />
            Métricas
          </NavLink>
        )}
        {puedeOrganizar && (
          <NavLink href="/organizer/validar-entradas">
            <QrCode size={16} />
            Validar entradas
          </NavLink>
        )}
        {session.isAuthenticated && (
          <NavLink href="/mis-entradas">
            <Ticket size={16} />
            Mis entradas
          </NavLink>
        )}
        {session.isAuthenticated && (
          <NavLink href="/perfil">
            <User size={16} />
            Mi perfil
          </NavLink>
        )}
        {session.isAuthenticated && !puedeOrganizar && (
          <NavLink href="/solicitar-rol">
            <Shield size={16} />
            Convertite en organizador
          </NavLink>
        )}
        {session.isAdmin && (
          <NavLink href="/admin/solicitudes">
            <Shield size={16} />
            Solicitudes
          </NavLink>
        )}
        {session.isAuthenticated ? (
          <button
            type="button"
            onClick={cerrarSesion}
            className="inline-flex items-center gap-2 rounded-md border border-border bg-transparent px-3.5 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        ) : (
          <Link
            href="/login"
            className="inline-flex items-center gap-2 rounded-md bg-primary px-3.5 py-2 text-sm font-medium text-primary-foreground no-underline hover:opacity-90"
          >
            <LogIn size={16} />
            Iniciar sesión
          </Link>
        )}
      </nav>

      <div className="ml-5 flex shrink-0 items-center gap-5.75">
        {session.isAuthenticated && (
          <Link
            href="/mis-favoritos"
            className="text-foreground hover:text-primary"
            aria-label="Mis favoritos"
            title="Mis favoritos"
          >
            <Heart size={19} />
          </Link>
        )}

        {showCart && (
          <button
            className="relative border-0 bg-transparent text-foreground"
            onClick={openCart}
            aria-label="Abrir carrito"
          >
            <ShoppingBag size={19} />
            <span className="absolute -right-2.25 -top-2 grid size-4.25 place-items-center rounded-full bg-primary text-[10px] text-white">
              {count}
            </span>
          </button>
        )}

        <button
          className="hidden border-0 bg-transparent text-foreground max-[800px]:block"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Usar menú"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  );
}
