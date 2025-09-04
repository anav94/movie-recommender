import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url)
  const query = searchParams.get("query")

  console.log(`API: Searching for movies with query: ${query}`)

  if (!query) {
    return NextResponse.json({ error: "Query parameter is required" }, { status: 400 })
  }

  try {
    const searchUrl = `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=${encodeURIComponent(query)}&language=en-US&page=1&include_adult=false`
    console.log(`Making request to TMDB search API`)

    const response = await fetch(searchUrl, {
      headers: {
        Accept: "application/json",
        "User-Agent": "FlickPick/1.0",
      },
    })

    console.log(`TMDB Search Response status: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`TMDB Search API error: ${response.status} - ${errorText}`)

      if (response.status === 401) {
        return NextResponse.json({ error: "Invalid API key" }, { status: 401 })
      } else {
        return NextResponse.json(
          {
            error: `TMDB API error: ${response.status}`,
            details: errorText,
          },
          { status: response.status },
        )
      }
    }

    const data = await response.json()
    console.log(`Found ${data.results?.length || 0} movies for query: ${query}`)

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error searching movies:", error)
    return NextResponse.json(
      {
        error: "Failed to search movies",
        details: error instanceof Error ? error.message : "Unknown error",
        query: query,
      },
      { status: 500 },
    )
  }
}
