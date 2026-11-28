import { useState } from 'react';
import { SearchIcon, StarIcon, HeartIcon, InfoIcon, CloseIcon } from './Icons';

export default function OnlineSearchSection({
  onSelectMovie,
  isWatchlisted,
  onToggleWatchlist
}) {
  const [onlineQuery, setOnlineQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  const handleSearch = async (e) => {
    e?.preventDefault();
    const query = onlineQuery.trim();
    if (!query) return;

    setLoading(true);
    setError('');

    try {
      // OMDb public key demonstration
      const res = await fetch(`https://www.omdbapi.com/?apikey=trilogy&s=${encodeURIComponent(query)}&type=movie`);
      const data = await res.json();

      if (data.Response === 'True') {
        // Fetch detailed plot for the top 6 movies
        const detailedMovies = await Promise.all(
          data.Search.slice(0, 8).map(async (item) => {
            try {
              const detailRes = await fetch(`https://www.omdbapi.com/?apikey=trilogy&i=${item.imdbID}&plot=full`);
              const detail = await detailRes.json();
              return {
                id: item.imdbID,
                title: item.Title,
                year: parseInt(item.Year) || 2020,
                rating: parseFloat(detail.imdbRating) || 7.0,
                duration: detail.Runtime || 'N/A',
                rated: detail.Rated || 'PG-13',
                genres: detail.Genre ? detail.Genre.split(', ') : ['Cinema'],
                poster: (item.Poster && item.Poster !== 'N/A') ? item.Poster : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80',
                backdrop: (item.Poster && item.Poster !== 'N/A') ? item.Poster : 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=1280&q=80',
                shortDescription: detail.Plot !== 'N/A' ? (detail.Plot.length > 150 ? detail.Plot.slice(0, 150) + '...' : detail.Plot) : 'No synopsis available for this title.',
                description: detail.Plot !== 'N/A' ? detail.Plot : 'No detailed synopsis available.',
                director: detail.Director || 'Unknown',
                cast: detail.Actors ? detail.Actors.split(', ') : ['Various Artists'],
                trailerYoutubeId: null
              };
            } catch {
              return {
                id: item.imdbID,
                title: item.Title,
                year: parseInt(item.Year) || 2020,
                rating: 7.0,
                duration: 'N/A',
                rated: 'PG',
                genres: ['Film'],
                poster: item.Poster !== 'N/A' ? item.Poster : 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80',
                backdrop: item.Poster !== 'N/A' ? item.Poster : 'https://images.unsplash.com/photo-1518676590629-3dcbd9c5a5c9?w=1280&q=80',
                shortDescription: 'Discover this movie and its story.',
                description: 'Explore the full story and details for ' + item.Title + '.',
                director: 'Unknown',
                cast: [],
                trailerYoutubeId: null
              };
            }
          })
        );
        setResults(detailedMovies);
      } else {
        setError(data.Error || 'No movies found with this name.');
        setResults([]);
      }
    } catch {
      setError('Could not connect to online movie database. Check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="global-search-banner">
      <div className="global-search-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="global-header-left">
          <span className="global-badge">Live API Search</span>
          <h4>Looking for a specific movie outside the curated list?</h4>
        </div>
        <button type="button" className="btn btn-toggle-global">
          {isOpen ? 'Collapse Search ▲' : 'Search Any Movie in the World ▼'}
        </button>
      </div>

      {isOpen && (
        <div className="global-search-body">
          <form onSubmit={handleSearch} className="global-form">
            <div className="global-input-wrapper">
              <SearchIcon className="icon-search-global" />
              <input
                type="text"
                placeholder="Type any movie title (e.g. Titanic, Star Wars, Gladiator, Barbie)..."
                value={onlineQuery}
                onChange={(e) => setOnlineQuery(e.target.value)}
                className="global-input"
              />
              {onlineQuery && (
                <button
                  type="button"
                  className="search-clear-btn"
                  onClick={() => setOnlineQuery('')}
                >
                  <CloseIcon className="icon-xs" />
                </button>
              )}
            </div>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Searching...' : 'Search Worldwide'}
            </button>
          </form>

          {loading && (
            <div className="global-loading">
              <div className="spinner"></div>
              <span>Fetching live descriptions & posters from global film database...</span>
            </div>
          )}

          {error && <div className="global-error">{error}</div>}

          {results.length > 0 && (
            <div className="global-results-grid">
              {results.map((movie) => {
                const inWatchlist = isWatchlisted(movie.id);
                return (
                  <div key={movie.id} className="global-card">
                    <img
                      src={movie.poster}
                      alt={movie.title}
                      className="global-card-poster"
                      onError={(e) => {
                        e.target.src = 'https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?w=500&q=80';
                      }}
                    />
                    <div className="global-card-info">
                      <div className="global-card-top">
                        <span className="global-year">{movie.year}</span>
                        <span className="global-rating">
                          <StarIcon className="icon-xs" /> {movie.rating}
                        </span>
                      </div>
                      <h4 className="global-title">{movie.title}</h4>
                      <p className="global-desc">{movie.shortDescription}</p>

                      <div className="global-actions">
                        <button
                          type="button"
                          className="btn btn-xs btn-details"
                          onClick={() => onSelectMovie(movie, false)}
                        >
                          <InfoIcon className="icon-xs" /> View Details
                        </button>
                        <button
                          type="button"
                          className={`btn btn-xs btn-icon ${inWatchlist ? 'active' : ''}`}
                          onClick={() => onToggleWatchlist(movie)}
                          title={inWatchlist ? "Remove" : "Add to Watchlist"}
                        >
                          <HeartIcon className="icon-xs" filled={inWatchlist} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

