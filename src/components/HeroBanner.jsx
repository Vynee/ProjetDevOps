import { useState, useEffect } from 'react';
import { StarIcon, PlayIcon, InfoIcon, HeartIcon, ClockIcon, CalendarIcon } from './Icons';

export default function HeroBanner({
  movies,
  onSelectMovie,
  isWatchlisted,
  onToggleWatchlist
}) {
  const featuredMovies = movies.filter((m) => m.featured || m.rating >= 8.8);
  const [currentIndex, setCurrentIndex] = useState(0);

  // Auto rotate banner every 8 seconds if not interacted
  useEffect(() => {
    if (featuredMovies.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % featuredMovies.length);
    }, 8000);
    return () => clearInterval(interval);
  }, [featuredMovies.length]);

  if (!featuredMovies.length) return null;

  const currentMovie = featuredMovies[currentIndex] || featuredMovies[0];
  const inWatchlist = isWatchlisted(currentMovie.id);

  return (
    <section className="hero-banner">
      {/* Background Backdrop with Gradient Overlays */}
      <div 
        className="hero-backdrop"
        style={{ backgroundImage: `url(${currentMovie.backdrop})` }}
      >
        <div className="hero-overlay-radial" />
        <div className="hero-overlay-bottom" />
      </div>

      <div className="hero-content-wrapper">
        <div className="hero-content">
          {/* Spotlight tag & quick indicators */}
          <div className="hero-meta-top">
            <span className="hero-badge">Featured Spotlight</span>
            <div className="hero-rating">
              <StarIcon className="icon-star" />
              <span className="rating-score">{currentMovie.rating.toFixed(1)}</span>
              <span className="rating-max">/10</span>
            </div>
          </div>

          <h1 className="hero-title">{currentMovie.title}</h1>

          {/* Quick info badges */}
          <div className="hero-tags">
            <span className="tag-item">
              <CalendarIcon className="icon-xs" />
              {currentMovie.year}
            </span>
            <span className="tag-item">
              <ClockIcon className="icon-xs" />
              {currentMovie.duration}
            </span>
            <span className="tag-rated">{currentMovie.rated}</span>
            <div className="hero-genres">
              {currentMovie.genres.map((genre) => (
                <span key={genre} className="genre-pill">
                  {genre}
                </span>
              ))}
            </div>
          </div>

          {/* Movie Description */}
          <p className="hero-description">
            {currentMovie.description}
          </p>

          {/* CTAs */}
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSelectMovie(currentMovie, true)}
            >
              <PlayIcon className="icon-sm" />
              <span>Watch Trailer</span>
            </button>

            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => onSelectMovie(currentMovie, false)}
            >
              <InfoIcon className="icon-sm" />
              <span>Full Details</span>
            </button>

            <button
              type="button"
              className={`btn btn-icon ${inWatchlist ? 'active' : ''}`}
              onClick={() => onToggleWatchlist(currentMovie)}
              title={inWatchlist ? "Remove from Watchlist" : "Save to Watchlist"}
            >
              <HeartIcon className="icon-sm" filled={inWatchlist} />
            </button>
          </div>

          {/* Slide dots for featured movies */}
          {featuredMovies.length > 1 && (
            <div className="hero-dots">
              {featuredMovies.map((movie, idx) => (
                <button
                  key={movie.id}
                  type="button"
                  aria-label={`Go to ${movie.title}`}
                  className={`dot ${idx === currentIndex ? 'active' : ''}`}
                  onClick={() => setCurrentIndex(idx)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

