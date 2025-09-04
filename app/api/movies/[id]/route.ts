import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const movieId = params.id

  console.log(`API: Fetching movie details for ID: ${movieId}`)

  // Validate movie ID
  if (!movieId || isNaN(Number(movieId))) {
    console.error(`Invalid movie ID: ${movieId}`)
    return NextResponse.json({ error: "Invalid movie ID" }, { status: 400 })
  }

  try {
    console.log(`Making request to TMDB movie details API with hardcoded key`)

    const movieResponse = await fetch(`${TMDB_BASE_URL}/movie/${movieId}?api_key=${TMDB_API_KEY}&language=en-US`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "FlickPick/1.0",
      },
    })

    console.log(`TMDB Response status: ${movieResponse.status}`)

    if (!movieResponse.ok) {
      const errorText = await movieResponse.text()
      console.error(`TMDB API error: ${movieResponse.status} - ${errorText}`)

      if (movieResponse.status === 404) {
        return NextResponse.json({ error: "Movie not found" }, { status: 404 })
      } else if (movieResponse.status === 401) {
        return NextResponse.json({ error: "Invalid API key" }, { status: 401 })
      } else {
        return NextResponse.json(
          {
            error: `TMDB API error: ${movieResponse.status}`,
            details: errorText,
          },
          { status: movieResponse.status },
        )
      }
    }

    const movieData = await movieResponse.json()
    console.log(`Successfully fetched movie: ${movieData.title}`)

    // Fetch additional data in parallel with error handling
    const additionalRequests = [
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/credits?api_key=${TMDB_API_KEY}&language=en-US`),
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/watch/providers?api_key=${TMDB_API_KEY}`),
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/external_ids?api_key=${TMDB_API_KEY}`),
      fetch(`${TMDB_BASE_URL}/movie/${movieId}/reviews?api_key=${TMDB_API_KEY}&language=en-US&page=1`),
    ]

    const [creditsResponse, providersResponse, externalResponse, reviewsResponse] =
      await Promise.allSettled(additionalRequests)

    // Process credits
    let creditsData = { cast: [], crew: [] }
    if (creditsResponse.status === "fulfilled" && creditsResponse.value.ok) {
      try {
        creditsData = await creditsResponse.value.json()
      } catch (error) {
        console.warn("Failed to parse credits:", error)
      }
    }

    // Process providers
    let providersData = { results: {} }
    if (providersResponse.status === "fulfilled" && providersResponse.value.ok) {
      try {
        providersData = await providersResponse.value.json()
      } catch (error) {
        console.warn("Failed to parse providers:", error)
      }
    }

    // Process external IDs
    let externalData = {}
    if (externalResponse.status === "fulfilled" && externalResponse.value.ok) {
      try {
        externalData = await externalResponse.value.json()
      } catch (error) {
        console.warn("Failed to parse external IDs:", error)
      }
    }

    // Process reviews
    let reviewsData = { results: [] }
    if (reviewsResponse.status === "fulfilled" && reviewsResponse.value.ok) {
      try {
        reviewsData = await reviewsResponse.value.json()
      } catch (error) {
        console.warn("Failed to parse reviews:", error)
      }
    }

    // Combine all data
    const combinedData = {
      ...movieData,
      credits: creditsData,
      "watch/providers": providersData,
      external_ids: externalData,
      reviews: reviewsData,
    }

    return NextResponse.json(combinedData)
  } catch (error) {
    console.error("Error fetching movie details:", error)
    return NextResponse.json(
      {
        error: "Failed to fetch movie details",
        details: error instanceof Error ? error.message : "Unknown error",
        movieId: movieId,
        apiKeyUsed: "hardcoded",
      },
      { status: 500 },
    )
  }
}
