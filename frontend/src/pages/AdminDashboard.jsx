import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  UtensilsCrossed,
  Leaf,
  Drumstick,
  Layers,
  PlusCircle,
  ArrowRight,
  Eye,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import NutritionCard from '../components/NutritionCard';
import NutritionChart from '../components/NutritionChart';
import InteractiveCarousel from '../components/InteractiveCarousel';
import FoodCard from '../components/FoodCard';
import FoodImage from '../components/FoodImage';
import FoodDetailModal from '../components/FoodDetailModal';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { extractErrorMessage, getAllFoods } from '../services/api';
import './AdminPages.css';

const CATEGORY_BAR_COLORS = ['#A84874', '#E99A2C', '#219184'];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedFood, setSelectedFood] = useState(null);

  const loadFoods = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const list = await getAllFoods();
      setFoods(list);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load foods for admin overview.'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFoods();
  }, [loadFoods]);

  const stats = useMemo(() => {
    const categories = {
      Fruits: 0,
      'Indian Dishes': 0,
      Grains: 0,
    };
    let veg = 0;
    let nonVeg = 0;

    for (const f of foods) {
      if (f.category in categories) categories[f.category] += 1;
      if (f.foodType === 'Vegetarian') veg += 1;
      else if (f.foodType === 'Non-Vegetarian') nonVeg += 1;
    }

    return {
      total: foods.length,
      veg,
      nonVeg,
      categoryChart: Object.entries(categories).map(([label, count]) => ({
        label,
        calories: count,
      })),
      dietChart: [
        { name: 'Vegetarian', value: veg },
        { name: 'Non-Vegetarian', value: nonVeg },
      ].filter((d) => d.value > 0),
    };
  }, [foods]);

  return (
    <DashboardLayout
      variant="admin"
      title="Admin Nutrition Console"
      subtitle="Overview of the MongoDB food catalog, category distribution, and dietary balance."
      actions={
        <Link to="/admin/add-food" className="btn btn-primary btn-sm">
          <PlusCircle size={17} />
          Add Food
        </Link>
      }
    >
      {error && <div className="alert alert-error admin-alert">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading admin food catalog..." fullScreen />
      ) : (
        <div className="admin-stack">
          <div className="admin-kpi-grid">
            <NutritionCard
              label="Total Food Items"
              value={stats.total}
              unit="items"
              icon={UtensilsCrossed}
              accent="forest"
              subtitle="Stored in MongoDB foods collection"
            />
            <NutritionCard
              label="Categories"
              value={3}
              unit="groups"
              icon={Layers}
              accent="amber"
              subtitle="Fruits • Indian Dishes • Grains"
            />
            <NutritionCard
              label="Vegetarian"
              value={stats.veg}
              unit="foods"
              icon={Leaf}
              accent="teal"
              subtitle={
                stats.total ? `${Math.round((stats.veg / stats.total) * 100)}% of catalog` : '0% of catalog'
              }
            />
            <NutritionCard
              label="Non-Vegetarian"
              value={stats.nonVeg}
              unit="foods"
              icon={Drumstick}
              accent="coral"
              subtitle={
                stats.total ? `${Math.round((stats.nonVeg / stats.total) * 100)}% of catalog` : '0% of catalog'
              }
            />
          </div>

          {foods.length > 0 && (
            <section className="card admin-carousel-panel">
              <InteractiveCarousel
                items={foods.slice(0, 8)}
                badge="Live Catalog Carousel"
                title="Catalog Food Spotlight"
                subtitle="Auto-moving showcase of food records — click any card to inspect full nutrients"
                cardWidth={286}
                gap={18}
                autoPlayInterval={4000}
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

          <div className="admin-charts-grid">
            <section className="card admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h3>Food Category Overview</h3>
                  <p>Item count across Fruits, Indian Dishes, and Grains</p>
                </div>
              </div>
              <NutritionChart
                type="bar"
                data={stats.categoryChart}
                dataKey="calories"
                xKey="label"
                unit=" items"
                height={240}
                barColors={CATEGORY_BAR_COLORS}
              />
            </section>

            <section className="card admin-panel">
              <div className="admin-panel-head">
                <div>
                  <h3>Vegetarian vs Non-Vegetarian</h3>
                  <p>Dietary distribution across all catalog entries</p>
                </div>
              </div>
              <div className="admin-diet-layout">
                <div style={{ flex: 1, minWidth: 180 }}>
                  <NutritionChart
                    type="pie"
                    data={stats.dietChart}
                    unit=" items"
                    height={220}
                    colors={['#219184', '#E76F51']}
                  />
                </div>
                <div className="admin-diet-legend">
                  <div className="admin-legend-item">
                    <span className="legend-dot" style={{ background: '#219184' }} />
                    <div>
                      <strong>Vegetarian</strong>
                      <span>{stats.veg} items</span>
                    </div>
                  </div>
                  <div className="admin-legend-item">
                    <span className="legend-dot" style={{ background: '#E76F51' }} />
                    <div>
                      <strong>Non-Vegetarian</strong>
                      <span>{stats.nonVeg} items</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>

          <section className="card admin-panel">
            <div className="admin-panel-head">
              <div>
                <h3>Food Management Preview</h3>
                <p>Recent catalog entries from GET /api/foods/food</p>
              </div>
              <Link to="/admin/foods" className="text-link">
                Manage All Foods <ArrowRight size={14} />
              </Link>
            </div>

            {foods.length === 0 ? (
              <EmptyState
                title="No foods in database"
                description="Your MongoDB foods collection returned 0 items."
                actionLabel="Open Add Food Form"
                onAction={() => navigate('/admin/add-food')}
              />
            ) : (
              <div className="admin-table-wrap">
                <table className="admin-table">
                  <thead>
                    <tr>
                      <th>Food</th>
                      <th>Category</th>
                      <th>Type</th>
                      <th>Serving</th>
                      <th>Calories</th>
                      <th>P / C / F</th>
                      <th>Inspect</th>
                    </tr>
                  </thead>
                  <tbody>
                    {foods.slice(0, 8).map((food) => (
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
                        <td>
                          {food.protein}g / {food.carbs}g / {food.fats}g
                        </td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setSelectedFood(food)}
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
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
