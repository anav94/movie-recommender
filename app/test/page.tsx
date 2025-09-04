"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"

export default function TestPage() {
  const [testResult, setTestResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  const testTMDBConnection = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/tmdb-test")
      const data = await response.json()
      setTestResult(data)
    } catch (error) {
      setTestResult({ error: `Network error: ${error}` })
    } finally {
      setLoading(false)
    }
  }

  const testSearch = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/movies/search?query=avatar")
      const data = await response.json()
      setTestResult(data)
    } catch (error) {
      setTestResult({ error: `Search test failed: ${error}` })
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">FlickPick Setup Test</h1>

        <div className="grid gap-4 mb-8">
          <Button onClick={testTMDBConnection} disabled={loading} className="bg-blue-600 hover:bg-blue-700">
            {loading ? "Testing..." : "Test TMDB Connection"}
          </Button>

          <Button onClick={testSearch} disabled={loading} className="bg-green-600 hover:bg-green-700">
            {loading ? "Testing..." : "Test Movie Search"}
          </Button>
        </div>

        {testResult && (
          <Card className="bg-black/40 border-white/10">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-white mb-4">Test Result:</h2>
              <pre className="text-gray-300 text-sm overflow-auto bg-gray-800 p-4 rounded">
                {JSON.stringify(testResult, null, 2)}
              </pre>
            </CardContent>
          </Card>
        )}

        <div className="mt-8">
          <Card className="bg-black/40 border-white/10">
            <CardContent className="p-6">
              <h2 className="text-xl font-bold text-white mb-4">Setup Checklist:</h2>
              <ul className="text-gray-300 space-y-2">
                <li>
                  ✅ Create <code className="bg-gray-800 px-2 py-1 rounded">.env.local</code> file in project root
                </li>
                <li>
                  ✅ Add <code className="bg-gray-800 px-2 py-1 rounded">TMDB_API_KEY=your_key_here</code> to .env.local
                </li>
                <li>✅ Restart development server after adding API key</li>
                <li>
                  ✅ Get API key from{" "}
                  <a
                    href="https://www.themoviedb.org/settings/api"
                    className="text-blue-400 hover:underline"
                    target="_blank"
                    rel="noreferrer"
                  >
                    TMDB Settings
                  </a>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
