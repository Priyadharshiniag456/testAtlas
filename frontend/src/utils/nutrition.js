export function resolveTrackFood(entry, foodsMap = {}) {
  if (!entry) return null;
  if (entry.foodId && typeof entry.foodId === 'object') {
    return entry.foodId;
  }
  if (typeof entry.foodId === 'string' && foodsMap[entry.foodId]) {
    return foodsMap[entry.foodId];
  }
  return null;
}

export function calculateEntryNutrition(entry, foodsMap = {}) {
  const food = resolveTrackFood(entry, foodsMap);
  if (!food) {
    return {
      food: null,
      quantity: Number(entry?.quantity) || 0,
      calories: 0,
      protein: 0,
      carbs: 0,
      fats: 0,
      fiber: 0,
      sugar: 0,
    };
  }

  const quantity = Number(entry?.quantity) || 0;
  const servingSize = Number(food.servingSize) > 0 ? Number(food.servingSize) : 1;
  const factor = quantity / servingSize;

  return {
    food,
    quantity,
    calories: (Number(food.calories) || 0) * factor,
    protein: (Number(food.protein) || 0) * factor,
    carbs: (Number(food.carbs) || 0) * factor,
    fats: (Number(food.fats) || 0) * factor,
    fiber: (Number(food.fiber) || 0) * factor,
    sugar: (Number(food.sugar) || 0) * factor,
  };
}

export function sumNutritionTotals(entries = [], foodsMap = {}) {
  return entries.reduce(
    (acc, entry) => {
      const item = calculateEntryNutrition(entry, foodsMap);
      acc.calories += item.calories;
      acc.protein += item.protein;
      acc.carbs += item.carbs;
      acc.fats += item.fats;
      acc.fiber += item.fiber;
      acc.sugar += item.sugar;
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fats: 0, fiber: 0, sugar: 0 }
  );
}

export function roundMetric(val, decimals = 1) {
  const num = Number(val) || 0;
  const pow = 10 ** decimals;
  return Math.round(num * pow) / pow;
}

export function toIsoDateInput(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getEntryIsoDate(entry) {
  if (entry?.createdAt) {
    const parsed = new Date(entry.createdAt);
    if (!Number.isNaN(parsed.getTime())) {
      return toIsoDateInput(parsed);
    }
  }
  if (entry?.date && typeof entry.date === 'string') {
    const slashParts = entry.date.split('/');
    if (slashParts.length === 3) {
      const a = Number(slashParts[0]);
      const b = Number(slashParts[1]);
      const y = Number(slashParts[2]);
      // Heuristic fallback if createdAt is missing
      if (y > 1900 && a >= 1 && b >= 1) {
        const d = a > 12 ? new Date(y, b - 1, a) : new Date(y, b - 1, a);
        if (!Number.isNaN(d.getTime())) {
          return toIsoDateInput(d);
        }
      }
    }
  }
  return null;
}

export function formatDisplayDate(isoDate) {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  const dt = new Date(y, m - 1, d);
  return dt.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
}

export function calculateBMI(heightCm, weightKg) {
  const h = Number(heightCm);
  const w = Number(weightKg);
  if (!h || !w || h <= 0 || w <= 0) return null;
  const meters = h / 100;
  const bmi = w / (meters * meters);
  let category = 'Normal range';
  if (bmi < 18.5) category = 'Underweight range';
  else if (bmi >= 25 && bmi < 30) category = 'Overweight range';
  else if (bmi >= 30) category = 'Elevated range';
  return {
    value: roundMetric(bmi, 1),
    category,
  };
}
