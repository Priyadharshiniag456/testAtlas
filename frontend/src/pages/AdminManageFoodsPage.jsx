import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, PlusCircle, Eye, UtensilsCrossed } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import FoodImage from '../components/FoodImage';
import FoodDetailModal from '../components/FoodDetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { extractErrorMessage, getAllFoods } from '../services/api';
import './AdminPages.css';

export default function AdminManageFoodsPage() {
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [selectedFood, setSelectedFood] = useState(null);

  const loadFoods = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getAllFoods();
      setFoods(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to fetch foods catalog.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return foods.filter((f) => {
      const matchesCat = categoryFilter === 'All' || f.category === categoryFilter;
      const matchesQuery = !q || f.name?.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [foods, query, categoryFilter]);

  return (
    <DashboardLayout
      variant="admin"
      title="Manage Foods"
      subtitle="Inspect all nutritional records currently stored in your food database."
      actions={
        <Link to="/admin/add-food" className="btn btn-primary btn-sm">
          <PlusCircle size={17} />
          Add New Food
        </Link>
      }
    >
      <div className="card admin-toolbar">
        <div className="admin-search-box">
          <Search size={17} />
          <input
            type="text"
            className="form-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter catalog by food name..."
            aria-label="Filter foods by name"
          />
        </div>

        <div className="admin-filter-pills">
          {['All', 'Fruits', 'Indian Dishes', 'Grains'].map((cat) => (
            <button
              key={cat}
              type="button"
              className={`filter-pill ${categoryFilter === cat ? 'filter-pill-active' : ''}`}
              onClick={() => setCategoryFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {error && <div className="alert alert-error admin-alert">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading food management table..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={UtensilsCrossed}
          title="No foods match your filter"
          description="Try clearing your search input or selecting All categories."
          actionLabel="Reset Filters"
          onAction={() => {
            setQuery('');
            setCategoryFilter('All');
          }}
        />
      ) : (
        <div className="card admin-panel">
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Food Item</th>
                  <th>Category</th>
                  <th>Food Type</th>
                  <th>Serving</th>
                  <th>Calories</th>
                  <th>Protein</th>
                  <th>Carbs</th>
                  <th>Fats</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((food) => (
                  <tr key={food._id}>
                    <td>
                      <div className="admin-food-cell">
                        <FoodImage src={food.image} alt={food.name} className="admin-food-thumb" />
                        <span>{food.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-category">{food.category}</span>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          food.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'
                        }`}
                      >
                        {food.foodType}
                      </span>
                    </td>
                    <td>
                      {food.servingSize} ({food.servingUnit})
                    </td>
                    <td className="admin-cal-cell">{food.calories} kcal</td>
                    <td>{food.protein}g</td>
                    <td>{food.carbs}g</td>
                    <td>{food.fats}g</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedFood(food)}
                      >
                        <Eye size={14} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <FoodDetailModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAdded={loadFoods}
      />
    </DashboardLayout>
  );
}
