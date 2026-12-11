import { useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Flame,
  Beef,
  Wheat,
  Droplets,
  Plus,
  SlidersHorizontal,
  ArrowRight,
  Clock,
  Activity,
  Sparkles,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import NutritionCard from '../components/NutritionCard';
import ProgressRing from '../components/ProgressRing';
import ProgressBar from '../components/ProgressBar';
import NutritionChart from '../components/NutritionChart';
import InteractiveCarousel from '../components/InteractiveCarousel';
import FoodCard from '../components/FoodCard';
import FoodDetailModal from '../components/FoodDetailModal';
import FoodImage from '../components/FoodImage';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useNutritionData } from '../hooks/useNutritionData';
import {
  calculateEntryNutrition,
  formatDisplayDate,
  getEntryIsoDate,
  getGreeting,
  roundMetric,
  toIsoDateInput,
} from '../utils/nutrition';
import './UserDashboard.css';

export default function UserDashboard() {
  const { user, targets, updateTargetPreferences } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const {
    foods,
    foodsMap,
    allTracks,
    todayTracks,
    todayTotals,
    loading,
    error,
    refresh,
  } = useNutritionData();

  const [selectedFood, setSelectedFood] = useState(null);
  const [showTargetEditor, setShowTargetEditor] = useState(false);
  const [targetDraft, setTargetDraft] = useState(targets);

  const displayName = user?.name || user?.email?.split('@')[0] || 'Friend';

  const weeklyChartData = useMemo(() => {
    const byDate = {};
    for (const entry of allTracks) {
      const iso = getEntryIsoDate(entry);
      if (!iso) continue;
      const calc = calculateEntryNutrition(entry, foodsMap);
      if (!byDate[iso]) {
        byDate[iso] = { iso, calories: 0, protein: 0, carbs: 0, fats: 0 };
      }
      byDate[iso].calories += calc.calories;
      byDate[iso].protein += calc.protein;
      byDate[iso].carbs += calc.carbs;
      byDate[iso].fats += calc.fats;
    }

    const days = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const d = new Date(now);
      d.setDate(now.getDate() - i);
      const iso = toIsoDateInput(d);
      const label = d.toLocaleDateString('en-US', { weekday: 'short' });
      const found = byDate[iso];
      days.push({
        label,
        iso,
        calories: found ? roundMetric(found.calories, 1) : 0,
      });
    }
    return days;
  }, [allTracks, foodsMap]);

  const hasAnyTrackedCalories = weeklyChartData.some((d) => d.calories > 0);

  const recentHistory = useMemo(() => {
    return [...allTracks]
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
      .slice(0, 6);
  }, [allTracks]);

  const activeDaysCount = useMemo(() => {
    const dates = new Set(allTracks.map((e) => getEntryIsoDate(e)).filter(Boolean));
    return dates.size;
  }, [allTracks]);

  const handleSaveTargets = (e) => {
    e.preventDefault();
    updateTargetPreferences({
      calories: Math.max(500, Number(targetDraft.calories) || 2100),
      protein: Math.max(10, Number(targetDraft.protein) || 110),
      carbs: Math.max(20, Number(targetDraft.carbs) || 240),
      fats: Math.max(10, Number(targetDraft.fats) || 65),
    });
    setShowTargetEditor(false);
    showToast('Frontend daily target preferences updated.', 'success');
  };

  return (
    <DashboardLayout
      title={`${getGreeting()}, ${displayName}!`}
      subtitle="Here is your daily nutritional overview calculated from your food journal."
      actions={
        <>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => {
              setTargetDraft(targets);
              setShowTargetEditor((prev) => !prev);
            }}
          >
            <SlidersHorizontal size={16} />
            Daily Targets
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => navigate('/explore')}
          >
            <Plus size={17} />
            Quick Add Food
          </button>
        </>
      }
    >
      {error && <div className="alert alert-error dash-alert">{error}</div>}

      {showTargetEditor && (
        <form className="card target-editor-card animate-fade-up" onSubmit={handleSaveTargets}>
          <div className="target-editor-head">
            <div>
              <h3>Frontend Daily Target Preferences</h3>
              <p>
                Your backend does not store calorie targets — customize your personal visual goal locally here.
              </p>
            </div>
            <span className="badge badge-category">Local Preference</span>
          </div>
          <div className="target-editor-grid">
            <div className="form-field">
              <label className="form-label" htmlFor="target-cal">Calories (kcal)</label>
              <input
                id="target-cal"
                type="number"
                min="500"
                className="form-input"
                value={targetDraft.calories}
                onChange={(e) => setTargetDraft((p) => ({ ...p, calories: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="target-pro">Protein (g)</label>
              <input
                id="target-pro"
                type="number"
                min="10"
                className="form-input"
                value={targetDraft.protein}
                onChange={(e) => setTargetDraft((p) => ({ ...p, protein: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="target-carb">Carbs (g)</label>
              <input
                id="target-carb"
                type="number"
                min="20"
                className="form-input"
                value={targetDraft.carbs}
                onChange={(e) => setTargetDraft((p) => ({ ...p, carbs: e.target.value }))}
              />
            </div>
            <div className="form-field">
              <label className="form-label" htmlFor="target-fat">Fats (g)</label>
              <input
                id="target-fat"
                type="number"
                min="10"
                className="form-input"
                value={targetDraft.fats}
                onChange={(e) => setTargetDraft((p) => ({ ...p, fats: e.target.value }))}
              />
            </div>
          </div>
          <div className="target-editor-actions">
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setShowTargetEditor(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm">
              Save Preferences
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner label="Calculating today's nutrition..." fullScreen />
      ) : (
        <div className="dash-stack">
          {/* Colorful Today's Nutrition Cards */}
          <section aria-label="Today's Nutrition">
            <div className="dash-section-head">
              <h2>Today&apos;s Nutrition</h2>
              <span className="dash-section-note">
                Scaled from {todayTracks.length} {todayTracks.length === 1 ? 'entry' : 'entries'} logged today
              </span>
            </div>

            <div className="dash-kpi-grid">
              <NutritionCard
                label="Calories Consumed"
                value={roundMetric(todayTotals.calories, 0)}
                unit="kcal"
                icon={Flame}
                accent="coral"
                subtitle={`Goal preference: ${targets.calories} kcal`}
                progress={(todayTotals.calories / targets.calories) * 100}
              />
              <NutritionCard
                label="Protein"
                value={roundMetric(todayTotals.protein, 1)}
                unit="g"
                icon={Beef}
                accent="teal"
                subtitle={`Goal preference: ${targets.protein} g`}
                progress={(todayTotals.protein / targets.protein) * 100}
              />
              <NutritionCard
                label="Carbohydrates"
                value={roundMetric(todayTotals.carbs, 1)}
                unit="g"
                icon={Wheat}
                accent="amber"
                subtitle={`Goal preference: ${targets.carbs} g`}
                progress={(todayTotals.carbs / targets.carbs) * 100}
              />
              <NutritionCard
                label="Fats"
                value={roundMetric(todayTotals.fats, 1)}
                unit="g"
                icon={Droplets}
                accent="plum"
                subtitle={`Goal preference: ${targets.fats} g`}
                progress={(todayTotals.fats / targets.fats) * 100}
              />
            </div>
          </section>

          {/* Moving Discover & Quick-Log Carousel */}
          {foods.length > 0 && (
            <section className="card dash-carousel-panel">
              <InteractiveCarousel
                items={foods.slice(0, 10)}
                badge="Quick Log"
                title="Discover & Log Foods"
                subtitle="Moving spotlight of real items in your database — click any card to inspect nutrients and log"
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

          {/* Calorie Ring + Macro Bars + Activity */}
          <section className="dash-asym-grid">
            <div className="card dash-ring-card">
              <div className="card-head-row">
                <div>
                  <h3>Daily Calorie Progress</h3>
                  <p className="card-muted-sub">Compared to your local preference ({targets.calories} kcal)</p>
                </div>
                <span className="badge badge-accent">Live</span>
              </div>

              <div className="dash-ring-body">
                <ProgressRing value={todayTotals.calories} max={targets.calories} />
                <div className="dash-ring-remaining">
                  <span>Remaining today</span>
                  <strong>
                    {Math.max(0, Math.round(targets.calories - todayTotals.calories))} kcal
                  </strong>
                </div>
              </div>
            </div>

            <div className="card dash-macros-card">
              <div className="card-head-row">
                <div>
                  <h3>Macronutrient Balance</h3>
                  <p className="card-muted-sub">Progress against configurable frontend macro goals</p>
                </div>
                <Link to="/insights" className="text-link">
                  Full Insights <ArrowRight size={14} />
                </Link>
              </div>

              <div className="dash-bars-list">
                <ProgressBar
                  label="Protein"
                  value={todayTotals.protein}
                  max={targets.protein}
                  tone="primary"
                />
                <ProgressBar
                  label="Carbohydrates"
                  value={todayTotals.carbs}
                  max={targets.carbs}
                  tone="sage"
                />
                <ProgressBar
                  label="Fats"
                  value={todayTotals.fats}
                  max={targets.fats}
                  tone="lime"
                />
              </div>

              <div className="dash-activity-strip">
                <div className="activity-stat activity-stat-teal">
                  <Activity size={17} />
                  <div>
                    <strong>{allTracks.length}</strong>
                    <span>Total Logs</span>
                  </div>
                </div>
                <div className="activity-stat activity-stat-amber">
                  <Clock size={17} />
                  <div>
                    <strong>{activeDaysCount}</strong>
                    <span>Active Days</span>
                  </div>
                </div>
                <div className="activity-stat activity-stat-plum">
                  <Sparkles size={17} />
                  <div>
                    <strong>{foods.length}</strong>
                    <span>Foods Available</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Weekly Chart + Today's Entries */}
          <section className="dash-split-grid">
            <div className="card dash-panel">
              <div className="card-head-row">
                <div>
                  <h3>Weekly Nutrition Trend</h3>
                  <p className="card-muted-sub">Real calorie totals from your past 7 days of tracking</p>
                </div>
                <Link to="/insights" className="text-link">
                  Explore Analytics <ArrowRight size={14} />
                </Link>
              </div>

              {hasAnyTrackedCalories ? (
                <NutritionChart type="area" data={weeklyChartData} dataKey="calories" xKey="label" />
              ) : (
                <EmptyState
                  title="No weekly trend data yet"
                  description="Log meals across days to see your real calorie trajectory appear here."
                  actionLabel="Explore Foods"
                  onAction={() => navigate('/explore')}
                />
              )}
            </div>

            <div className="card dash-panel">
              <div className="card-head-row">
                <div>
                  <h3>Today&apos;s Food Entries</h3>
                  <p className="card-muted-sub">Meals recorded for today</p>
                </div>
                <Link to="/journal" className="text-link">
                  Open Journal <ArrowRight size={14} />
                </Link>
              </div>

              {todayTracks.length === 0 ? (
                <EmptyState
                  title="No meals logged today"
                  description="Browse the food library and log your first meal to populate today's summary."
                  actionLabel="Quick Add Food"
                  onAction={() => navigate('/explore')}
                />
              ) : (
                <div className="entry-list">
                  {todayTracks.map((entry, index) => {
                    const calc = calculateEntryNutrition(entry, foodsMap);
                    return (
                      <div key={entry._id || index} className="entry-row">
                        <div className="entry-thumb-wrap">
                          <FoodImage
                            src={calc.food?.image}
                            alt={calc.food?.name || 'Tracked food'}
                            className="entry-thumb"
                          />
                        </div>
                        <div className="entry-info">
                          <strong>{calc.food?.name || 'Food Item'}</strong>
                          <span>
                            Qty: {calc.quantity} • P {roundMetric(calc.protein, 1)}g • C {roundMetric(calc.carbs, 1)}g • F {roundMetric(calc.fats, 1)}g
                          </span>
                        </div>
                        <div className="entry-cal-badge">
                          <strong>{roundMetric(calc.calories, 0)}</strong>
                          <span>kcal</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </section>

          {/* Recent Food History */}
          <section className="card dash-panel">
            <div className="card-head-row">
              <div>
                <h3>Recent Food History</h3>
                <p className="card-muted-sub">Your latest entries across your food diary — click any food to re-log</p>
              </div>
              <Link to="/explore" className="btn btn-secondary btn-sm">
                Browse All Foods
              </Link>
            </div>

            {recentHistory.length === 0 ? (
              <EmptyState
                title="Your food history is empty"
                description="Once you log meals from Explore Foods, your recent food items will appear here for quick reference."
                actionLabel="Explore Foods"
                onAction={() => navigate('/explore')}
              />
            ) : (
              <div className="recent-grid">
                {recentHistory.map((entry, idx) => {
                  const calc = calculateEntryNutrition(entry, foodsMap);
                  const iso = getEntryIsoDate(entry);
                  return (
                    <button
                      key={entry._id || idx}
                      type="button"
                      className="recent-item-card"
                      onClick={() => calc.food && setSelectedFood(calc.food)}
                    >
                      <FoodImage
                        src={calc.food?.image}
                        alt={calc.food?.name || 'Food'}
                        className="recent-item-img"
                      />
                      <div className="recent-item-meta">
                        <strong>{calc.food?.name || 'Food Item'}</strong>
                        <span>
                          {iso ? formatDisplayDate(iso) : entry.date || 'Logged'} • Qty {calc.quantity}
                        </span>
                      </div>
                      <span className="recent-item-kcal">
                        {roundMetric(calc.calories, 0)} kcal
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      <FoodDetailModal
        food={selectedFood}
        onClose={() => setSelectedFood(null)}
        onAdded={refresh}
      />
    </DashboardLayout>
  );
}
