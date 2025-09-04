"use client"

import { useState, useRef, useEffect } from "react"
import { Search, Star, Calendar, Clock, DollarSign, ArrowLeft, ExternalLink } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"

interface Movie {
  id: number
  title: string
  overview: string
  poster_path: string
  backdrop_path: string
  release_date: string
  vote_average: number
  vote_count: number
  genre_ids: number[]
  runtime?: number
  budget?: number
  revenue?: number
  cast?: string[]
}

interface MovieDetails extends Movie {
  genres: { id: number; name: string }[]
  runtime: number
  budget: number
  revenue: number
  credits: {
    cast: { id: number; name: string; character: string; profile_path: string }[]
  }
  "watch/providers"?: {
    results: {
      US?: {
        flatrate?: { provider_name: string; logo_path: string }[]
        rent?: { provider_name: string; logo_path: string }[]
        buy?: { provider_name: string; logo_path: string }[]
      }
    }
  }
  external_ids?: {
    imdb_id: string
  }
  reviews?: {
    results: Array<{
      author: string
      content: string
      created_at: string
      author_details: {
        rating: number
      }
    }>
  }
}

interface ActorDetails {
  id: number
  name: string
  biography: string
  birthday: string
  place_of_birth: string
  profile_path: string
  known_for_department: string
}

const GENRE_MAP: { [key: number]: string } = {
  28: "Action",
  12: "Adventure",
  16: "Animation",
  35: "Comedy",
  80: "Crime",
  99: "Documentary",
  18: "Drama",
  10751: "Family",
  14: "Fantasy",
  36: "History",
  27: "Horror",
  10402: "Music",
  9648: "Mystery",
  10749: "Romance",
  878: "Science Fiction",
  10770: "TV Movie",
  53: "Thriller",
  10752: "War",
  37: "Western",
}

type ViewMode = "search" | "movie" | "actor" | "genre"

export default function MovieRecommender() {
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedMovie, setSelectedMovie] = useState<MovieDetails | null>(null)
  const [recommendations, setRecommendations] = useState<Movie[]>([])
  const [searchResults, setSearchResults] = useState<Movie[]>([])
  const [suggestions, setSuggestions] = useState<Movie[]>([])
  const [showSuggestions, setShowSuggestions] = useState(false)
  const [loading, setLoading] = useState(false)
  const topRef = useRef<HTMLDivElement>(null)
  const [filteredMovies, setFilteredMovies] = useState<Movie[]>([])
  const [selectedActor, setSelectedActor] = useState<ActorDetails | null>(null)
  const [selectedGenre, setSelectedGenre] = useState<{ id: number; name: string } | null>(null)
  const [viewMode, setViewMode] = useState<ViewMode>("search")
  const [watchHistory, setWatchHistory] = useState<number[]>([])
  const searchInputRef = useRef<HTMLInputElement>(null)

  const scrollToTop = () => {
    topRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  // Debounced search for suggestions
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchQuery.trim() && searchQuery.length > 2 && viewMode === "search") {
        fetchSuggestions(searchQuery)
      } else {
        setSuggestions([])
        setShowSuggestions(false)
      }
    }, 300)

    return () => clearTimeout(timer)
  }, [searchQuery, viewMode])

  const fetchSuggestions = async (query: string) => {
    try {
      const response = await fetch(`/api/search/movies?query=${encodeURIComponent(query)}`)
      if (response.ok) {
        const data = await response.json()
        setSuggestions(data.results?.slice(0, 5) || [])
        setShowSuggestions(true)
      }
    } catch (error) {
      console.error("Error fetching suggestions:", error)
    }
  }

  const selectSuggestion = (movie: Movie) => {
    setSearchQuery(movie.title)
    setShowSuggestions(false)
    getMovieDetails(movie.id)
  }

  const searchMovies = async (query: string) => {
    if (!query.trim()) return

    setLoading(true)
    setShowSuggestions(false)
    try {
      console.log(`Searching for: ${query}`)
      const response = await fetch(`/api/search/movies?query=${encodeURIComponent(query)}`)

      if (!response.ok) {
        console.error("Search failed:", response.status, response.statusText)

        // Handle different error types
        if (response.status === 401) {
          alert("API key error. Please check your TMDB_API_KEY configuration")
          return
        } else if (response.status === 404) {
          alert("API endpoint not found. Please check your setup.")
          return
        } else if (response.status >= 500) {
          alert("Server error. Please try again later.")
          return
        }

        // Try to get error details
        try {
          const errorData = await response.json()
          alert(`Search failed: ${errorData.error || `HTTP ${response.status}`}`)
        } catch {
          alert(`Search failed: HTTP ${response.status} - ${response.statusText}`)
        }
        return
      }

      const data = await response.json()
      console.log(`Found ${data.results?.length || 0} movies`)
      setSearchResults(data.results || [])

      if (data.results?.length === 0) {
        alert("No movies found. Try a different search term.")
      }
    } catch (error) {
      console.error("Network error searching movies:", error)
      alert(`Network error: ${error instanceof Error ? error.message : "Please check your internet connection"}`)
    } finally {
      setLoading(false)
    }
  }

  const getMovieDetails = async (movieId: number) => {
    setLoading(true)
    setShowSuggestions(false)
    try {
      console.log(`Fetching movie details for ID: ${movieId}`)
      const response = await fetch(`/api/movies/${movieId}`)

      if (!response.ok) {
        console.error("Failed to get movie details:", response.status, response.statusText)

        // Handle different error types
        if (response.status === 401) {
          alert("API key error. Please check your TMDB_API_KEY configuration")
          return
        } else if (response.status === 404) {
          alert("Movie not found. This movie may not exist in the database.")
          return
        } else if (response.status >= 500) {
          alert("Server error. Please try again later.")
          return
        }

        // Try to get error details
        try {
          const errorData = await response.json()
          alert(`Failed to get movie details: ${errorData.error || `HTTP ${response.status}`}`)
        } catch {
          alert(`Failed to get movie details: HTTP ${response.status} - ${response.statusText}`)
        }
        return
      }

      const movieDetails = await response.json()
      console.log(`Successfully fetched movie: ${movieDetails.title}`)
      setSelectedMovie(movieDetails)
      setViewMode("movie")

      // Add to watch history for better recommendations
      setWatchHistory((prev) => {
        const newHistory = [movieId, ...prev.filter((id) => id !== movieId)].slice(0, 20)
        return newHistory
      })

      // Get recommendations with better error handling
      try {
        console.log("Fetching recommendations...")
        const recResponse = await fetch(`/api/movies/${movieId}/recommendations`)

        if (recResponse.ok) {
          const recData = await recResponse.json()
          setRecommendations(recData.results || [])
          console.log(`Got ${recData.results?.length || 0} recommendations`)
        } else {
          console.warn("Recommendations failed, but movie details loaded successfully")
          setRecommendations([])
        }
      } catch (recError) {
        console.warn("Recommendations failed:", recError)
        setRecommendations([])
      }

      scrollToTop()
    } catch (error) {
      console.error("Network error getting movie details:", error)
      alert(`Network error: ${error instanceof Error ? error.message : "Please check your internet connection"}`)
    } finally {
      setLoading(false)
    }
  }

  const backToSearch = () => {
    setSelectedMovie(null)
    setRecommendations([])
    setFilteredMovies([])
    setSelectedActor(null)
    setSelectedGenre(null)
    setViewMode("search")
    setShowSuggestions(false)
    scrollToTop()
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount)
  }

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60)
    const mins = minutes % 60
    return `${hours}h ${mins}m`
  }

  const searchByGenre = async (genreId: number, genreName: string) => {
    setLoading(true)
    setShowSuggestions(false)
    try {
      const response = await fetch(`/api/movies/genre/${genreId}`)
      if (response.ok) {
        const data = await response.json()
        setFilteredMovies(data.results || [])
        setSelectedGenre({ id: genreId, name: genreName })
        setViewMode("genre")
        setSelectedMovie(null)
        setRecommendations([])
        scrollToTop()
      }
    } catch (error) {
      console.error("Error searching by genre:", error)
    } finally {
      setLoading(false)
    }
  }

  const searchByActor = async (actorId: number, actorName: string) => {
    setLoading(true)
    setShowSuggestions(false)
    try {
      // Get actor details
      const actorResponse = await fetch(`/api/actors/${actorId}`)
      const moviesResponse = await fetch(`/api/movies/actor/${actorId}`)

      if (actorResponse.ok && moviesResponse.ok) {
        const actorData = await actorResponse.json()
        const moviesData = await moviesResponse.json()

        setSelectedActor(actorData)
        setFilteredMovies(moviesData.results || [])
        setViewMode("actor")
        setSelectedMovie(null)
        setRecommendations([])
        scrollToTop()
      }
    } catch (error) {
      console.error("Error searching by actor:", error)
    } finally {
      setLoading(false)
    }
  }

  const getStreamingPlatforms = (watchProviders: any) => {
    const usProviders = watchProviders?.results?.US
    if (!usProviders) return null

    const platforms = [...(usProviders.flatrate || []), ...(usProviders.rent || []), ...(usProviders.buy || [])]

    return platforms.length > 0 ? platforms : null
  }

  const renderMovieGrid = (movies: Movie[], title: string) => (
    <div className="mb-8">
      <h2 className="text-2xl font-bold text-white mb-4">{title}</h2>
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {movies.map((movie) => (
          <Card
            key={movie.id}
            className="bg-black/40 border-white/10 cursor-pointer hover:bg-gray-800/60 transition-colors"
            onClick={() => getMovieDetails(movie.id)}
          >
            <CardContent className="p-2">
              <img
                src={
                  movie.poster_path
                    ? `https://image.tmdb.org/t/p/w300${movie.poster_path}`
                    : "/placeholder.svg?height=400&width=300"
                }
                alt={movie.title}
                className="w-full h-48 object-cover rounded mb-2"
              />
              <h3 className="text-white text-sm font-medium truncate">{movie.title}</h3>
              <p className="text-gray-400 text-xs">
                {movie.release_date ? new Date(movie.release_date).getFullYear() : "N/A"}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )

  return (
    <div className="min-h-screen bg-gradient-to-br from-black via-gray-900 to-gray-800">
      <div ref={topRef} className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8 relative">
          <h1 className="text-4xl font-bold text-white mb-2">FlickPick</h1>
          <p className="text-gray-300">Discover your next favorite movie with AI-powered recommendations</p>

          {/* Back button */}
          {viewMode !== "search" && (
            <Button
              onClick={backToSearch}
              variant="outline"
              className="absolute right-0 top-0 text-white border-white/20 hover:bg-white/10 flex items-center gap-2 bg-transparent"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Search
            </Button>
          )}
        </div>

        {/* Search - Only show in search mode */}
        {viewMode === "search" && (
          <div className="max-w-2xl mx-auto mb-8 relative">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                ref={searchInputRef}
                type="text"
                placeholder="Search for a movie..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === "Enter") {
                    searchMovies(searchQuery)
                  }
                }}
                onFocus={() => {
                  if (suggestions.length > 0) {
                    setShowSuggestions(true)
                  }
                }}
                onBlur={() => {
                  // Delay hiding suggestions to allow clicking
                  setTimeout(() => setShowSuggestions(false), 200)
                }}
                className="pl-10 pr-4 py-3 text-lg bg-black/30 border-white/20 text-white placeholder-gray-400"
              />
              <Button
                onClick={() => searchMovies(searchQuery)}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gray-700 hover:bg-gray-600"
                disabled={loading}
              >
                {loading ? "Searching..." : "Search"}
              </Button>
            </div>

            {/* Suggestions Dropdown */}
            {showSuggestions && suggestions.length > 0 && (
              <div className="absolute top-full left-0 right-0 mt-1 bg-black/90 border border-white/20 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
                {suggestions.map((movie) => (
                  <div
                    key={movie.id}
                    className="flex items-center gap-3 p-3 hover:bg-gray-800/60 cursor-pointer border-b border-white/10 last:border-b-0"
                    onClick={() => selectSuggestion(movie)}
                  >
                    <img
                      src={
                        movie.poster_path
                          ? `https://image.tmdb.org/t/p/w92${movie.poster_path}`
                          : "/placeholder.svg?height=60&width=40"
                      }
                      alt={movie.title}
                      className="w-10 h-15 object-cover rounded"
                    />
                    <div className="flex-1 min-w-0">
                      <h4 className="text-white text-sm font-medium truncate">{movie.title}</h4>
                      <p className="text-gray-400 text-xs">
                        {movie.release_date ? new Date(movie.release_date).getFullYear() : "N/A"}
                      </p>
                      {movie.vote_average > 0 && (
                        <div className="flex items-center gap-1 mt-1">
                          <Star className="w-3 h-3 text-yellow-400 fill-current" />
                          <span className="text-gray-300 text-xs">{movie.vote_average.toFixed(1)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Search Results */}
        {viewMode === "search" && searchResults.length > 0 && renderMovieGrid(searchResults, "Search Results")}

        {/* Actor View */}
        {viewMode === "actor" && selectedActor && (
          <div className="mb-8">
            <Card className="bg-black/40 border-white/10 mb-6">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-4 gap-6">
                  <div>
                    <img
                      src={
                        selectedActor.profile_path
                          ? `https://image.tmdb.org/t/p/w500${selectedActor.profile_path}`
                          : "/placeholder.svg?height=500&width=500"
                      }
                      alt={selectedActor.name}
                      className="w-full rounded-lg shadow-lg"
                    />
                  </div>
                  <div className="md:col-span-3">
                    <h1 className="text-3xl font-bold text-white mb-2">{selectedActor.name}</h1>
                    <p className="text-gray-300 mb-4">{selectedActor.known_for_department}</p>
                    {selectedActor.birthday && (
                      <p className="text-gray-400 mb-2">
                        Born: {new Date(selectedActor.birthday).toLocaleDateString()}
                      </p>
                    )}
                    {selectedActor.place_of_birth && (
                      <p className="text-gray-400 mb-4">Place of Birth: {selectedActor.place_of_birth}</p>
                    )}
                    <p className="text-gray-300 leading-relaxed">{selectedActor.biography}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
            {renderMovieGrid(filteredMovies, `Movies featuring ${selectedActor.name}`)}
          </div>
        )}

        {/* Genre View */}
        {viewMode === "genre" && selectedGenre && renderMovieGrid(filteredMovies, `${selectedGenre.name} Movies`)}

        {/* Selected Movie Details */}
        {viewMode === "movie" && selectedMovie && (
          <div className="mb-8">
            <Card className="bg-black/40 border-white/10 mb-8">
              <CardContent className="p-6">
                <div className="grid md:grid-cols-3 gap-6">
                  {/* Poster */}
                  <div>
                    <img
                      src={
                        selectedMovie.poster_path
                          ? `https://image.tmdb.org/t/p/w500${selectedMovie.poster_path}`
                          : "/placeholder.svg?height=750&width=500"
                      }
                      alt={selectedMovie.title}
                      className="w-full rounded-lg shadow-lg"
                    />
                  </div>

                  {/* Movie Info */}
                  <div className="md:col-span-2">
                    <h1 className="text-3xl font-bold text-white mb-2">{selectedMovie.title}</h1>

                    {/* Genres - Make clickable */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {selectedMovie.genres?.map((genre) => (
                        <Badge
                          key={genre.id}
                          variant="secondary"
                          className="bg-gray-700 text-white cursor-pointer hover:bg-gray-600 transition-colors"
                          onClick={() => searchByGenre(genre.id, genre.name)}
                        >
                          {genre.name}
                        </Badge>
                      ))}
                    </div>

                    {/* Rating and Year */}
                    <div className="flex items-center gap-4 mb-4 text-gray-300">
                      <div className="flex items-center gap-1">
                        <Star className="w-5 h-5 text-yellow-400 fill-current" />
                        <span>{selectedMovie.vote_average.toFixed(1)}/10</span>
                        <span className="text-sm">({selectedMovie.vote_count} votes)</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Calendar className="w-5 h-5" />
                        <span>
                          {selectedMovie.release_date ? new Date(selectedMovie.release_date).getFullYear() : "N/A"}
                        </span>
                      </div>
                      {selectedMovie.runtime > 0 && (
                        <div className="flex items-center gap-1">
                          <Clock className="w-5 h-5" />
                          <span>{formatRuntime(selectedMovie.runtime)}</span>
                        </div>
                      )}
                    </div>

                    {/* External Reviews */}
                    <div className="mb-6">
                      <h3 className="text-lg font-semibold text-white mb-3">Reviews & Ratings</h3>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {selectedMovie.external_ids?.imdb_id && (
                          <a
                            href={`https://www.imdb.com/title/${selectedMovie.external_ids.imdb_id}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center gap-2 p-3 bg-yellow-600/20 rounded-lg hover:bg-yellow-600/30 transition-colors"
                          >
                            <ExternalLink className="w-4 h-4 text-yellow-400" />
                            <span className="text-white text-sm">IMDb</span>
                          </a>
                        )}
                        <a
                          href={`https://www.rottentomatoes.com/search?search=${encodeURIComponent(selectedMovie.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-red-600/20 rounded-lg hover:bg-red-600/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-red-400" />
                          <span className="text-white text-sm">Rotten Tomatoes</span>
                        </a>
                        <a
                          href={`https://www.google.com/search?q=${encodeURIComponent(selectedMovie.title + " movie review")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-blue-600/20 rounded-lg hover:bg-blue-600/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-blue-400" />
                          <span className="text-white text-sm">Google Reviews</span>
                        </a>
                        <a
                          href={`https://www.metacritic.com/search/${encodeURIComponent(selectedMovie.title)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 p-3 bg-green-600/20 rounded-lg hover:bg-green-600/30 transition-colors"
                        >
                          <ExternalLink className="w-4 h-4 text-green-400" />
                          <span className="text-white text-sm">Metacritic</span>
                        </a>
                      </div>
                    </div>

                    {/* Streaming Platforms */}
                    {getStreamingPlatforms(selectedMovie["watch/providers"]) && (
                      <div className="mb-6">
                        <h3 className="text-lg font-semibold text-white mb-3">Watch Now</h3>
                        <div className="flex flex-wrap gap-3">
                          {getStreamingPlatforms(selectedMovie["watch/providers"])
                            ?.slice(0, 6)
                            .map((provider, index) => (
                              <div key={index} className="flex items-center gap-2 p-2 bg-gray-700/50 rounded-lg">
                                <img
                                  src={`https://image.tmdb.org/t/p/w45${provider.logo_path}`}
                                  alt={provider.provider_name}
                                  className="w-6 h-6 rounded"
                                />
                                <span className="text-white text-sm">{provider.provider_name}</span>
                              </div>
                            ))}
                        </div>
                      </div>
                    )}

                    {/* Overview */}
                    <p className="text-gray-300 mb-6 leading-relaxed">{selectedMovie.overview}</p>

                    {/* Additional Info */}
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      {selectedMovie.budget > 0 && (
                        <div className="flex items-center gap-2 text-gray-300">
                          <DollarSign className="w-4 h-4" />
                          <span>Budget: {formatCurrency(selectedMovie.budget)}</span>
                        </div>
                      )}
                      {selectedMovie.revenue > 0 && (
                        <div className="flex items-center gap-2 text-gray-300">
                          <DollarSign className="w-4 h-4" />
                          <span>Revenue: {formatCurrency(selectedMovie.revenue)}</span>
                        </div>
                      )}
                    </div>

                    {/* Cast - Improved spacing and clickable */}
                    {selectedMovie.credits?.cast && (
                      <div className="mt-6">
                        <h3 className="text-xl font-semibold text-white mb-3">Cast</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4">
                          {selectedMovie.credits.cast.slice(0, 5).map((actor, index) => (
                            <div
                              key={index}
                              className="text-center flex flex-col items-center cursor-pointer hover:opacity-80 transition-opacity"
                              onClick={() => searchByActor(actor.id, actor.name)}
                            >
                              <img
                                src={
                                  actor.profile_path
                                    ? `https://image.tmdb.org/t/p/w185${actor.profile_path}`
                                    : "/placeholder.svg?height=185&width=185"
                                }
                                alt={actor.name}
                                className="w-16 h-16 rounded-full object-cover mb-2"
                              />
                              <p className="text-white text-xs font-medium line-clamp-1 w-full hover:text-gray-300">
                                {actor.name}
                              </p>
                              <p className="text-gray-400 text-xs line-clamp-1 w-full">{actor.character}</p>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Recommendations */}
        {recommendations.length > 0 && renderMovieGrid(recommendations, "Recommended Movies")}

        {/* Loading State */}
        {loading && (
          <div className="text-center py-8">
            <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
            <p className="text-white mt-2">Loading...</p>
          </div>
        )}

        {/* TMDB Attribution - Moved to bottom */}
        <div className="text-center py-8 border-t border-white/10 mt-12">
          <div className="flex items-center justify-center gap-2 text-gray-400 text-sm">
            <span>Powered by</span>
            <a
              href="https://www.themoviedb.org/"
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-400 hover:text-blue-300 transition-colors"
            >
              The Movie Database (TMDB)
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
