// BMI maths, shared by the browser page (served at /bmi.js) and the tests.

export const LIMITS = { cm: [100, 250], kg: [20, 350] };

// WHO adult categories. `max` is exclusive.
export const CATEGORIES = [
  { id: 'under', label: 'Underweight', max: 18.5 },
  { id: 'healthy', label: 'Healthy weight', max: 25 },
  { id: 'over', label: 'Overweight', max: 30 },
  { id: 'obese', label: 'Obesity', max: Infinity },
];

const round1 = (n) => Math.round(n * 10) / 10;

export function calculateBmi(cm, kg) {
  const inRange = (value, [min, max]) => Number.isFinite(value) && value >= min && value <= max;
  if (!inRange(cm, LIMITS.cm) || !inRange(kg, LIMITS.kg)) return null;

  const m2 = (cm / 100) ** 2;
  // Categorise the rounded value so the label always agrees with the number shown.
  const bmi = round1(kg / m2);
  return {
    bmi,
    category: CATEGORIES.find((c) => bmi < c.max),
    healthyKg: [18.5 * m2, 24.9 * m2],
  };
}
