import { FilmIcon, SearchIcon, HeartIcon, SparklesIcon, CloseIcon } from './Icons';

export default function Navbar({
  searchQuery,
  setSearchQuery,
  watchlistCount,
  onOpenWatchlist,
  onSurpriseMe,
  viewMode,
  setViewMode
}) {
  return (
    <header className="navbar">
      <div className="navbar-container">
        {/* Brand */}
        <div 
          className="brand" 
          onClick={() => {
            setViewMode('all');
            setSearchQuery('');
          }}
          role="button"
          tabIndex={0}
        >
          <div className="brand-icon">
            <FilmIcon className="icon-film" />
          </div>
          <div className="brand-text">
            <span className="brand-title">Cine<span className="brand-highlight">Scope</span></span>
            <span className="brand-subtitle">Movie Explorer</span>
          </div>
        </div>

        {/* Search input in header */}
        <div className="navbar-search">
          <SearchIcon className="search-icon" />
          <input
            type="text"
            placeholder="Search movie title, director, cast, or keywords..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="search-input"
          />
          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => setSearchQuery('')}
              title="Clear search"
            >
              <CloseIcon className="icon-xs" />
            </button>
          )}
        </div>

        {/* Actions */}
        <div className="navbar-actions">
          <button
            type="button"
            className="btn btn-surprise"
            onClick={onSurpriseMe}
            title="Pick a random movie for you"
          >
            <SparklesIcon className="icon-sm" />
            <span className="btn-text">Surprise Me</span>
          </button>

          <button
            type="button"
            className={`btn btn-watchlist ${viewMode === 'watchlist' ? 'active' : ''}`}
            onClick={onOpenWatchlist}
            title="View saved watchlist"
          >
            <HeartIcon className="icon-sm" filled={watchlistCount > 0} />
            <span className="btn-text">Watchlist</span>
            {watchlistCount > 0 && (
              <span className="badge-count">{watchlistCount}</span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}

