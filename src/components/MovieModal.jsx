import { useEffect, useState } from 'react';
import { CloseIcon, StarIcon, HeartIcon, ClockIcon, CalendarIcon, PlayIcon } from './Icons';

export default function MovieModal({
  movie,
  initialPlayTrailer = false,
  onClose,
  isWatchlisted,
  onToggleWatchlist
}) {
  const [showTrailer, setShowTrailer] = useState(initialPlayTrailer);
  const [imageError, setImageError] = useState(false);

  // Close modal on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    // Lock body scroll when modal is open
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'unset';
    };
  }, [onClose]);

  if (!movie) return null;

  const inWatchlist = isWatchlisted(movie.id);

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div 
        className="modal-container"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          className="modal-close-btn"
          onClick={onClose}
          aria-label="Close details"
        >
          <CloseIcon className="icon-md" />
        </button>

        {/* Modal Header / Media (Trailer or Backdrop) */}
        <div className="modal-media-header">
          {showTrailer && movie.trailerYoutubeId ? (
            <div className="modal-video-wrapper">
              <iframe
                title={`${movie.title} Trailer`}
                src={`https://www.youtube-nocookie.com/embed/${movie.trailerYoutubeId}?autoplay=1&rel=0`}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                className="modal-video-iframe"
              />
            </div>
          ) : (
            <div 
              className="modal-backdrop-image"
              style={{ backgroundImage: `url(${movie.backdrop})` }}
            >
              <div className="modal-media-gradient" />
              {movie.trailerYoutubeId && (
                <button
                  type="button"
                  className="modal-play-trailer-btn"
                  onClick={() => setShowTrailer(true)}
                >
                  <PlayIcon className="icon-play-large" />
                  <span>Play Official Trailer</span>
                </button>
              )}
            </div>
          )}
        </div>

        {/* Modal Main Body */}
        <div className="modal-body">
          <div className="modal-layout">
            {/* Left: Poster */}
            <div className="modal-poster-col">
              {!imageError ? (
                <img
                  src={movie.poster}
                  alt={movie.title}
                  className="modal-poster-img"
                  onError={() => setImageError(true)}
                />
              ) : (
                <div className="modal-poster-fallback">
                  <span>🎬</span>
                  <p>{movie.title}</p>
                </div>
              )}

              <button
                type="button"
                className={`btn modal-watchlist-btn ${inWatchlist ? 'active' : ''}`}
                onClick={() => onToggleWatchlist(movie)}
              >
                <HeartIcon className="icon-sm" filled={inWatchlist} />
                <span>{inWatchlist ? 'In Watchlist' : 'Add to Watchlist'}</span>
              </button>
            </div>

            {/* Right: Detailed Story & Info */}
            <div className="modal-info-col">
              <div className="modal-title-row">
                <h2 className="modal-title">{movie.title}</h2>
                <div className="modal-rating">
                  <StarIcon className="icon-star" />
                  <span className="rating-num">{movie.rating.toFixed(1)}</span>
                  <span className="rating-base">/10</span>
                </div>
              </div>

              {/* Meta tags */}
              <div className="modal-meta-row">
                <span className="meta-chip">
                  <CalendarIcon className="icon-xs" />
                  {movie.year}
                </span>
                <span className="meta-chip">
                  <ClockIcon className="icon-xs" />
                  {movie.duration}
                </span>
                <span className="meta-chip rated-tag">{movie.rated}</span>
                <div className="modal-genres">
                  {movie.genres.map((g) => (
                    <span key={g} className="genre-chip">{g}</span>
                  ))}
                </div>
              </div>

              {/* Movie Full Description / Plot */}
              <div className="modal-synopsis-section">
                <h4 className="section-heading">Detailed Storyline & Description</h4>
                <p className="modal-description-text">
                  {movie.description}
                </p>
              </div>

              {/* Cast & Crew Section */}
              <div className="modal-credits-section">
                <div className="credit-item">
                  <span className="credit-label">Director:</span>
                  <span className="credit-value">{movie.director}</span>
                </div>
                <div className="credit-item">
                  <span className="credit-label">Starring Cast:</span>
                  <div className="cast-chips">
                    {movie.cast.map((actor) => (
                      <span key={actor} className="cast-chip">{actor}</span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Switch back to Trailer button if video is closed */}
              {movie.trailerYoutubeId && !showTrailer && (
                <div className="modal-trailer-prompt">
                  <button
                    type="button"
                    className="btn btn-secondary-trailer"
                    onClick={() => setShowTrailer(true)}
                  >
                    <PlayIcon className="icon-xs" />
                    <span>Watch HD Trailer</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

