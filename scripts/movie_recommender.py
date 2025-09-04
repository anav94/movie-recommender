import pandas as pd
import numpy as np
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import requests
import json
import time

class MovieRecommender:
    def __init__(self, api_key):
        self.api_key = api_key
        self.base_url = "https://api.themoviedb.org/3"
        self.movies_df = None
        self.tfidf_matrix = None
        self.cosine_sim = None
        
    def fetch_popular_movies(self, pages=20):
        """Fetch popular movies from TMDB API"""
        movies = []
        
        for page in range(1, pages + 1):
            url = f"{self.base_url}/movie/popular"
            params = {
                'api_key': self.api_key,
                'page': page,
                'language': 'en-US'
            }
            
            try:
                response = requests.get(url, params=params)
                response.raise_for_status()
                data = response.json()
                movies.extend(data['results'])
                time.sleep(0.1)  # Rate limiting
                print(f"Fetched page {page}/{pages}")
            except Exception as e:
                print(f"Error fetching page {page}: {e}")
                continue
                
        return movies
    
    def get_movie_details(self, movie_id):
        """Get detailed movie information including cast"""
        try:
            # Get movie details
            movie_url = f"{self.base_url}/movie/{movie_id}"
            credits_url = f"{self.base_url}/movie/{movie_id}/credits"
            
            movie_params = {'api_key': self.api_key, 'language': 'en-US'}
            
            movie_response = requests.get(movie_url, params=movie_params)
            credits_response = requests.get(credits_url, params=movie_params)
            
            movie_data = movie_response.json()
            credits_data = credits_response.json()
            
            # Extract cast (top 5 actors)
            cast = [actor['name'] for actor in credits_data.get('cast', [])[:5]]
            
            return {
                'cast': cast,
                'runtime': movie_data.get('runtime', 0),
                'budget': movie_data.get('budget', 0),
                'revenue': movie_data.get('revenue', 0),
                'vote_average': movie_data.get('vote_average', 0),
                'vote_count': movie_data.get('vote_count', 0)
            }
        except Exception as e:
            print(f"Error getting details for movie {movie_id}: {e}")
            return {
                'cast': [],
                'runtime': 0,
                'budget': 0,
                'revenue': 0,
                'vote_average': 0,
                'vote_count': 0
            }
    
    def prepare_dataset(self):
        """Fetch and prepare the movie dataset"""
        print("Fetching movies from TMDB...")
        movies = self.fetch_popular_movies(pages=20)  # Get ~400 movies
        
        # Convert to DataFrame
        df = pd.DataFrame(movies)
        
        # Get detailed information for each movie
        print("Fetching detailed movie information...")
        detailed_info = []
        
        for idx, movie in df.iterrows():
            details = self.get_movie_details(movie['id'])
            detailed_info.append(details)
            if idx % 50 == 0:
                print(f"Processed {idx}/{len(df)} movies")
            time.sleep(0.1)  # Rate limiting
        
        # Add detailed info to DataFrame
        details_df = pd.DataFrame(detailed_info)
        df = pd.concat([df, details_df], axis=1)
        
        # Clean and prepare features
        df['genres'] = df['genre_ids'].apply(self.map_genre_ids)
        df['cast_str'] = df['cast'].apply(lambda x: ' '.join(x) if isinstance(x, list) else '')
        df['overview'] = df['overview'].fillna('')
        
        # Create combined features for similarity calculation
        df['combined_features'] = (
            df['genres'] + ' ' + 
            df['cast_str'] + ' ' + 
            df['overview']
        )
        
        self.movies_df = df
        print(f"Dataset prepared with {len(df)} movies")
        
        return df
    
    def map_genre_ids(self, genre_ids):
        """Map genre IDs to genre names"""
        genre_map = {
            28: 'Action', 12: 'Adventure', 16: 'Animation', 35: 'Comedy',
            80: 'Crime', 99: 'Documentary', 18: 'Drama', 10751: 'Family',
            14: 'Fantasy', 36: 'History', 27: 'Horror', 10402: 'Music',
            9648: 'Mystery', 10749: 'Romance', 878: 'Science Fiction',
            10770: 'TV Movie', 53: 'Thriller', 10752: 'War', 37: 'Western'
        }
        
        if isinstance(genre_ids, list):
            return ' '.join([genre_map.get(gid, '') for gid in genre_ids])
        return ''
    
    def build_similarity_matrix(self):
        """Build TF-IDF matrix and cosine similarity matrix"""
        print("Building similarity matrix...")
        
        # Create TF-IDF matrix
        tfidf = TfidfVectorizer(
            max_features=5000,
            stop_words='english',
            ngram_range=(1, 2)
        )
        
        self.tfidf_matrix = tfidf.fit_transform(self.movies_df['combined_features'])
        
        # Calculate cosine similarity
        self.cosine_sim = cosine_similarity(self.tfidf_matrix, self.tfidf_matrix)
        
        print("Similarity matrix built successfully!")
    
    def get_recommendations(self, movie_title, num_recommendations=10):
        """Get movie recommendations based on title"""
        # Find the movie in the dataset
        movie_matches = self.movies_df[
            self.movies_df['title'].str.contains(movie_title, case=False, na=False)
        ]
        
        if movie_matches.empty:
            return None, "Movie not found in dataset"
        
        # Get the index of the first match
        movie_idx = movie_matches.index[0]
        movie_info = self.movies_df.iloc[movie_idx]
        
        # Get similarity scores
        sim_scores = list(enumerate(self.cosine_sim[movie_idx]))
        sim_scores = sorted(sim_scores, key=lambda x: x[1], reverse=True)
        
        # Get top recommendations (excluding the movie itself)
        movie_indices = [i[0] for i in sim_scores[1:num_recommendations+1]]
        
        recommendations = self.movies_df.iloc[movie_indices]
        
        return movie_info, recommendations
    
    def save_dataset(self, filename='movie_dataset.json'):
        """Save the processed dataset"""
        if self.movies_df is not None:
            self.movies_df.to_json(filename, orient='records')
            print(f"Dataset saved to {filename}")

# Example usage
if __name__ == "__main__":
    # You would need to set your TMDB API key
    API_KEY = "your_tmdb_api_key_here"  # Replace with actual API key
    
    recommender = MovieRecommender(API_KEY)
    
    # Prepare dataset
    df = recommender.prepare_dataset()
    
    # Build similarity matrix
    recommender.build_similarity_matrix()
    
    # Save dataset for later use
    recommender.save_dataset()
    
    # Test recommendations
    movie_info, recommendations = recommender.get_recommendations("The Dark Knight")
    
    if recommendations is not None:
        print(f"\nRecommendations for '{movie_info['title']}':")
        for idx, movie in recommendations.iterrows():
            print(f"- {movie['title']} ({movie['release_date'][:4] if movie['release_date'] else 'N/A'})")
    else:
        print("Movie not found!")
