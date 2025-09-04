"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import { CheckCircle, XCircle, AlertCircle, ExternalLink } from "lucide-react"

export default function SetupGuide() {
  const [debugInfo, setDebugInfo] = useState<any>(null)
  const [testResult, setTestResult] = useState<any>(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    // Load debug info on page load
    loadDebugInfo()
  }, [])

  const loadDebugInfo = async () => {
    try {
      const response = await fetch("/api/debug")
      const data = await response.json()
      setDebugInfo(data)
    } catch (error) {
      setDebugInfo({ error: "Failed to load debug info" })
    }
  }

  const testConnection = async () => {
    setLoading(true)
    try {
      const response = await fetch("/api/tmdb-test")
      const data = await response.json()
      setTestResult(data)
    } catch (error) {
      setTestResult({ error: `Connection test failed: ${error}` })
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (condition: boolean) => {
    return condition ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-white mb-8">FlickPick Setup Guide</h1>

        {/* Debug Information */}
        <Card className="bg-black/40 border-white/10 mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Current Setup Status
            </h2>

            {debugInfo ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  {getStatusIcon(debugInfo.hasApiKey)}
                  <span className="text-gray-300">API Key Found: {debugInfo.hasApiKey ? "Yes" : "No"}</span>
                </div>

                <div className="flex items-center gap-3">
                  {getStatusIcon(debugInfo.apiKeyLength === 32)}
                  <span className="text-gray-300">
                    API Key Length: {debugInfo.apiKeyLength} characters
                    {debugInfo.apiKeyLength !== 32 && debugInfo.apiKeyLength > 0 && " (should be 32)"}
                  </span>
                </div>

                {debugInfo.hasApiKey && (
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-400" />
                    <span className="text-gray-300">API Key Preview: {debugInfo.apiKeyPreview}</span>
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-blue-400" />
                  <span className="text-gray-300">Environment: {debugInfo.nodeEnv}</span>
                </div>
              </div>
            ) : (
              <p className="text-gray-400">Loading debug information...</p>
            )}
          </CardContent>
        </Card>

        {/* Step-by-Step Setup */}
        <Card className="bg-black/40 border-white/10 mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-white mb-4">Step-by-Step Setup</h2>

            <div className="space-y-6">
              {/* Step 1 */}
              <div className="border-l-4 border-blue-500 pl-4">
                <h3 className="text-lg font-semibold text-white mb-2">Step 1: Get TMDB API Key</h3>
                <ol className="text-gray-300 space-y-2 list-decimal list-inside">
                  <li>
                    Go to{" "}
                    <a
                      href="https://www.themoviedb.org/signup"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      TMDB Signup <ExternalLink className="w-3 h-3" />
                    </a>{" "}
                    and create a free account
                  </li>
                  <li>Verify your email address</li>
                  <li>
                    Go to{" "}
                    <a
                      href="https://www.themoviedb.org/settings/api"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      API Settings <ExternalLink className="w-3 h-3" />
                    </a>
                  </li>
                  <li>Click "Create" and choose "Developer"</li>
                  <li>Fill out the form (you can use "Personal" for type)</li>
                  <li>Copy your API Key (32 characters long)</li>
                </ol>
              </div>

              {/* Step 2 */}
              <div className="border-l-4 border-green-500 pl-4">
                <h3 className="text-lg font-semibold text-white mb-2">Step 2: Create .env.local File</h3>
                <div className="text-gray-300 space-y-2">
                  <p>
                    In your project root folder (same level as package.json), create a file named{" "}
                    <code className="bg-gray-800 px-2 py-1 rounded">.env.local</code>
                  </p>
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <code className="text-green-400">TMDB_API_KEY=your_32_character_api_key_here</code>
                  </div>
                  <p className="text-sm text-gray-400">
                    ⚠️ Replace "your_32_character_api_key_here" with your actual API key
                  </p>
                </div>
              </div>

              {/* Step 3 */}
              <div className="border-l-4 border-yellow-500 pl-4">
                <h3 className="text-lg font-semibold text-white mb-2">Step 3: Restart Development Server</h3>
                <div className="text-gray-300 space-y-2">
                  <p>After creating the .env.local file:</p>
                  <ol className="list-decimal list-inside space-y-1">
                    <li>Stop your development server (Ctrl+C or Cmd+C)</li>
                    <li>
                      Run <code className="bg-gray-800 px-2 py-1 rounded">npm run dev</code> again
                    </li>
                    <li>Wait for the server to start</li>
                  </ol>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Test Connection */}
        <Card className="bg-black/40 border-white/10 mb-8">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-white mb-4">Test Your Setup</h2>

            <Button onClick={testConnection} disabled={loading} className="bg-blue-600 hover:bg-blue-700 mb-4">
              {loading ? "Testing..." : "Test TMDB Connection"}
            </Button>

            {testResult && (
              <div className="mt-4">
                <h3 className="text-lg font-semibold text-white mb-2">Test Result:</h3>
                <div className="bg-gray-800 p-4 rounded-lg overflow-auto">
                  <pre className="text-sm text-gray-300">{JSON.stringify(testResult, null, 2)}</pre>
                </div>

                {testResult.success ? (
                  <div className="mt-4 p-4 bg-green-900/30 border border-green-500/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-green-400" />
                      <span className="text-green-300 font-semibold">Success! Your TMDB API is working correctly.</span>
                    </div>
                    <p className="text-green-200 mt-2">
                      You can now go back to the main app and start searching for movies!
                    </p>
                  </div>
                ) : (
                  <div className="mt-4 p-4 bg-red-900/30 border border-red-500/30 rounded-lg">
                    <div className="flex items-center gap-2">
                      <XCircle className="w-5 h-5 text-red-400" />
                      <span className="text-red-300 font-semibold">Connection Failed</span>
                    </div>
                    <p className="text-red-200 mt-2">
                      Please check the steps above and make sure your API key is correct.
                    </p>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Common Issues */}
        <Card className="bg-black/40 border-white/10">
          <CardContent className="p-6">
            <h2 className="text-xl font-bold text-white mb-4">Common Issues & Solutions</h2>

            <div className="space-y-4">
              <div>
                <h3 className="text-lg font-semibold text-yellow-400 mb-2">❌ "API key not configured"</h3>
                <p className="text-gray-300">
                  Make sure your .env.local file exists and contains{" "}
                  <code className="bg-gray-800 px-2 py-1 rounded">TMDB_API_KEY=your_key</code>
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-yellow-400 mb-2">❌ "Invalid API key"</h3>
                <p className="text-gray-300">
                  Double-check your API key is exactly 32 characters and copied correctly from TMDB.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-yellow-400 mb-2">❌ "Failed to connect"</h3>
                <p className="text-gray-300">
                  Restart your development server after adding the API key. Environment variables only load on server
                  start.
                </p>
              </div>

              <div>
                <h3 className="text-lg font-semibold text-yellow-400 mb-2">❌ File location issues</h3>
                <p className="text-gray-300">
                  Make sure .env.local is in the same folder as package.json, not in a subfolder.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="text-center mt-8">
          <Button onClick={() => (window.location.href = "/")} className="bg-gray-700 hover:bg-gray-600">
            Back to Main App
          </Button>
        </div>
      </div>
    </div>
  )
}
