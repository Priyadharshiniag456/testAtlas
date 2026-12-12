import { useState } from 'react';
import { PlusCircle } from 'lucide-react';
import DashboardLayout from '../layouts/DashboardLayout';
import { addNewFood, extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import './AdminPages.css';

const INITIAL_FOOD_FORM = {
  name: '',
  category: 'Fruits',
  image: '',
  servingSize: '100',
  servingUnit: 'g',
  calories: '',
  protein: '',
  carbs: '',
  fats: '',
  fiber: '',
  sugar: '',
  saturatedFat: '',
  cholesterol: '',
  sodium: '',
  potassium: '',
  vitaminC: '',
  calcium: '',
  iron: '',
  foodType: 'Vegetarian',
};

const NUMERIC_FIELDS = [
  { key: 'servingSize', label: 'Serving Size' },
  { key: 'calories', label: 'Calories (kcal)' },
  { key: 'protein', label: 'Protein (g)' },
  { key: 'carbs', label: 'Carbs (g)' },
  { key: 'fats', label: 'Fats (g)' },
  { key: 'fiber', label: 'Fiber (g)' },
  { key: 'sugar', label: 'Sugar (g)' },
  { key: 'saturatedFat', label: 'Saturated Fat (g)' },
  { key: 'cholesterol', label: 'Cholesterol (mg)' },
  { key: 'sodium', label: 'Sodium (mg)' },
  { key: 'potassium', label: 'Potassium (mg)' },
  { key: 'vitaminC', label: 'Vitamin C (mg)' },
  { key: 'calcium', label: 'Calcium (mg)' },
  { key: 'iron', label: 'Iron (mg)' },
];

export default function AdminAddFoodPage() {
  const { showToast } = useToast();
  const [form, setForm] = useState(INITIAL_FOOD_FORM);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const next = {};
    if (!form.name.trim() || form.name.trim().length < 3) {
      next.name = 'Food name must be at least 3 characters.';
    }
    if (!['Fruits', 'Indian Dishes', 'Grains'].includes(form.category)) {
      next.category = 'Select a valid category.';
    }
    if (!form.image.trim()) {
      next.image = 'Image URL is required.';
    }
    if (!form.servingUnit.trim()) {
      next.servingUnit = 'Serving unit is required (e.g. g, ml, bowl).';
    }
    if (!['Vegetarian', 'Non-Vegetarian'].includes(form.foodType)) {
      next.foodType = 'Select Vegetarian or Non-Vegetarian.';
    }
    for (const field of NUMERIC_FIELDS) {
      const val = form[field.key];
      if (val === '' || Number.isNaN(Number(val)) || Number(val) < 0) {
        next[field.key] = `Enter a valid number for ${field.label}.`;
      }
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const buildPayload = () => {
    const payload = {
      name: form.name.trim(),
      category: form.category,
      image: form.image.trim(),
      servingUnit: form.servingUnit.trim(),
      foodType: form.foodType,
    };
    for (const field of NUMERIC_FIELDS) {
      payload[field.key] = Number(form[field.key]);
    }
    return payload;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    setSuccessMsg('');
    if (!validate()) {
      showToast('Please fix the highlighted form fields.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const payload = buildPayload();
      const data = await addNewFood(payload);
      const msg =
        typeof data === 'string' && data.trim()
          ? data
          : data?.message || 'Food item added successfully!';
      setSuccessMsg(msg);
      showToast(msg, 'success');
      setForm(INITIAL_FOOD_FORM);
    } catch (err) {
      const msg = extractErrorMessage(err, 'Failed to add food item.');
      setServerError(msg);
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      variant="admin"
      title="Add Food"
      subtitle="Add a new food item with complete macro and micronutrient values to the MongoDB catalog."
    >
      <form className="card admin-add-form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="alert alert-error">{serverError}</div>}
        {successMsg && <div className="alert alert-success">{successMsg}</div>}

        <div className="admin-form-section">
          <h3>Core Food Details</h3>
          <div className="admin-form-grid-two">
            <div className="form-field">
              <label className="form-label" htmlFor="food-name">Food Name</label>
              <input
                id="food-name"
                name="name"
                type="text"
                className={`form-input ${errors.name ? 'has-error' : ''}`}
                value={form.name}
                onChange={handleChange}
                placeholder="e.g. Paneer Tikka Bowl"
              />
              {errors.name && <span className="form-error">{errors.name}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-category">Category</label>
              <select
                id="food-category"
                name="category"
                className={`form-select ${errors.category ? 'has-error' : ''}`}
                value={form.category}
                onChange={handleChange}
              >
                <option value="Fruits">Fruits</option>
                <option value="Indian Dishes">Indian Dishes</option>
                <option value="Grains">Grains</option>
              </select>
              {errors.category && <span className="form-error">{errors.category}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-image">Image URL</label>
              <input
                id="food-image"
                name="image"
                type="url"
                className={`form-input ${errors.image ? 'has-error' : ''}`}
                value={form.image}
                onChange={handleChange}
                placeholder="https://images.unsplash.com/..."
              />
              {errors.image && <span className="form-error">{errors.image}</span>}
            </div>

            <div className="form-field">
              <label className="form-label" htmlFor="food-type">Food Type</label>
              <select
                id="food-type"
                name="foodType"
                className={`form-select ${errors.foodType ? 'has-error' : ''}`}
                value={form.foodType}
                onChange={handleChange}
              >
                <option value="Vegetarian">Vegetarian</option>
                <option value="Non-Vegetarian">Non-Vegetarian</option>
              </select>
              {errors.foodType && <span className="form-error">{errors.foodType}</span>}
            </div>
          </div>
        </div>

        <div className="admin-form-section">
          <h3>Serving &amp; Nutritional Values</h3>
          <div className="admin-form-grid-three">
            <div className="form-field">
              <label className="form-label" htmlFor="food-servingUnit">
                Serving Unit (e.g. g, ml, bowl)
              </label>
              <input
                id="food-servingUnit"
                name="servingUnit"
                type="text"
                className={`form-input ${errors.servingUnit ? 'has-error' : ''}`}
                value={form.servingUnit}
                onChange={handleChange}
                placeholder="g"
              />
              {errors.servingUnit && <span className="form-error">{errors.servingUnit}</span>}
            </div>

            {NUMERIC_FIELDS.map((field) => (
              <div key={field.key} className="form-field">
                <label className="form-label" htmlFor={`food-${field.key}`}>
                  {field.label}
                </label>
                <input
                  id={`food-${field.key}`}
                  name={field.key}
                  type="number"
                  min="0"
                  step="any"
                  className={`form-input ${errors[field.key] ? 'has-error' : ''}`}
                  value={form[field.key]}
                  onChange={handleChange}
                  placeholder="0"
                />
                {errors[field.key] && <span className="form-error">{errors[field.key]}</span>}
              </div>
            ))}
          </div>
        </div>

        <div className="admin-form-actions">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={() => {
              setForm(INITIAL_FOOD_FORM);
              setErrors({});
              setServerError('');
              setSuccessMsg('');
            }}
          >
            Reset Form
          </button>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <PlusCircle size={17} />
            {submitting ? 'Adding Food...' : 'Add Food'}
          </button>
        </div>
      </form>
    </DashboardLayout>
  );
}
