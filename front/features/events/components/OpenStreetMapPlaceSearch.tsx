'use client'

import { useState } from 'react'

export interface PlaceSelection {
  nombre: string
  direccion: string
  latitude: number
  longitude: number
}

interface PhotonFeature {
  properties: {
    name?: string
    street?: string
    housenumber?: string
    postcode?: string
    city?: string
    state?: string
    country?: string
  }
  geometry: {
    coordinates: [number, number]
  }
}

interface OpenStreetMapPlaceSearchProps {
  onSelect: (selection: PlaceSelection) => void
}

function getAddress(properties: PhotonFeature['properties']) {
  const street = [properties.street, properties.housenumber]
    .filter(Boolean)
    .join(' ')

  return [
    street,
    properties.postcode,
    properties.city,
    properties.state,
    properties.country,
  ]
    .filter(Boolean)
    .join(', ')
}

export default function OpenStreetMapPlaceSearch({
  onSelect,
}: OpenStreetMapPlaceSearchProps) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState<PhotonFeature[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const search = async () => {
    const searchTerm = query.trim()
    if (searchTerm.length < 3) {
      setError('Ingresá al menos 3 caracteres para buscar.')
      setResults([])
      return
    }

    setLoading(true)
    setError('')
    try {
      const url = new URL('/api/location-search', window.location.origin)
      url.searchParams.set('q', searchTerm)

      const response = await fetch(url)
      if (!response.ok) {
        const data: { message?: string } = await response.json()
        throw new Error(data.message || 'No se pudo buscar. Probá de nuevo.')
      }

      const data: { features?: PhotonFeature[] } = await response.json()
      setResults(data.features ?? [])
      if (!data.features?.length) {
        setError('No encontramos resultados. Podés ingresar la dirección manualmente.')
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'No se pudo conectar con el buscador. Ingresá la dirección manualmente.',
      )
      setResults([])
    } finally {
      setLoading(false)
    }
  }

  const selectPlace = (feature: PhotonFeature) => {
    const properties = feature.properties
    const direccion = getAddress(properties) || properties.name || ''
    const [longitude, latitude] = feature.geometry.coordinates

    onSelect({
      nombre: properties.name || direccion,
      direccion,
      latitude,
      longitude,
    })
    setQuery(properties.name || direccion)
    setResults([])
    setError('')
  }

  return (
    <div className="grid gap-2">
      <label htmlFor="place-search" className="text-sm">
        Buscar lugar en OpenStreetMap
      </label>
      <div className="flex gap-2">
        <input
          id="place-search"
          type="search"
          value={query}
          onChange={event => setQuery(event.target.value)}
          onKeyDown={event => {
            if (event.key === 'Enter') {
              event.preventDefault()
              void search()
            }
          }}
          placeholder="Ej. Teatro Colón, Buenos Aires"
          maxLength={100}
          className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-2 text-sm"
        />
        <button
          type="button"
          onClick={() => void search()}
          disabled={loading}
          className="rounded-md border border-border px-3 py-2 text-sm disabled:opacity-60"
        >
          {loading ? 'Buscando...' : 'Buscar'}
        </button>
      </div>
      <p className="text-xs text-muted-foreground">
        Búsqueda provista por{' '}
        <a
          href="https://github.com/komoot/photon"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          Photon
        </a>{' '}
        con datos de{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          OpenStreetMap
        </a>
        .
      </p>
      {error && <p className="text-xs text-muted-foreground">{error}</p>}
      {results.length > 0 && (
        <ul className="grid gap-1">
          {results.map((feature, index) => {
            const address =
              getAddress(feature.properties) || feature.properties.name || ''
            const name = feature.properties.name || address

            return (
              <li key={`${feature.geometry.coordinates.join(',')}-${index}`}>
                <button
                  type="button"
                  onClick={() => selectPlace(feature)}
                  className="w-full rounded-md border border-border bg-background px-3 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="block font-medium">{name}</span>
                  {address && address !== name && (
                    <span className="block text-xs text-muted-foreground">
                      {address}
                    </span>
                  )}
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}
