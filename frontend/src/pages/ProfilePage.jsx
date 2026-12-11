import { useEffect, useState } from 'react';
import { User, Mail, Ruler, Weight, Calendar, Shield, Info, SlidersHorizontal } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { getUserTracksByDate } from '../services/api';
import { calculateBMI, toIsoDateInput } from '../utils/nutrition';
import './ProfilePage.css';

export default function ProfilePage() {
  const { user, targets, updateTargetPreferences, syncUserFromBackendRecord } = useAuth();
  const { showToast } = useToast();
  const [targetForm, setTargetForm] = useState(targets);

  // Attempt to hydrate user profile fields if a populated track entry exists today
  useEffect(() => {
    let active = true;
    async function hydrateFromTodayTrack() {
      if (!user?.id || (user.name && user.height && user.weight)) return;
      try {
        const tracks = await getUserTracksByDate(user.id, toIsoDateInput(new Date()));
        const pop = tracks.find((t) => t?.userId && typeof t.userId === 'object');
        if (active && pop?.userId) {
          syncUserFromBackendRecord(pop.userId);
        }
      } catch {
        // Non-blocking enrichment
      }
    }
    hydrateFromTodayTrack();
    return () => {
      active = false;
    };
  }, [user?.id, user?.name, user?.height, user?.weight, syncUserFromBackendRecord]);

  const bmi = calculateBMI(user?.height, user?.weight);
  const displayName = user?.name || user?.email?.split('@')[0] || 'Nutrify Member';

  const handleSaveTargets = (e) => {
    e.preventDefault();
    updateTargetPreferences({
      calories: Math.max(500, Number(targetForm.calories) || 2100),
      protein: Math.max(10, Number(targetForm.protein) || 110),
      carbs: Math.max(20, Number(targetForm.carbs) || 240),
      fats: Math.max(10, Number(targetForm.fats) || 65),
    });
    showToast('Frontend nutrition target preferences saved.', 'success');
  };

  return (
    <DashboardLayout
      title="Member Profile"
      subtitle="Your account attributes and informational body metrics."
    >
      <div className="profile-grid">
        <section className="card profile-hero-card">
          <div className="profile-identity">
            <div className="profile-avatar">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <div>
              <span className="badge badge-accent">{user?.role || 'user'}</span>
              <h2>{user?.name || 'Name unavailable in JWT'}</h2>
              <p>{user?.email}</p>
            </div>
          </div>

          {!user?.name && (
            <div className="alert alert-info">
              <Info size={18} style={{ flexShrink: 0, marginTop: 2 }} />
              <span>
                Your backend login JWT includes only <strong>id</strong>, <strong>email</strong>, and <strong>role</strong> (and there is no profile fetch/update endpoint). Registering on this browser or logging a food entry today syncs Name, Age, Height, and Weight automatically.
              </span>
            </div>
          )}

          <div className="profile-fields-grid">
            <div className="profile-field-tile">
              <User size={17} />
              <div>
                <span>Name</span>
                <strong>{user?.name || 'Not synced yet'}</strong>
              </div>
            </div>
            <div className="profile-field-tile">
              <Mail size={17} />
              <div>
                <span>Email</span>
                <strong>{user?.email || '—'}</strong>
              </div>
            </div>
            <div className="profile-field-tile">
              <Calendar size={17} />
              <div>
                <span>Age</span>
                <strong>{user?.age ? `${user.age} years` : 'Not synced yet'}</strong>
              </div>
            </div>
            <div className="profile-field-tile">
              <Ruler size={17} />
              <div>
                <span>Height</span>
                <strong>{user?.height ? `${user.height} cm` : 'Not synced yet'}</strong>
              </div>
            </div>
            <div className="profile-field-tile">
              <Weight size={17} />
              <div>
                <span>Weight</span>
                <strong>{user?.weight ? `${user.weight} kg` : 'Not synced yet'}</strong>
              </div>
            </div>
            <div className="profile-field-tile">
              <Shield size={17} />
              <div>
                <span>Role</span>
                <strong style={{ textTransform: 'capitalize' }}>{user?.role || 'user'}</strong>
              </div>
            </div>
          </div>
        </section>

        <div className="profile-side-col">
          <section className="card profile-bmi-card">
            <div className="profile-bmi-head">
              <h3>Body Mass Index (BMI)</h3>
              <span className="badge badge-category">Informational Metric</span>
            </div>

            {bmi ? (
              <div className="profile-bmi-body">
                <div className="profile-bmi-score">
                  <strong>{bmi.value}</strong>
                  <span>kg/m²</span>
                </div>
                <p className="profile-bmi-cat">{bmi.category}</p>
                <p className="profile-bmi-formula">
                  Calculated from height ({user.height} cm) and weight ({user.weight} kg).
                </p>
              </div>
            ) : (
              <p className="profile-bmi-missing">
                Height and weight are needed to calculate BMI.
              </p>
            )}

            <div className="profile-bmi-disclaimer">
              <Info size={15} />
              <span>
                Informational reference only — BMI does not account for body composition and is not a medical diagnosis.
              </span>
            </div>
          </section>

          <section className="card profile-prefs-card">
            <div className="profile-prefs-head">
              <SlidersHorizontal size={18} />
              <div>
                <h3>Frontend Daily Targets</h3>
                <p>Stored locally in your browser (not on backend)</p>
              </div>
            </div>

            <form className="profile-prefs-form" onSubmit={handleSaveTargets}>
              <div className="profile-prefs-grid">
                <div className="form-field">
                  <label className="form-label" htmlFor="pref-cal">Calories (kcal)</label>
                  <input
                    id="pref-cal"
                    type="number"
                    min="500"
                    className="form-input"
                    value={targetForm.calories}
                    onChange={(e) => setTargetForm((p) => ({ ...p, calories: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="pref-pro">Protein (g)</label>
                  <input
                    id="pref-pro"
                    type="number"
                    min="10"
                    className="form-input"
                    value={targetForm.protein}
                    onChange={(e) => setTargetForm((p) => ({ ...p, protein: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="pref-carb">Carbs (g)</label>
                  <input
                    id="pref-carb"
                    type="number"
                    min="20"
                    className="form-input"
                    value={targetForm.carbs}
                    onChange={(e) => setTargetForm((p) => ({ ...p, carbs: e.target.value }))}
                  />
                </div>
                <div className="form-field">
                  <label className="form-label" htmlFor="pref-fat">Fats (g)</label>
                  <input
                    id="pref-fat"
                    type="number"
                    min="10"
                    className="form-input"
                    value={targetForm.fats}
                    onChange={(e) => setTargetForm((p) => ({ ...p, fats: e.target.value }))}
                  />
                </div>
              </div>
              <button type="submit" className="btn btn-primary btn-sm">
                Save Local Targets
              </button>
            </form>
          </section>
        </div>
      </div>
    </DashboardLayout>
  );
}
