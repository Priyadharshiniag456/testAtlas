import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Plus,
  BookOpen,
  Flame,
} from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import FoodImage from '../components/FoodImage';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import {
  extractErrorMessage,
  getAllFoods,
  getUserTracks,
  getUserTracksByDate,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  calculateEntryNutrition,
  formatDisplayDate,
  getEntryIsoDate,
  roundMetric,
  sumNutritionTotals,
  toIsoDateInput,
} from '../utils/nutrition';
import './FoodJournalPage.css';

export default function FoodJournalPage() {
  const { user, syncUserFromBackendRecord } = useAuth();
  const navigate = useNavigate();

  const [selectedDate, setSelectedDate] = useState(() => toIsoDateInput(new Date()));
  const [entries, setEntries] = useState([]);
  const [foodsMap, setFoodsMap] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchJournal = useCallback(async (isoDate) => {
    if (!user?.id) return;
    setLoading(true);
    setError('');

    try {
      const [dateEntries, allFoods] = await Promise.all([
        getUserTracksByDate(user.id, isoDate),
        getAllFoods(),
      ]);

      const map = {};
      for (const f of allFoods) {
        if (f?._id) map[f._id] = f;
      }
      setFoodsMap(map);

      if (dateEntries.length > 0) {
        setEntries(dateEntries);
        const pop = dateEntries.find((e) => e?.userId && typeof e.userId === 'object');
        if (pop?.userId) syncUserFromBackendRecord(pop.userId);
      } else {
        // Fallback check against mytrack/:id createdAt timestamps in case server locale differs from D/M/YYYY
        const allUserTracks = await getUserTracks(user.id);
        const matched = allUserTracks.filter((e) => getEntryIsoDate(e) === isoDate);
        setEntries(matched);
      }
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load food journal for this date.'));
    } finally {
      setLoading(false);
    }
  }, [user?.id, syncUserFromBackendRecord]);

  useEffect(() => {
    fetchJournal(selectedDate);
  }, [selectedDate, fetchJournal]);

  const shiftDate = (deltaDays) => {
    const [y, m, d] = selectedDate.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    dt.setDate(dt.getDate() + deltaDays);
    setSelectedDate(toIsoDateInput(dt));
  };

  const totals = useMemo(
    () => sumNutritionTotals(entries, foodsMap),
    [entries, foodsMap]
  );

  return (
    <DashboardLayout
      title="My Food Journal"
      subtitle="Select any calendar day to review logged meals, portions, and daily nutrition totals."
      actions={
        <button type="button" className="btn btn-primary btn-sm" onClick={() => navigate('/explore')}>
          <Plus size={17} />
          Log Food
        </button>
      }
    >
      <div className="journal-date-bar card">
        <div className="journal-date-left">
          <Calendar size={18} />
          <div>
            <span className="journal-date-caption">Viewing Diary For</span>
            <h2 className="journal-date-title">{formatDisplayDate(selectedDate)}</h2>
          </div>
        </div>

        <div className="journal-date-controls">
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftDate(-1)}
            aria-label="Previous day"
          >
            <ChevronLeft size={16} />
          </button>

          <input
            type="date"
            className="form-input journal-date-input"
            value={selectedDate}
            onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
            aria-label="Select journal date"
          />

          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => shiftDate(1)}
            aria-label="Next day"
          >
            <ChevronRight size={16} />
          </button>

          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setSelectedDate(toIsoDateInput(new Date()))}
          >
            Today
          </button>
        </div>
      </div>

      {error && <div className="alert alert-error journal-alert">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Loading journal entries..." />
      ) : entries.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title={`No foods recorded for ${formatDisplayDate(selectedDate)}`}
          description="You haven't logged any meals for this date. Explore the food library to add your meals and calculate daily totals."
          actionLabel="Explore & Log Food"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="journal-content">
          <div className="journal-summary-strip">
            <div className="journal-summary-pill card journal-summary-calories">
              <Flame size={18} />
              <div>
                <span>Total Calories</span>
                <strong>{roundMetric(totals.calories, 0)} kcal</strong>
              </div>
            </div>
            <div className="journal-summary-pill card">
              <div>
                <span>Protein</span>
                <strong>{roundMetric(totals.protein, 1)} g</strong>
              </div>
            </div>
            <div className="journal-summary-pill card">
              <div>
                <span>Carbohydrates</span>
                <strong>{roundMetric(totals.carbs, 1)} g</strong>
              </div>
            </div>
            <div className="journal-summary-pill card">
              <div>
                <span>Fats</span>
                <strong>{roundMetric(totals.fats, 1)} g</strong>
              </div>
            </div>
            <div className="journal-summary-pill card">
              <div>
                <span>Fiber</span>
                <strong>{roundMetric(totals.fiber, 1)} g</strong>
              </div>
            </div>
          </div>

          <div className="journal-entries-list">
            {entries.map((entry, idx) => {
              const calc = calculateEntryNutrition(entry, foodsMap);
              return (
                <article key={entry._id || idx} className="journal-entry-card card">
                  <div className="journal-entry-media">
                    <FoodImage
                      src={calc.food?.image}
                      alt={calc.food?.name || 'Food'}
                      className="journal-entry-img"
                    />
                  </div>

                  <div className="journal-entry-body">
                    <div className="journal-entry-top">
                      <div>
                        <div className="journal-entry-badges">
                          {calc.food?.category && (
                            <span className="badge badge-category">{calc.food.category}</span>
                          )}
                          {calc.food?.foodType && (
                            <span
                              className={`badge ${
                                calc.food.foodType === 'Vegetarian' ? 'badge-veg' : 'badge-nonveg'
                              }`}
                            >
                              {calc.food.foodType}
                            </span>
                          )}
                        </div>
                        <h3>{calc.food?.name || 'Tracked Food Item'}</h3>
                      </div>

                      <div className="journal-entry-kcal">
                        <strong>{roundMetric(calc.calories, 1)}</strong>
                        <span>kcal</span>
                      </div>
                    </div>

                    <div className="journal-entry-metrics">
                      <div>
                        <span>Quantity</span>
                        <strong>
                          {calc.quantity} (base {calc.food?.servingSize || 100})
                        </strong>
                      </div>
                      <div>
                        <span>Protein</span>
                        <strong>{roundMetric(calc.protein, 1)} g</strong>
                      </div>
                      <div>
                        <span>Carbs</span>
                        <strong>{roundMetric(calc.carbs, 1)} g</strong>
                      </div>
                      <div>
                        <span>Fats</span>
                        <strong>{roundMetric(calc.fats, 1)} g</strong>
                      </div>
                      <div>
                        <span>Fiber</span>
                        <strong>{roundMetric(calc.fiber, 1)} g</strong>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
