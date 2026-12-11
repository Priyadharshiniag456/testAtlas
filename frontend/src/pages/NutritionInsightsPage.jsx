import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { BarChart3 } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import NutritionChart from '../components/NutritionChart';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';
import { useNutritionData } from '../hooks/useNutritionData';
import {
  calculateEntryNutrition,
  formatDisplayDate,
  getEntryIsoDate,
  roundMetric,
  toIsoDateInput,
} from '../utils/nutrition';
import './NutritionInsightsPage.css';

const MACRO_COLORS = ['#219184', '#E99A2C', '#A84874'];
const DAILY_BAR_COLORS = ['#219184', '#E76F51', '#E99A2C', '#A84874', '#173F35'];

export default function NutritionInsightsPage() {
  const navigate = useNavigate();
  const { foodsMap, allTracks, loading, error } = useNutritionData();
  const [dailyChartMode, setDailyChartMode] = useState('bar');

  const dailyRecords = useMemo(() => {
    const grouped = {};
    for (const entry of allTracks) {
      const iso = getEntryIsoDate(entry);
      if (!iso) continue;
      const calc = calculateEntryNutrition(entry, foodsMap);
      if (!grouped[iso]) {
        grouped[iso] = {
          iso,
          label: iso.slice(5),
          calories: 0,
          protein: 0,
          carbs: 0,
          fats: 0,
          count: 0,
        };
      }
      grouped[iso].calories += calc.calories;
      grouped[iso].protein += calc.protein;
      grouped[iso].carbs += calc.carbs;
      grouped[iso].fats += calc.fats;
      grouped[iso].count += 1;
    }

    return Object.values(grouped)
      .sort((a, b) => a.iso.localeCompare(b.iso))
      .map((d) => ({
        ...d,
        calories: roundMetric(d.calories, 1),
        protein: roundMetric(d.protein, 1),
        carbs: roundMetric(d.carbs, 1),
        fats: roundMetric(d.fats, 1),
      }));
  }, [allTracks, foodsMap]);

  const weeklyOverview = useMemo(() => {
    const byDate = {};
    for (const d of dailyRecords) byDate[d.iso] = d;
    const result = [];
    const now = new Date();
    for (let i = 6; i >= 0; i -= 1) {
      const dt = new Date(now);
      dt.setDate(now.getDate() - i);
      const iso = toIsoDateInput(dt);
      const label = dt.toLocaleDateString('en-US', { weekday: 'short', day: 'numeric' });
      result.push({
        label,
        calories: byDate[iso]?.calories || 0,
      });
    }
    return result;
  }, [dailyRecords]);

  const macroDistribution = useMemo(() => {
    const totals = allTracks.reduce(
      (acc, entry) => {
        const c = calculateEntryNutrition(entry, foodsMap);
        acc.protein += c.protein;
        acc.carbs += c.carbs;
        acc.fats += c.fats;
        return acc;
      },
      { protein: 0, carbs: 0, fats: 0 }
    );

    const totalGrams = totals.protein + totals.carbs + totals.fats;
    if (totalGrams <= 0) return [];

    return [
      { name: 'Protein', value: roundMetric(totals.protein, 1), pct: Math.round((totals.protein / totalGrams) * 100) },
      { name: 'Carbohydrates', value: roundMetric(totals.carbs, 1), pct: Math.round((totals.carbs / totalGrams) * 100) },
      { name: 'Fats', value: roundMetric(totals.fats, 1), pct: Math.round((totals.fats / totalGrams) * 100) },
    ];
  }, [allTracks, foodsMap]);

  const sortedHistory = useMemo(() => {
    return [...allTracks].sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [allTracks]);

  return (
    <DashboardLayout
      title="Nutrition Insights"
      subtitle="Interactive colorful analytics generated strictly from your recorded food tracking history."
    >
      {error && <div className="alert alert-error insights-alert">{error}</div>}

      {loading ? (
        <LoadingSpinner label="Analyzing your nutrition records..." fullScreen />
      ) : allTracks.length === 0 ? (
        <EmptyState
          icon={BarChart3}
          title="Not enough tracking data yet"
          description="Nutrition Insights never fabricates charts. Log meals in Explore Foods to generate real calorie trends and macro distributions."
          actionLabel="Explore Foods"
          onAction={() => navigate('/explore')}
        />
      ) : (
        <div className="insights-stack">
          <div className="insights-charts-grid">
            <section className="card insights-panel">
              <div className="insights-panel-head">
                <div>
                  <h3>Daily Calorie Chart</h3>
                  <p>Recorded daily calorie totals across {dailyRecords.length} active tracking days</p>
                </div>
                <div className="filter-group">
                  <button
                    type="button"
                    className={`filter-pill ${dailyChartMode === 'bar' ? 'filter-pill-active' : ''}`}
                    onClick={() => setDailyChartMode('bar')}
                  >
                    Bar
                  </button>
                  <button
                    type="button"
                    className={`filter-pill ${dailyChartMode === 'area' ? 'filter-pill-active' : ''}`}
                    onClick={() => setDailyChartMode('area')}
                  >
                    Area
                  </button>
                </div>
              </div>
              <NutritionChart
                type={dailyChartMode}
                data={dailyRecords}
                dataKey="calories"
                xKey="label"
                height={270}
                barColors={DAILY_BAR_COLORS}
              />
            </section>

            <section className="card insights-panel">
              <div className="insights-panel-head">
                <div>
                  <h3>Macro Distribution</h3>
                  <p>Protein, carbohydrate, and fat share across all tracked entries</p>
                </div>
              </div>

              <div className="insights-pie-layout">
                <div className="insights-pie-box">
                  <NutritionChart
                    type="pie"
                    data={macroDistribution}
                    height={230}
                    unit=" g"
                    colors={MACRO_COLORS}
                  />
                </div>
                <div className="insights-macro-legend">
                  {macroDistribution.map((m, idx) => (
                    <div key={m.name} className="macro-legend-row">
                      <span
                        className="macro-legend-swatch"
                        style={{ background: MACRO_COLORS[idx] }}
                      />
                      <div className="macro-legend-info">
                        <strong>{m.name}</strong>
                        <span>{m.value} g</span>
                      </div>
                      <span className="macro-legend-pct">{m.pct}%</span>
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </div>

          <section className="card insights-panel">
            <div className="insights-panel-head">
              <div>
                <h3>Weekly Overview (Last 7 Calendar Days)</h3>
                <p>Displays 0 kcal on days with no recorded food entries</p>
              </div>
            </div>
            <NutritionChart type="area" data={weeklyOverview} dataKey="calories" xKey="label" height={250} />
          </section>

          <section className="card insights-panel">
            <div className="insights-panel-head">
              <div>
                <h3>Food Tracking History</h3>
                <p>Complete chronological log of your {sortedHistory.length} backend tracking records</p>
              </div>
            </div>

            <div className="insights-table-wrap">
              <table className="insights-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Food</th>
                    <th>Quantity</th>
                    <th>Calories</th>
                    <th>Protein</th>
                    <th>Carbs</th>
                    <th>Fats</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedHistory.map((entry, idx) => {
                    const calc = calculateEntryNutrition(entry, foodsMap);
                    const iso = getEntryIsoDate(entry);
                    return (
                      <tr key={entry._id || idx}>
                        <td>{iso ? formatDisplayDate(iso) : entry.date || '—'}</td>
                        <td className="insights-food-cell">{calc.food?.name || 'Food Item'}</td>
                        <td>{calc.quantity}</td>
                        <td className="insights-cal-cell">{roundMetric(calc.calories, 1)} kcal</td>
                        <td>{roundMetric(calc.protein, 1)} g</td>
                        <td>{roundMetric(calc.carbs, 1)} g</td>
                        <td>{roundMetric(calc.fats, 1)} g</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
