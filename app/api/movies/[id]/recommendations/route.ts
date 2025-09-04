import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const movieId = params.id

  try {
    console.log(`Fetching recommendations for movie ID: ${movieId}`)

    const response = await fetch(
      `${TMDB_BASE_URL}/movie/${movieId}/recommendations?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    )

    if (!response.ok) {
      console.error(`Recommendations API response not ok: ${response.status} ${response.statusText}`)
      // If recommendations fail, try similar movies instead
      const similarResponse = await fetch(
        `${TMDB_BASE_URL}/movie/${movieId}/similar?api_key=${TMDB_API_KEY}&language=en-US&page=1`,
      )

      if (similarResponse.ok) {
        const similarData = await similarResponse.json()
        return NextResponse.json(similarData)
      }

      throw new Error(`Failed to fetch recommendations: ${response.status}`)
    }

    const data = await response.json()
    console.log(`Found ${data.results?.length || 0} recommendations`)

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching recommendations:", error)
    return NextResponse.json(
      { error: "Failed to fetch recommendations", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
