import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const genreId = params.id

  try {
    console.log(`Fetching movies for genre ID: ${genreId}`)

    const response = await fetch(
      `${TMDB_BASE_URL}/discover/movie?api_key=${TMDB_API_KEY}&with_genres=${genreId}&language=en-US&page=1&sort_by=popularity.desc`,
      {
        headers: {
          Accept: "application/json",
        },
      },
    )

    if (!response.ok) {
      console.error(`Genre API response not ok: ${response.status} ${response.statusText}`)
      throw new Error(`Failed to fetch movies by genre: ${response.status}`)
    }

    const data = await response.json()
    console.log(`Found ${data.results?.length || 0} movies for genre`)

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching movies by genre:", error)
    return NextResponse.json(
      { error: "Failed to fetch movies by genre", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
