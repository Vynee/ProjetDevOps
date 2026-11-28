import { useState } from 'react';
import { StarIcon, HeartIcon, ClockIcon, CalendarIcon, InfoIcon, PlayIcon } from './Icons';

export default function MovieCard({
  movie,
  onSelectMovie,
  isWatchlisted,
  onToggleWatchlist
}) {
  const [imageError, setImageError] = useState(false);
  const [expandedDesc, setExpandedDesc] = useState(false);
  const inWatchlist = isWatchlisted(movie.id);

  // Fallback poster background if image fails
  const fallbackPoster = (
    <div className="poster-fallback">
      <div className="fallback-inner">
        <span className="fallback-icon">🎬</span>
        <span className="fallback-title">{movie.title}</span>
        <span className="fallback-year">{movie.year}</span>
      </div>
    </div>
  );

  return (
    <article className="movie-card">
      {/* Poster area */}
      <div className="card-media">
        {!imageError ? (
          <img
            src={movie.poster}
            alt={`${movie.title} poster`}
            loading="lazy"
            className="movie-poster"
            onError={() => setImageError(true)}
          />
        ) : (
          fallbackPoster
        )}

        {/* Rating chip top left */}
        <div className="card-rating-badge">
          <StarIcon className="icon-xs" />
          <span>{movie.rating.toFixed(1)}</span>
        </div>

        {/* Watchlist toggle button top right */}
        <button
          type="button"
          className={`card-bookmark-btn ${inWatchlist ? 'active' : ''}`}
          onClick={(e) => {
            e.stopPropagation();
            onToggleWatchlist(movie);
          }}
          title={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
          aria-label={inWatchlist ? "Remove from watchlist" : "Add to watchlist"}
        >
          <HeartIcon className="icon-sm" filled={inWatchlist} />
        </button>

        {/* Quick trailer play hover overlay */}
        <div 
          className="card-media-overlay"
          onClick={() => onSelectMovie(movie, true)}
        >
          <span className="play-circle">
            <PlayIcon className="icon-play" />
          </span>
          <span className="overlay-text">Watch Trailer</span>
        </div>
      </div>

      {/* Card Info Content */}
      <div className="card-body">
        {/* Year, Duration, Rating badge */}
        <div className="card-meta">
          <span className="meta-item">
            <CalendarIcon className="icon-xs" />
            {movie.year}
          </span>
          <span className="meta-item">
            <ClockIcon className="icon-xs" />
            {movie.duration}
          </span>
          <span className="rated-pill">{movie.rated}</span>
        </div>

        {/* Movie Title */}
        <h3 
          className="card-title"
          onClick={() => onSelectMovie(movie, false)}
          title={movie.title}
        >
          {movie.title}
        </h3>

        {/* Genres */}
        <div className="card-genres">
          {movie.genres.slice(0, 3).map((genre) => (
            <span key={genre} className="genre-tag">
              {genre}
            </span>
          ))}
        </div>

        {/* Movie Description Section */}
        <div className="card-description-box">
          <span className="description-label">Synopsis:</span>
          <p className={`card-description ${expandedDesc ? 'expanded' : 'clamped'}`}>
            {expandedDesc ? movie.description : movie.shortDescription}
          </p>
          <button
            type="button"
            className="desc-toggle-btn"
            onClick={(e) => {
              e.stopPropagation();
              setExpandedDesc(!expandedDesc);
            }}
          >
            {expandedDesc ? 'Show Less ▲' : 'Read Full Synopsis ▼'}
          </button>
        </div>

        {/* Card Footer Actions */}
        <div className="card-footer">
          <button
            type="button"
            className="btn btn-card-details"
            onClick={() => onSelectMovie(movie, false)}
          >
            <InfoIcon className="icon-xs" />
            <span>Full Details & Cast</span>
          </button>
        </div>
      </div>
    </article>
  );
}

