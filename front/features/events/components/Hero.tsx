import { Search, Zap } from 'lucide-react'

import PrimaryAction from '@/components/ui/PrimaryAction'
import PopularSearches from '@/features/events/components/PopularSearches'

interface HeroProps {
  query: string
  setQuery: (query: string) => void
}

export default function Hero({ query, setQuery }: HeroProps) {
  return (
    <section
      className="relative min-h-119.5 overflow-hidden bg-[#181818] after:absolute after:bottom-[-28%] after:right-[-8vw] after:z-0 after:h-[58%] after:w-[51vw] after:rotate-[-5deg] after:rounded-[50%_0_0_0] after:bg-primary after:content-[''] max-[800px]:after:h-[30%] max-[800px]:after:w-[80vw]"
      id="inicio"
    >
      <div className="relative z-1 mx-auto max-w-310 px-10 py-19.5 max-[800px]:px-5.5 max-[800px]:pb-27.5 max-[800px]:pt-15">
        <div className="max-w-150">
          <span className="mb-5 flex items-center gap-1.75 text-[11px] font-extrabold uppercase tracking-[1.5px] text-[#595375]">
            <Zap size={14} fill="currentColor" />
            Tu próxima experiencia empieza acá
          </span>

          <h1 className="m-0 font-serif text-[76px] font-normal leading-[.94] tracking-[-3px] max-[800px]:text-[59px]">
            Viví lo que
            <br />
            <em className="not-italic text-primary">te mueve.</em>
          </h1>

          <p className="my-6.5 max-w-102.5 text-[17px] leading-[1.55] text-[#56565e]">
            Encontrá eventos, elegí tu lugar y asegurá tu entrada en un solo lugar.
          </p>

          <div className="flex max-w-136.25 items-center gap-2.75 rounded-lg bg-card py-1.75 pl-4.5 pr-2 shadow-[0_10px_28px_#8d82bd31]">
            <Search size={20} className="shrink-0 text-[#96949d]" />

            <input
              className="min-w-0 flex-1 border-0 bg-transparent text-sm text-foreground outline-none"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscá por artista, evento o ciudad..."
            />

            <PrimaryAction>Buscar</PrimaryAction>
          </div>

          <PopularSearches onSearch={setQuery} />
        </div>

        <div className="absolute bottom-17.5 right-[16%] z-2 flex items-center gap-3.5 text-white max-[800px]:bottom-8.75 max-[800px]:right-[10%]">
          <span className="h-px w-11 bg-white/60" />

          <div>
            <strong className="block">Más de 2.000 eventos</strong>
            <small className="mt-0.75 block opacity-80">
              para elegir este año
            </small>
          </div>
        </div>
      </div>
    </section>
  )
}