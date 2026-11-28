import { FilterIcon } from './Icons';

export default function FilterBar({
  genres,
  selectedGenre,
  onSelectGenre,
  sortBy,
  onSelectSort,
  minRating,
  onSelectMinRating,
  totalResults,
  viewMode,
  setViewMode
}) {
  return (
    <div className="filter-bar-container">
      {/* Top row: Tab Switcher & Sort Controls */}
      <div className="filter-top-row">
        <div className="filter-tabs">
          <button
            type="button"
            className={`tab-btn ${viewMode === 'all' ? 'active' : ''}`}
            onClick={() => setViewMode('all')}
          >
            All Movies
          </button>
          <button
            type="button"
            className={`tab-btn ${viewMode === 'watchlist' ? 'active' : ''}`}
            onClick={() => setViewMode('watchlist')}
          >
            Watchlist
          </button>
        </div>

        <div className="filter-controls-right">
          {/* Rating filter */}
          <div className="select-wrapper">
            <span className="select-label">Min Rating:</span>
            <select
              value={minRating}
              onChange={(e) => onSelectMinRating(Number(e.target.value))}
              className="custom-select"
            >
              <option value={0}>Any Rating</option>
              <option value={8.0}>⭐ 8.0 & Above</option>
              <option value={8.5}>⭐ 8.5 & Above</option>
              <option value={8.8}>⭐ 8.8 & Above</option>
            </select>
          </div>

          {/* Sort selector */}
          <div className="select-wrapper">
            <span className="select-label">Sort By:</span>
            <select
              value={sortBy}
              onChange={(e) => onSelectSort(e.target.value)}
              className="custom-select"
            >
              <option value="rating-desc">Rating: High to Low</option>
              <option value="year-desc">Year: Newest First</option>
              <option value="year-asc">Year: Oldest First</option>
              <option value="title-asc">Title: A to Z</option>
            </select>
          </div>
        </div>
      </div>

      {/* Genre Pills */}
      <div className="genre-scroll-wrapper">
        <div className="genre-pills">
          <div className="genre-label">
            <FilterIcon className="icon-xs" />
            <span>Genre:</span>
          </div>
          {genres.map((genre) => (
            <button
              key={genre}
              type="button"
              className={`genre-btn ${selectedGenre === genre ? 'active' : ''}`}
              onClick={() => onSelectGenre(genre)}
            >
              {genre}
            </button>
          ))}
        </div>
      </div>

      {/* Results summary counter */}
      <div className="results-summary">
        <span>Found <strong>{totalResults}</strong> {totalResults === 1 ? 'movie' : 'movies'}</span>
        {selectedGenre !== 'All' && (
          <span className="active-tag">
            Genre: <em>{selectedGenre}</em>
            <button type="button" onClick={() => onSelectGenre('All')}>×</button>
          </span>
        )}
        {minRating > 0 && (
          <span className="active-tag">
            Rating: <em>≥ {minRating}</em>
            <button type="button" onClick={() => onSelectMinRating(0)}>×</button>
          </span>
        )}
      </div>
    </div>
  );
}

