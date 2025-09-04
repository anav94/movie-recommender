import { NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET() {
  console.log("Testing TMDB API connection...")

  try {
    // Test with a simple configuration request
    const response = await fetch(`${TMDB_BASE_URL}/configuration?api_key=${TMDB_API_KEY}`, {
      headers: {
        Accept: "application/json",
        "User-Agent": "FlickPick/1.0",
      },
    })

    console.log(`TMDB Test Response status: ${response.status}`)

    if (!response.ok) {
      const errorText = await response.text()
      console.error(`TMDB Test API error: ${response.status} - ${errorText}`)

      return NextResponse.json(
        {
          error: `TMDB API test failed: ${response.status}`,
          details: errorText,
          hasApiKey: true,
          apiKeyValid: false,
        },
        { status: 500 },
      )
    }

    const data = await response.json()

    // Test a simple movie search
    const searchResponse = await fetch(
      `${TMDB_BASE_URL}/search/movie?api_key=${TMDB_API_KEY}&query=avatar&language=en-US&page=1&include_adult=false`,
    )

    let searchWorking = false
    if (searchResponse.ok) {
      const searchData = await searchResponse.json()
      searchWorking = searchData.results && searchData.results.length > 0
    }

    return NextResponse.json({
      success: true,
      hasApiKey: true,
      apiKeyValid: true,
      searchWorking: searchWorking,
      message: "TMDB API connection successful",
      baseUrl: data.images?.base_url,
      apiKeyLength: TMDB_API_KEY.length,
    })
  } catch (error) {
    console.error("TMDB Test Error:", error)
    return NextResponse.json(
      {
        error: "Failed to connect to TMDB API",
        details: error instanceof Error ? error.message : "Unknown error",
        hasApiKey: true,
        apiKeyValid: false,
      },
      { status: 500 },
    )
  }
}
