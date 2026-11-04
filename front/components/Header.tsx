import Link from 'next/link'
import { LayoutDashboard, Menu, ShoppingBag, Ticket } from 'lucide-react'

import BrandLogo from '@/components/ui/BrandLogo'
import NavLink from '@/components/ui/NavLink'

interface HeaderProps {
  count: number
  menuOpen: boolean
  openCart: () => void
  setMenuOpen: (open: boolean) => void
}

export default function Header({
  count,
  menuOpen,
  openCart,
  setMenuOpen,
}: HeaderProps) {
  return (
    <header className="relative z-3 flex h-19 items-center justify-between border-b border-border bg-background px-[5.5vw] max-[800px]:px-5">
      <BrandLogo href="#inicio" icon={<Ticket size={19} />} />

      <nav
        className={`${menuOpen ? 'max-[800px]:flex' : 'max-[800px]:hidden'} ml-[9%] flex items-center gap-8.5 max-[800px]:absolute max-[800px]:left-0 max-[800px]:right-0 max-[800px]:top-19 max-[800px]:m-0 max-[800px]:flex-col max-[800px]:items-start max-[800px]:gap-5 max-[800px]:border-b max-[800px]:border-border max-[800px]:bg-background max-[800px]:p-5`}
      >
        <NavLink href="/#eventos">Descubrir eventos</NavLink>
        <NavLink href="/#como-funciona">¿Cómo funciona?</NavLink>

        <NavLink href="/organizer/create">
          <LayoutDashboard size={16} />
          Crear evento (organizador)
        </NavLink>
      </nav>

      <div className="flex items-center gap-5.75">
        <Link
          href="/login"
          className="border-0 bg-transparent text-sm text-[#5e625e] no-underline max-[800px]:hidden"
        >
          Ingresar
        </Link>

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

        <button
          className="hidden border-0 bg-transparent text-foreground max-[800px]:block"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Usar menú"
        >
          <Menu size={20} />
        </button>
      </div>
    </header>
  )
}