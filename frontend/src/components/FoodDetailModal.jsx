import { useEffect, useState } from 'react';
import { X, PlusCircle, Flame, Scale, Sparkles } from 'lucide-react';
import FoodImage from './FoodImage';
import { addFoodToTrack, extractErrorMessage } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { roundMetric } from '../utils/nutrition';
import './FoodDetailModal.css';

export default function FoodDetailModal({ food, onClose, onAdded }) {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [quantity, setQuantity] = useState(food?.servingSize || 100);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (food) {
      setQuantity(food.servingSize || 100);
      setError('');
    }
  }, [food]);

  useEffect(() => {
    if (!food) return undefined;
    const handleEsc = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [food, onClose]);

  if (!food) return null;

  const baseServing = Number(food.servingSize) > 0 ? Number(food.servingSize) : 1;
  const qtyNum = Number(quantity) > 0 ? Number(quantity) : 0;
  const scale = qtyNum / baseServing;

  const isVeg = food.foodType === 'Vegetarian';

  const nutrients = [
    { label: 'Calories', value: `${roundMetric(food.calories * scale, 1)} kcal`, raw: `${food.calories} kcal` },
    { label: 'Protein', value: `${roundMetric(food.protein * scale, 1)} g`, raw: `${food.protein} g` },
    { label: 'Carbohydrates', value: `${roundMetric(food.carbs * scale, 1)} g`, raw: `${food.carbs} g` },
    { label: 'Fats', value: `${roundMetric(food.fats * scale, 1)} g`, raw: `${food.fats} g` },
    { label: 'Fiber', value: `${roundMetric(food.fiber * scale, 1)} g`, raw: `${food.fiber} g` },
    { label: 'Sugar', value: `${roundMetric(food.sugar * scale, 1)} g`, raw: `${food.sugar} g` },
    { label: 'Saturated Fat', value: `${roundMetric(food.saturatedFat * scale, 1)} g`, raw: `${food.saturatedFat} g` },
    { label: 'Cholesterol', value: `${roundMetric(food.cholesterol * scale, 1)} mg`, raw: `${food.cholesterol} mg` },
    { label: 'Sodium', value: `${roundMetric(food.sodium * scale, 1)} mg`, raw: `${food.sodium} mg` },
    { label: 'Potassium', value: `${roundMetric(food.potassium * scale, 1)} mg`, raw: `${food.potassium} mg` },
    { label: 'Vitamin C', value: `${roundMetric(food.vitaminC * scale, 1)} mg`, raw: `${food.vitaminC} mg` },
    { label: 'Calcium', value: `${roundMetric(food.calcium * scale, 1)} mg`, raw: `${food.calcium} mg` },
    { label: 'Iron', value: `${roundMetric(food.iron * scale, 1)} mg`, raw: `${food.iron} mg` },
  ];

  const handleTrackSubmit = async (e) => {
    e.preventDefault();
    if (!qtyNum || qtyNum <= 0) {
      setError('Please enter a valid quantity greater than 0.');
      return;
    }
    if (!user?.id) {
      setError('Authenticated user ID not found. Please log in again.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await addFoodToTrack({
        userId: user.id,
        foodId: food._id,
        quantity: qtyNum,
      });
      showToast(`Added ${food.name} (${qtyNum}) to your journal!`, 'success');
      if (onAdded) await onAdded();
      onClose();
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not add food to your journal.');
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose} role="dialog" aria-modal="true" aria-labelledby="food-modal-title">
      <div className="modal-card card" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close" onClick={onClose} aria-label="Close food details">
          <X size={20} />
        </button>

        <div className="modal-layout">
          <div className="modal-hero-col">
            <div className="modal-image-wrap">
              <FoodImage src={food.image} alt={food.name} className="modal-image" />
              <div className="modal-image-badges">
                <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
                  {food.foodType}
                </span>
                <span className="badge badge-category">{food.category}</span>
              </div>
            </div>

            <div className="modal-serving-box">
              <div className="modal-serving-item">
                <Scale size={16} />
                <div>
                  <span className="modal-serving-label">Base Serving</span>
                  <strong>
                    {food.servingSize} ({food.servingUnit} unit)
                  </strong>
                </div>
              </div>
              <div className="modal-serving-item">
                <Flame size={16} />
                <div>
                  <span className="modal-serving-label">Scaled Energy</span>
                  <strong>{roundMetric(food.calories * scale, 1)} kcal</strong>
                </div>
              </div>
            </div>

            <form className="modal-track-form" onSubmit={handleTrackSubmit}>
              <div className="form-field">
                <label className="form-label" htmlFor="track-quantity">
                  <span>Quantity Eaten</span>
                  <span className="modal-qty-hint">Base: {food.servingSize}</span>
                </label>
                <input
                  id="track-quantity"
                  type="number"
                  min="1"
                  step="any"
                  className="form-input"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={`e.g. ${food.servingSize}`}
                />
              </div>

              {error && <div className="alert alert-error">{error}</div>}

              <button type="submit" className="btn btn-primary modal-submit-btn" disabled={submitting}>
                <PlusCircle size={18} />
                {submitting ? 'Logging to Journal...' : 'Add to My Journal'}
              </button>
            </form>
          </div>

          <div className="modal-details-col">
            <div className="modal-header-text">
              <span className="modal-eyebrow">
                <Sparkles size={14} /> Complete Nutritional Profile
              </span>
              <h2 id="food-modal-title" className="modal-title">
                {food.name}
              </h2>
              <p className="modal-sub">
                Showing live values scaled for quantity <strong>{qtyNum || 0}</strong> relative to base serving ({food.servingSize}).
              </p>
            </div>

            <div className="modal-macro-highlights">
              <div className="modal-macro-pill">
                <span>Protein</span>
                <strong>{roundMetric(food.protein * scale, 1)}g</strong>
              </div>
              <div className="modal-macro-pill">
                <span>Carbs</span>
                <strong>{roundMetric(food.carbs * scale, 1)}g</strong>
              </div>
              <div className="modal-macro-pill">
                <span>Fats</span>
                <strong>{roundMetric(food.fats * scale, 1)}g</strong>
              </div>
            </div>

            <div className="nutrient-table-wrap">
              <table className="nutrient-table">
                <thead>
                  <tr>
                    <th>Nutrient</th>
                    <th>Your Portion</th>
                    <th>Per Serving ({food.servingSize})</th>
                  </tr>
                </thead>
                <tbody>
                  {nutrients.map((item) => (
                    <tr key={item.label}>
                      <td>{item.label}</td>
                      <td className="nutrient-scaled">{item.value}</td>
                      <td className="nutrient-base">{item.raw}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
