import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, X, UtensilsCrossed } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import InteractiveCarousel from '../components/InteractiveCarousel';
import FoodCard from '../components/FoodCard';
import FoodDetailModal from '../components/FoodDetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  extractErrorMessage,
  getAllFoods,
  searchFoodsByName,
} from '../services/api';
import './ExploreFoodsPage.css';

const CATEGORY_OPTIONS = ['All', 'Fruits', 'Indian Dishes', 'Grains'];
const DIET_OPTIONS = ['All', 'Vegetarian', 'Non-Vegetarian'];

export default function ExploreFoodsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = searchParams.get('category');

  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searching, setSearching] = useState(false);
  const [error, setError] = useState('');

  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(
    CATEGORY_OPTIONS.includes(initialCategory) ? initialCategory : 'All'
  );
  const [activeDiet, setActiveDiet] = useState('All');
  const [selectedFood, setSelectedFood] = useState(null);

  const loadFoods = useCallback(async (queryText = '') => {
    const trimmed = queryText.trim();
    if (trimmed) setSearching(true);
    else setLoading(true);
    setError('');

    try {
      const data = trimmed ? await searchFoodsByName(trimmed) : await getAllFoods();
      setFoods(data);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load food items.'));
    } finally {
      setLoading(false);
      setSearching(false);
    }
  }, []);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    loadFoods(searchQuery);
  };

  const handleClearSearch = () => {
    setSearchQuery('');
    loadFoods('');
  };

  const handleCategoryClick = (cat) => {
    setActiveCategory(cat);
    if (cat === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: cat }, { replace: true });
    }
  };

  const filteredFoods = useMemo(() => {
    return foods.filter((item) => {
      const matchesCat = activeCategory === 'All' || item.category === activeCategory;
      const matchesDiet = activeDiet === 'All' || item.foodType === activeDiet;
      return matchesCat && matchesDiet;
    });
  }, [foods, activeCategory, activeDiet]);

  return (
    <DashboardLayout
      title="Explore Foods"
      subtitle="Search the Nutrify food library, inspect full nutrient profiles, and log portions to your journal."
    >
      <div className="explore-toolbar card">
        <form className="explore-search-form" onSubmit={handleSearchSubmit}>
          <div className="explore-search-input-wrap">
            <Search size={18} className="explore-search-icon" />
            <input
              type="text"
              className="form-input explore-search-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search foods by name (e.g. Paneer, Apple, Oats)..."
              aria-label="Search foods by name"
            />
            {searchQuery && (
              <button
                type="button"
                className="explore-search-clear"
                onClick={handleClearSearch}
                aria-label="Clear search"
              >
                <X size={16} />
              </button>
            )}
          </div>
          <button type="submit" className="btn btn-primary" disabled={searching}>
            {searching ? 'Searching...' : 'Search'}
          </button>
        </form>

        <div className="explore-filters-row">
          <div className="filter-group" role="group" aria-label="Filter by category">
            <span className="filter-group-label">Category:</span>
            {CATEGORY_OPTIONS.map((cat) => (
              <button
                key={cat}
                type="button"
                className={`filter-pill ${activeCategory === cat ? 'filter-pill-active' : ''}`}
                onClick={() => handleCategoryClick(cat)}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="filter-group" role="group" aria-label="Filter by food type">
            <span className="filter-group-label">Diet:</span>
            {DIET_OPTIONS.map((diet) => (
              <button
                key={diet}
                type="button"
                className={`filter-pill ${activeDiet === diet ? 'filter-pill-active-coral' : ''}`}
                onClick={() => setActiveDiet(diet)}
              >
                {diet}
              </button>
            ))}
          </div>
        </div>
      </div>

      {error && <div className="alert alert-error explore-alert">{error}</div>}

      {loading || searching ? (
        <LoadingSpinner label={searching ? 'Searching food database...' : 'Loading food database...'} />
      ) : filteredFoods.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No matching foods found"
          description="Try clearing your search query or switching category and dietary filters."
          actionLabel="Reset Filters"
          onAction={() => {
            setActiveCategory('All');
            setActiveDiet('All');
            handleClearSearch();
          }}
        />
      ) : (
        <>
          {filteredFoods.length > 2 && !searchQuery && (
            <section className="card explore-carousel-banner">
              <InteractiveCarousel
                items={filteredFoods.slice(0, 8)}
                badge="Chef & Nutritionist Picks"
                title="Featured Spotlight"
                subtitle="Auto-moving showcase of foods matching your active filters"
                cardWidth={286}
                gap={18}
                autoPlayInterval={3900}
                renderItem={(food) => (
                  <FoodCard
                    food={food}
                    onSelect={setSelectedFood}
                    onQuickAdd={setSelectedFood}
                  />
                )}
              />
            </section>
          )}

          <div className="explore-results-bar">
            <span>
              Showing <strong>{filteredFoods.length}</strong>{' '}
              {filteredFoods.length === 1 ? 'food item' : 'food items'}
            </span>
          </div>

          <div className="explore-grid">
            {filteredFoods.map((food) => (
              <FoodCard
                key={food._id}
                food={food}
                onSelect={setSelectedFood}
                onQuickAdd={setSelectedFood}
              />
            ))}
          </div>
        </>
      )}

      <FoodDetailModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAdded={() => loadFoods(searchQuery)}
      />
    </DashboardLayout>
  );
}
