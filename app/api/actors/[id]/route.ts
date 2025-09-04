import { type NextRequest, NextResponse } from "next/server"

// Hardcoded API key for functionality
const TMDB_API_KEY = "f02dc63ebbb03b3b725dbba717f37dba"
const TMDB_BASE_URL = "https://api.themoviedb.org/3"

export async function GET(request: NextRequest, { params }: { params: { id: string } }) {
  const actorId = params.id

  try {
    console.log(`Fetching actor details for ID: ${actorId}`)

    const response = await fetch(`${TMDB_BASE_URL}/person/${actorId}?api_key=${TMDB_API_KEY}&language=en-US`, {
      headers: {
        Accept: "application/json",
      },
    })

    if (!response.ok) {
      console.error(`Actor API response not ok: ${response.status} ${response.statusText}`)
      throw new Error(`Failed to fetch actor details: ${response.status}`)
    }

    const data = await response.json()
    console.log(`Successfully fetched actor: ${data.name}`)

    return NextResponse.json(data)
  } catch (error) {
    console.error("Error fetching actor details:", error)
    return NextResponse.json(
      { error: "Failed to fetch actor details", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 },
    )
  }
}
