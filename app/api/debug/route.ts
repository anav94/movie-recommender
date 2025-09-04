import { NextResponse } from "next/server"

export async function GET() {
  console.log("=== COMPREHENSIVE DEBUG INFO ===")

  // Check both hardcoded and environment API keys
  const hardcodedApiKey = "f02dc63ebbb03b3b725dbba717f37dba"
  const envApiKey = process.env.TMDB_API_KEY
  
  console.log("Hardcoded API Key exists:", !!hardcodedApiKey)
  console.log("Hardcoded API Key length:", hardcodedApiKey?.length || 0)
  console.log("Environment API Key exists:", !!envApiKey)
  console.log("Environment API Key length:", envApiKey?.length || 0)
  console.log("NODE_ENV:", process.env.NODE_ENV)
  console.log("Next.js version:", process.env.npm_package_version)

  // Test basic fetch capability
  let fetchTest = "Not tested"
  try {
    const testResponse = await fetch("https://httpbin.org/json")
    fetchTest = testResponse.ok ? "Working" : `Failed: ${testResponse.status}`
  } catch (error) {
    fetchTest = `Error: ${error instanceof Error ? error.message : "Unknown"}`
  }

  // Test TMDB API directly
  let tmdbTest = "Not tested"
  try {
    const tmdbResponse = await fetch(`https://api.themoviedb.org/3/configuration?api_key=${hardcodedApiKey}`)
    tmdbTest = tmdbResponse.ok ? "Working" : `Failed: ${tmdbResponse.status}`
  } catch (error) {
    tmdbTest = `Error: ${error instanceof Error ? error.message : "Unknown"}`
  }

  return NextResponse.json({
    timestamp: new Date().toISOString(),
    hardcodedApiKey: {
      exists: !!hardcodedApiKey,
      length: hardcodedApiKey?.length || 0,
      preview: hardcodedApiKey ? `${hardcodedApiKey.substring(0, 8)}...` : "Not found",
    },
    environmentApiKey: {
      exists: !!envApiKey,
      length: envApiKey?.length || 0,
      preview: envApiKey ? `${envApiKey.substring(0, 8)}...` : "Not found",
    },
    environment: {
      nodeEnv: process.env.NODE_ENV,
      platform: process.platform,
      nodeVersion: process.version,
    },
    connectivity: {
      basicFetch: fetchTest,
      tmdbApi: tmdbTest,
    },
    routes: {
      currentPath: "/api/debug",
      method: "GET",
    }
  })
}
