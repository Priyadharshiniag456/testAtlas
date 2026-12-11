import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import './NutritionChart.css';

const DEFAULT_COLORS = ['#219184', '#E99A2C', '#E76F51', '#A84874'];

function CustomTooltip({ active, payload, label, unit = '' }) {
  if (!active || !payload || !payload.length) return null;
  return (
    <div className="chart-tooltip">
      {label && <p className="chart-tooltip-label">{label}</p>}
      {payload.map((entry) => (
        <div key={entry.name} className="chart-tooltip-row">
          <span className="chart-tooltip-dot" style={{ background: entry.color || '#D5ED8B' }} />
          <span>{entry.name}:</span>
          <strong>
            {typeof entry.value === 'number' ? Math.round(entry.value * 10) / 10 : entry.value}
            {unit}
          </strong>
        </div>
      ))}
    </div>
  );
}

export default function NutritionChart({
  type = 'area',
  data = [],
  dataKey = 'calories',
  xKey = 'label',
  height = 260,
  unit = ' kcal',
  colors = DEFAULT_COLORS,
  barColors,
}) {
  if (!data || data.length === 0) {
    return (
      <div className="chart-empty">
        <p>No tracking records available for this chart yet.</p>
      </div>
    );
  }

  return (
    <div className="nutrition-chart-wrap" style={{ height }}>
      <ResponsiveContainer width="100%" height="100%">
        {type === 'area' ? (
          <AreaChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id="nutrifyAreaFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#219184" stopOpacity={0.34} />
                <stop offset="55%" stopColor="#D5ED8B" stopOpacity={0.18} />
                <stop offset="95%" stopColor="#E76F51" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,63,53,0.08)" vertical={false} />
            <XAxis dataKey={xKey} stroke="#87918A" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#87918A" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip unit={unit} />} />
            <Area
              type="monotone"
              dataKey={dataKey}
              name="Value"
              stroke="#219184"
              strokeWidth={3}
              fill="url(#nutrifyAreaFill)"
              activeDot={{ r: 6, fill: '#E76F51', stroke: '#FFFFFF', strokeWidth: 2 }}
            />
          </AreaChart>
        ) : type === 'bar' ? (
          <BarChart data={data} margin={{ top: 10, right: 12, left: -14, bottom: 0 }}>
            <defs>
              <linearGradient id="nutrifyBarGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#219184" />
                <stop offset="100%" stopColor="#173F35" />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="rgba(23,63,53,0.08)" vertical={false} />
            <XAxis dataKey={xKey} stroke="#87918A" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="#87918A" fontSize={12} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip unit={unit} />} />
            <Bar dataKey={dataKey} name="Value" fill="url(#nutrifyBarGrad)" radius={[10, 10, 0, 0]} maxBarSize={44}>
              {barColors &&
                data.map((entry, idx) => (
                  <Cell key={entry[xKey] || idx} fill={barColors[idx % barColors.length]} />
                ))}
            </Bar>
          </BarChart>
        ) : (
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={56}
              outerRadius={88}
              paddingAngle={5}
            >
              {data.map((entry, idx) => (
                <Cell key={entry.name} fill={colors[idx % colors.length]} />
              ))}
            </Pie>
            <Tooltip content={<CustomTooltip unit={unit} />} />
          </PieChart>
        )}
      </ResponsiveContainer>
    </div>
  );
}
