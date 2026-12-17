
import { useEffect, useState } from 'react';
import { Search, Clock3, X, Trash2 } from 'lucide-react';

const HISTORY_KEY = 'apiconnect-search-history';
const MAX_HISTORY = 8;

function readHistory() {
  try {
    const saved = JSON.parse(localStorage.getItem(HISTORY_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch {
    return [];
  }
}

function SearchBar({ onSearch, loading }) {
  const [city, setCity] = useState('');
  const [history, setHistory] = useState(readHistory);
  const [focused, setFocused] = useState(false);

  const saveHistory = (cityName) => {
    const updated = [
      cityName,
      ...history.filter(
        item => item.toLowerCase() !== cityName.toLowerCase()
      )
    ].slice(0, MAX_HISTORY);

    setHistory(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const handleSearch = async (cityName) => {
    const trimmedCity = cityName.trim();

    if (!trimmedCity || loading) return;

    try {
      const succeeded = await onSearch(trimmedCity);

      if (succeeded === true) {
        saveHistory(trimmedCity);
        setCity('');
        setFocused(false);
      }
    } catch {
      // The parent handles and displays search errors.
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    handleSearch(city);
  };

  const removeHistoryItem = (cityName) => {
    const updated = history.filter(
      item => item.toLowerCase() !== cityName.toLowerCase()
    );

    setHistory(updated);
    localStorage.setItem(HISTORY_KEY, JSON.stringify(updated));
  };

  const clearHistory = () => {
    setHistory([]);
    localStorage.removeItem(HISTORY_KEY);
  };

  useEffect(() => {
    const handleHistoryCleared = () => {
      setHistory([]);
    };

    window.addEventListener(
      'apiconnect-history-cleared',
      handleHistoryCleared
    );

    return () => {
      window.removeEventListener(
        'apiconnect-history-cleared',
        handleHistoryCleared
      );
    };
  }, []);

  return (
    <div className="search-bar-wrapper">
      <form className="search-bar" onSubmit={handleSubmit}>
        <Search size={20} />

        <input
          type="text"
          placeholder="Search any city..."
          value={city}
          onChange={event => setCity(event.target.value)}
          onFocus={() => setFocused(true)}
          autoComplete="off"
          aria-label="Search for a city"
        />

        {city && (
          <button
            type="button"
            className="search-clear-input"
            onClick={() => setCity('')}
            aria-label="Clear search input"
          >
            <X size={16} />
          </button>
        )}

        <button
          type="submit"
          disabled={loading || !city.trim()}
        >
          {loading ? 'Searching...' : 'Search'}
        </button>
      </form>

      {focused && history.length > 0 && (
        <div className="search-history">
          <div className="search-history-header">
            <span>
              <Clock3 size={14} />
              Recent searches
            </span>

            <button
              type="button"
              onClick={clearHistory}
              aria-label="Clear search history"
            >
              <Trash2 size={14} />
              Clear all
            </button>
          </div>

          {history.map(cityName => (
            <div className="search-history-item" key={cityName}>
              <button
                type="button"
                className="search-history-city"
                disabled={loading}
                onClick={() => handleSearch(cityName)}
              >
                <Clock3 size={15} />
                {cityName}
              </button>

              <button
                type="button"
                className="search-history-remove"
                onClick={() => removeHistoryItem(cityName)}
                aria-label={`Remove ${cityName} from search history`}
              >
                <X size={15} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default SearchBar;
