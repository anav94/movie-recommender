import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function POST(request: NextRequest, { params }: { params: { id: string } }) {
  const movieId = params.id
  const { watchHistory } = await request.json()

  try {
    console.log(`Fetching optimized recommendations for movie ID: ${movieId}`)

    // Get movie details first
    const movieResponse = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`)
    const movieData = await movieResponse.json()

    // Get multiple recommendation sources
    const [recommendationsResponse, similarResponse, genreResponse] = await Promise.all([
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/recommendations?api_key=${TMDB_API_KEY}&language=en-US&page=1`),
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/similar?api_key=${TMDB_API_KEY}&language=en-US&page=1`),
      movieData.genres?.length > 0
        ? fetch(
            `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${movieData.genres[0].id}&language=en-US&page=1&sort_by=vote_average.desc&vote_count.gte=100`,
          )
        : Promise.resolve({ ok: false }),
    ])

    const allRecommendations = []

    // Collect recommendations from different sources
    if (recommendationsResponse.ok) {
      const recData = await recommendationsResponse.json()
      allRecommendations.push(
        ...(recData.results || []).map((movie: any) => ({ ...movie, source: "recommendations", weight: 3 })),
      )
    }

    if (similarResponse.ok) {
      const simData = await similarResponse.json()
      allRecommendations.push(
        ...(simData.results || []).map((movie: any) => ({ ...movie, source: "similar", weight: 2 })),
      )
    }

    if (genreResponse.ok) {
      const genreData = await genreResponse.json()
      allRecommendations.push(
        ...(genreData.results || []).slice(0, 10).map((movie: any) => ({ ...movie, source: "genre", weight: 1 })),
      )
    }

    // Remove duplicates and movies from watch history
    const uniqueMovies = new Map()
    const watchHistorySet = new Set(watchHistory || [])

    allRecommendations.forEach((movie) => {
      if (!watchHistorySet.has(movie.id) && movie.id !== Number.parseInt(movieId)) {
        if (!uniqueMovies.has(movie.id)) {
          uniqueMovies.set(movie.id, { ...movie, totalWeight: movie.weight })
        } else {
          // Boost weight for movies appearing in multiple sources
          const existing = uniqueMovies.get(movie.id)
          existing.totalWeight += movie.weight
          uniqueMovies.set(movie.id, existing)
        }
      }
    })

    // Sort by combined weight and rating
    const sortedRecommendations = Array.from(uniqueMovies.values())
      .sort((a, b) => {
        const scoreA = a.totalWeight * 2 + a.vote_average * 0.5 + Math.log(a.vote_count + 1) * 0.1
        const scoreB = b.totalWeight * 2 + b.vote_average * 0.5 + Math.log(b.vote_count + 1) * 0.1
        return scoreB - scoreA
      })
      .slice(0, 20)

    console.log(`Generated ${sortedRecommendations.length} optimized recommendations`)

    return NextResponse.json({ results: sortedRecommendations })
  } catch (error) {
    console.error("Error fetching optimized recommendations:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch optimized recommendations",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
