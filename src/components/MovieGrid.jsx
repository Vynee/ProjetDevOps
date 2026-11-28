import MovieCard from './MovieCard';
import { FilmIcon, HeartIcon } from './Icons';

export default function MovieGrid({
  movies,
  onSelectMovie,
  isWatchlisted,
  onToggleWatchlist,
  viewMode,
  searchQuery,
  onResetFilters
}) {
  if (movies.length === 0) {
    if (viewMode === 'watchlist') {
      return (
        <div className="empty-state">
          <div className="empty-icon-wrap">
            <HeartIcon className="empty-icon text-muted" />
          </div>
          <h3 className="empty-title">Your Watchlist is Empty</h3>
          <p className="empty-description">
            Explore movies from the catalog and click the heart icon on any movie to save it to your personal watchlist!
          </p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={onResetFilters}
          >
            Browse All Movies
          </button>
        </div>
      );
    }

    return (
      <div className="empty-state">
        <div className="empty-icon-wrap">
          <FilmIcon className="empty-icon text-muted" />
        </div>
        <h3 className="empty-title">No Movies Found</h3>
        <p className="empty-description">
          {searchQuery ? (
            <>We couldn't find any movies matching <strong>"{searchQuery}"</strong> with current filters.</>
          ) : (
            <>No movies match the selected genre or minimum rating filter.</>
          )}
        </p>
        <button
          type="button"
          className="btn btn-primary"
          onClick={onResetFilters}
        >
          Reset All Filters
        </button>
      </div>
    );
  }

  return (
    <section className="movies-grid-section">
      <div className="movies-grid">
        {movies.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            onSelectMovie={onSelectMovie}
            isWatchlisted={isWatchlisted}
            onToggleWatchlist={onToggleWatchlist}
          />
        ))}
      </div>
    </section>
  );
}

