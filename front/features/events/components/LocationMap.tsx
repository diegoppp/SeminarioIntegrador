interface LocationMapProps {
  nombre: string
  direccion: string
  latitude?: number | null
  longitude?: number | null
}

export default function LocationMap({
  nombre,
  direccion,
  latitude,
  longitude,
}: LocationMapProps) {
  const hasCoordinates =
    Number.isFinite(latitude) && Number.isFinite(longitude)
  const latitudeDelta = 0.01
  const longitudeDelta = 0.01
  const bounds = hasCoordinates
    ? [
        Number(longitude) - longitudeDelta,
        Number(latitude) - latitudeDelta,
        Number(longitude) + longitudeDelta,
        Number(latitude) + latitudeDelta,
      ].join(',')
    : ''
  const mapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${encodeURIComponent(bounds)}&layer=mapnik&marker=${latitude},${longitude}`
    : null
  const openMapUrl = hasCoordinates
    ? `https://www.openstreetmap.org/?mlat=${latitude}&mlon=${longitude}#map=16/${latitude}/${longitude}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(direccion)}`

  return (
    <div className="mt-4 grid gap-2">
      {mapUrl ? (
        <iframe
          title={`Mapa: ${nombre}`}
          src={mapUrl}
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          className="h-56 w-full rounded-md border border-border"
        />
      ) : (
        <p className="text-sm text-muted-foreground">
          No hay coordenadas guardadas. Podés buscar la dirección en OpenStreetMap.
        </p>
      )}
      <a
        href={openMapUrl}
        target="_blank"
        rel="noreferrer"
        className="w-fit text-sm font-semibold text-primary underline"
      >
        Abrir en OpenStreetMap
      </a>
      <p className="text-xs text-muted-foreground">
        ©{' '}
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noreferrer"
          className="underline"
        >
          OpenStreetMap contributors
        </a>
      </p>
    </div>
  )
}
