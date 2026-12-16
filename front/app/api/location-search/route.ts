export async function GET(request: Request) {
  const searchParams = new URL(request.url).searchParams
  const query = searchParams.get('q')?.trim() ?? ''

  if (query.length < 3 || query.length > 100) {
    return Response.json(
      { message: 'La búsqueda debe tener entre 3 y 100 caracteres.' },
      { status: 400 },
    )
  }

  const photonUrl = new URL('https://photon.komoot.io/api/')
  photonUrl.searchParams.set('q', query)
  photonUrl.searchParams.set('limit', '5')
  photonUrl.searchParams.set('countrycode', 'AR')

  try {
    const response = await fetch(photonUrl, {
      headers: {
        'Accept-Language': 'es-AR',
        'User-Agent': 'SeminarioIntegrador/1.0',
      },
      cache: 'no-store',
      signal: AbortSignal.timeout(8000),
    })

    if (!response.ok) {
      console.error(`Photon search returned HTTP ${response.status}`)
      return Response.json(
        { message: 'No se pudo buscar el lugar. Probá de nuevo.' },
        { status: 502 },
      )
    }

    return Response.json(await response.json())
  } catch (error) {
    console.error('Photon location search failed', error)
    return Response.json(
      { message: 'No se pudo conectar con el buscador de lugares.' },
      { status: 502 },
    )
  }
}
