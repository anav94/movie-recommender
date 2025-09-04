"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, AlertCircle, RefreshCw } from 'lucide-react'

export default function DiagnosticPage() {
  const [diagnostics, setDiagnostics] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const runDiagnostics = async () => {
    setLoading(true)
    setError(null)
    
    try {
      console.log("Starting diagnostics...")
      
      // Test 1: Basic page load
      const pageLoadTest = {
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
        protocol: window.location.protocol,
      }

      // Test 2: Debug API
      let debugResult = null
      try {
        const debugResponse = await fetch("/api/debug")
        if (debugResponse.ok) {
          debugResult = await debugResponse.json()
        } else {
          debugResult = { error: `HTTP ${debugResponse.status}: ${debugResponse.statusText}` }
        }
      } catch (err) {
        debugResult = { error: `Network error: ${err instanceof Error ? err.message : "Unknown"}` }
      }

      // Test 3: TMDB Test API
      let tmdbTestResult = null
      try {
        const tmdbResponse = await fetch("/api/tmdb-test")
        if (tmdbResponse.ok) {
          tmdbTestResult = await tmdbResponse.json()
        } else {
          tmdbTestResult = { error: `HTTP ${tmdbResponse.status}: ${tmdbResponse.statusText}` }
        }
      } catch (err) {
        tmdbTestResult = { error: `Network error: ${err instanceof Error ? err.message : "Unknown"}` }
      }

      // Test 4: Search API
      let searchTestResult = null
      try {
        const searchResponse = await fetch("/api/search/movies?query=test")
        if (searchResponse.ok) {
          const searchData = await searchResponse.json()
          searchTestResult = { 
            success: true, 
            resultCount: searchData.results?.length || 0,
            hasResults: (searchData.results?.length || 0) > 0
          }
        } else {
          searchTestResult = { error: `HTTP ${searchResponse.status}: ${searchResponse.statusText}` }
        }
      } catch (err) {
        searchTestResult = { error: `Network error: ${err instanceof Error ? err.message : "Unknown"}` }
      }

      setDiagnostics({
        pageLoad: pageLoadTest,
        debugApi: debugResult,
        tmdbTest: tmdbTestResult,
        searchTest: searchTestResult,
        timestamp: new Date().toISOString(),
      })

    } catch (err) {
      setError(err instanceof Error ? err.message : "Unknown error occurred")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    runDiagnostics()
  }, [])

  const getStatusIcon = (condition: boolean | null) => {
    if (condition === null) return <AlertCircle className="w-5 h-5 text-yellow-400" />
    return condition ? <CheckCircle className="w-5 h-5 text-green-400" /> : <XCircle className="w-5 h-5 text-red-400" />
  }

  const getStatusColor = (condition: boolean | null) => {
    if (condition === null) return "text-yellow-400"
    return condition ? "text-green-400" : "text-red-400"
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">FlickPick Diagnostics</h1>
          <Button 
            onClick={runDiagnostics} 
            disabled={loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                Running...
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4 mr-2" />
                Run Diagnostics
              </>
            )}
          </Button>
        </div>

        {error && (
          <Card className="bg-red-900/30 border-red-500/30 mb-8">
            <CardContent className="p-6">
              <div className="flex items-center gap-2">
                <XCircle className="w-5 h-5 text-red-400" />
                <span className="text-red-300 font-semibold">Diagnostic Error</span>
              </div>
              <p className="text-red-200 mt-2">{error}</p>
            </CardContent>
          </Card>
        )}

        {diagnostics && (
          <div className="grid gap-6">
            {/* Page Load Test */}
            <Card className="bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {getStatusIcon(true)}
                  Page Load Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-gray-400">URL:</span>
                    <span className="text-white ml-2">{diagnostics.pageLoad.url}</span>
                  </div>
                  <div>
                    <span className="text-gray-400">Protocol:</span>
                    <span className="text-white ml-2">{diagnostics.pageLoad.protocol}</span>
                  </div>
                  <div className="col-span-2">
                    <span className="text-gray-400">User Agent:</span>
                    <span className="text-white ml-2 text-xs">{diagnostics.pageLoad.userAgent}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Debug API Test */}
            <Card className="bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {getStatusIcon(!diagnostics.debugApi?.error)}
                  Debug API Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagnostics.debugApi?.error ? (
                  <div className="text-red-300">
                    <strong>Error:</strong> {diagnostics.debugApi.error}
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnostics.debugApi?.hardcodedApiKey?.exists)}
                      <span className={getStatusColor(diagnostics.debugApi?.hardcodedApiKey?.exists)}>
                        Hardcoded API Key: {diagnostics.debugApi?.hardcodedApiKey?.exists ? 'Found' : 'Missing'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnostics.debugApi?.connectivity?.tmdbApi === 'Working')}
                      <span className={getStatusColor(diagnostics.debugApi?.connectivity?.tmdbApi === 'Working')}>
                        TMDB Connectivity: {diagnostics.debugApi?.connectivity?.tmdbApi}
                      </span>
                    </div>
                    <div className="text-gray-400">
                      Environment: {diagnostics.debugApi?.environment?.nodeEnv}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* TMDB Test */}
            <Card className="bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {getStatusIcon(diagnostics.tmdbTest?.success)}
                  TMDB API Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagnostics.tmdbTest?.error ? (
                  <div className="text-red-300">
                    <strong>Error:</strong> {diagnostics.tmdbTest.error}
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnostics.tmdbTest?.success)}
                      <span className={getStatusColor(diagnostics.tmdbTest?.success)}>
                        API Connection: {diagnostics.tmdbTest?.success ? 'Working' : 'Failed'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnostics.tmdbTest?.searchWorking)}
                      <span className={getStatusColor(diagnostics.tmdbTest?.searchWorking)}>
                        Search Function: {diagnostics.tmdbTest?.searchWorking ? 'Working' : 'Failed'}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Search Test */}
            <Card className="bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  {getStatusIcon(diagnostics.searchTest?.success)}
                  Search API Test
                </CardTitle>
              </CardHeader>
              <CardContent>
                {diagnostics.searchTest?.error ? (
                  <div className="text-red-300">
                    <strong>Error:</strong> {diagnostics.searchTest.error}
                  </div>
                ) : (
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center gap-2">
                      {getStatusIcon(diagnostics.searchTest?.success)}
                      <span className={getStatusColor(diagnostics.searchTest?.success)}>
                        Search Endpoint: {diagnostics.searchTest?.success ? 'Working' : 'Failed'}
                      </span>
                    </div>
                    <div className="text-gray-400">
                      Test Results Found: {diagnostics.searchTest?.resultCount || 0}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Raw Data */}
            <Card className="bg-black/40 border-white/10">
              <CardHeader>
                <CardTitle className="text-white">Raw Diagnostic Data</CardTitle>
              </CardHeader>
              <CardContent>
                <pre className="text-gray-300 text-xs overflow-auto bg-gray-800 p-4 rounded max-h-96">
                  {JSON.stringify(diagnostics, null, 2)}
                </pre>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Quick Actions */}
        <Card className="bg-black/40 border-white/10 mt-8">
          <CardHeader>
            <CardTitle className="text-white">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                onClick={() => window.location.href = '/'}
                className="bg-gray-700 hover:bg-gray-600"
              >
                Main App
              </Button>
              <Button 
                onClick={() => window.location.href = '/setup-guide'}
                className="bg-gray-700 hover:bg-gray-600"
              >
                Setup Guide
              </Button>
              <Button 
                onClick={() => window.location.href = '/test'}
                className="bg-gray-700 hover:bg-gray-600"
              >
                Test Page
              </Button>
              <Button 
                onClick={() => window.open('/api/debug', '_blank')}
                className="bg-gray-700 hover:bg-gray-600"
              >
                Debug API
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
