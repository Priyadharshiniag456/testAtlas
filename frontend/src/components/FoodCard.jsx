import { Flame, Plus } from 'lucide-react';
import FoodImage from './FoodImage';
import './FoodCard.css';

const CATEGORY_STYLE_MAP = {
  Fruits: { badge: 'badge-plum', cardTone: 'food-card-plum' },
  'Indian Dishes': { badge: 'badge-amber', cardTone: 'food-card-amber' },
  Grains: { badge: 'badge-category', cardTone: 'food-card-teal' },
};

export default function FoodCard({ food, onSelect, onQuickAdd }) {
  const isVeg = food.foodType === 'Vegetarian';
  const catStyle = CATEGORY_STYLE_MAP[food.category] || {
    badge: 'badge-category',
    cardTone: 'food-card-teal',
  };

  return (
    <article
      className={`food-card ${catStyle.cardTone} card card-interactive`}
      onClick={() => onSelect(food)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(food);
        }
      }}
    >
      <div className="food-card-media">
        <FoodImage src={food.image} alt={food.name} className="food-card-img" />
        <div className="food-card-gradient" />
        <div className="food-card-badges">
          <span className={`badge ${isVeg ? 'badge-veg' : 'badge-nonveg'}`}>
            <span className={`diet-dot ${isVeg ? 'diet-dot-veg' : 'diet-dot-nonveg'}`} />
            {food.foodType}
          </span>
          <span className={`badge ${catStyle.badge}`}>{food.category}</span>
        </div>
      </div>

      <div className="food-card-body">
        <div className="food-card-head">
          <h3 className="food-card-title">{food.name}</h3>
          <span className="food-card-serving">
            Per {food.servingSize} {food.servingUnit}
          </span>
        </div>

        <div className="food-card-calories">
          <Flame size={16} />
          <strong>{food.calories}</strong>
          <span>kcal</span>
        </div>

        <div className="food-card-macros">
          <div className="macro-chip macro-chip-teal">
            <span className="macro-chip-label">Protein</span>
            <strong className="macro-chip-val">{food.protein}g</strong>
          </div>
          <div className="macro-chip macro-chip-amber">
            <span className="macro-chip-label">Carbs</span>
            <strong className="macro-chip-val">{food.carbs}g</strong>
          </div>
          <div className="macro-chip macro-chip-plum">
            <span className="macro-chip-label">Fats</span>
            <strong className="macro-chip-val">{food.fats}g</strong>
          </div>
        </div>

        <div className="food-card-actions">
          <button
            type="button"
            className="btn btn-secondary btn-sm food-card-detail-btn"
            onClick={(e) => {
              e.stopPropagation();
              onSelect(food);
            }}
          >
            View Details
          </button>
          {onQuickAdd && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={(e) => {
                e.stopPropagation();
                onQuickAdd(food);
              }}
              aria-label={`Log ${food.name}`}
            >
              <Plus size={15} />
              Log
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
