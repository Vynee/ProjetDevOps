import { useState, useMemo, useEffect } from 'react';
import { MOVIES_DATA, GENRES_LIST } from './data/movies';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import FilterBar from './components/FilterBar';
import MovieGrid from './components/MovieGrid';
import MovieModal from './components/MovieModal';
import OnlineSearchSection from './components/OnlineSearchSection';
import './App.css';

const LOCAL_STORAGE_KEY = 'cinescope_user_watchlist_v1';
const CURRENT_YEAR = new Date().getFullYear();

function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGenre, setSelectedGenre] = useState('All');
  const [sortBy, setSortBy] = useState('rating-desc');
  const [minRating, setMinRating] = useState(0);
  const [viewMode, setViewMode] = useState('all'); // 'all' or 'watchlist'

  // Watchlist stored in LocalStorage
  const [watchlist, setWatchlist] = useState(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Active modal movie
  const [activeMovie, setActiveMovie] = useState(null);
  const [modalPlayTrailer, setModalPlayTrailer] = useState(false);

  // Sync watchlist to LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(watchlist));
    } catch (err) {
      console.error('Could not save watchlist to localStorage', err);
    }
  }, [watchlist]);

  // Check if a movie is watchlisted
  const isWatchlisted = (movieId) => {
    return watchlist.some((m) => m.id === movieId);
  };

  // Toggle watchlist
  const handleToggleWatchlist = (movie) => {
    setWatchlist((prev) => {
      if (prev.some((m) => m.id === movie.id)) {
        return prev.filter((m) => m.id !== movie.id);
      } else {
        return [...prev, movie];
      }
    });
  };

  // Select movie for modal
  const handleSelectMovie = (movie, playTrailer = false) => {
    setActiveMovie(movie);
    setModalPlayTrailer(playTrailer);
  };

  // Surprise Me handler
  const handleSurpriseMe = () => {
    const list = MOVIES_DATA;
    if (list.length > 0) {
      const randomIndex = Math.floor(Math.random() * list.length);
      handleSelectMovie(list[randomIndex], false);
    }
  };

  // Reset filters
  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedGenre('All');
    setMinRating(0);
    setSortBy('rating-desc');
    setViewMode('all');
  };

  // Filtered and Sorted Movies
  const filteredMovies = useMemo(() => {
    const sourceList = viewMode === 'watchlist' ? watchlist : MOVIES_DATA;

    return sourceList
      .filter((movie) => {
        // Genre filter
        if (selectedGenre !== 'All' && !movie.genres.includes(selectedGenre)) {
          return false;
        }

        // Min rating filter
        if (minRating > 0 && movie.rating < minRating) {
          return false;
        }

        // Search query filter (matches title, description, director, or cast)
        if (searchQuery.trim() !== '') {
          const q = searchQuery.toLowerCase().trim();
          const matchesTitle = movie.title.toLowerCase().includes(q);
          const matchesDesc = (movie.description || '').toLowerCase().includes(q) || (movie.shortDescription || '').toLowerCase().includes(q);
          const matchesDirector = (movie.director || '').toLowerCase().includes(q);
          const matchesCast = (movie.cast || []).some((actor) => actor.toLowerCase().includes(q));
          const matchesGenre = (movie.genres || []).some((genre) => genre.toLowerCase().includes(q));

          if (!matchesTitle && !matchesDesc && !matchesDirector && !matchesCast && !matchesGenre) {
            return false;
          }
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'rating-desc') return b.rating - a.rating;
        if (sortBy === 'year-desc') return b.year - a.year;
        if (sortBy === 'year-asc') return a.year - b.year;
        if (sortBy === 'title-asc') return a.title.localeCompare(b.title);
        return 0;
      });
  }, [viewMode, watchlist, selectedGenre, minRating, searchQuery, sortBy]);

  return (
    <div className="app-root">
      {/* Navigation */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        watchlistCount={watchlist.length}
        onOpenWatchlist={() => setViewMode(viewMode === 'watchlist' ? 'all' : 'watchlist')}
        onSurpriseMe={handleSurpriseMe}
        viewMode={viewMode}
        setViewMode={setViewMode}
      />

      <main className="main-content">
        {/* Hero Spotlight (Shown in 'all' view when not actively searching) */}
        {viewMode === 'all' && !searchQuery.trim() && (
          <HeroBanner
            movies={MOVIES_DATA}
            onSelectMovie={handleSelectMovie}
            isWatchlisted={isWatchlisted}
            onToggleWatchlist={handleToggleWatchlist}
          />
        )}

        {/* Catalog Section */}
        <div className="catalog-container">
          <div className="catalog-header">
            <div>
              <h2 className="catalog-title">
                {viewMode === 'watchlist' ? 'My Saved Watchlist' : 'Explore Movies & Stories'}
              </h2>
              <p className="catalog-subtitle">
                {viewMode === 'watchlist'
                  ? 'Your personally bookmarked movies with synopses and ratings'
                  : 'Discover cinematic masterpieces with complete descriptions and ratings'}
              </p>
            </div>
          </div>

          {/* Filter Bar */}
          <FilterBar
            genres={GENRES_LIST}
            selectedGenre={selectedGenre}
            onSelectGenre={setSelectedGenre}
            sortBy={sortBy}
            onSelectSort={setSortBy}
            minRating={minRating}
            onSelectMinRating={setMinRating}
            totalResults={filteredMovies.length}
            viewMode={viewMode}
            setViewMode={setViewMode}
          />

          {/* Movies Grid */}
          <MovieGrid
            movies={filteredMovies}
            onSelectMovie={handleSelectMovie}
            isWatchlisted={isWatchlisted}
            onToggleWatchlist={handleToggleWatchlist}
            viewMode={viewMode}
            searchQuery={searchQuery}
            onResetFilters={handleResetFilters}
          />

          {/* Online API Movie Finder (Expandable) */}
          <OnlineSearchSection
            onSelectMovie={handleSelectMovie}
            isWatchlisted={isWatchlisted}
            onToggleWatchlist={handleToggleWatchlist}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content">
          <div className="footer-brand">
            <span className="brand-title">Cine<span className="brand-highlight">Scope</span></span>
            <p>Your ultimate movie explorer and story directory.</p>
          </div>
          <div className="footer-meta">
            <p>© {CURRENT_YEAR} CineScope. Crafted with React & Vite.</p>
          </div>
        </div>
      </footer>

      {/* Detail & Trailer Modal */}
      {activeMovie && (
        <MovieModal
          movie={activeMovie}
          initialPlayTrailer={modalPlayTrailer}
          onClose={() => setActiveMovie(null)}
          isWatchlisted={isWatchlisted}
          onToggleWatchlist={handleToggleWatchlist}
        />
      )}
    </div>
  );
}

export default App;
