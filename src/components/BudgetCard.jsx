
const BudgetCard = ({ category, spent, limit }) => {
  const percentage = limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;
  const overBudget = limit > 0 && spent > limit;

  return (
    <div
      className={`rounded-2xl border p-4 ${
        overBudget ? "border-red-400 bg-red-50" : "border-slate-200 bg-slate-50"
      }`}
    >
      <div className="flex justify-between items-center mb-3">
        <h3 className="font-semibold text-slate-800">{category}</h3>
        <span
          className={`text-xs px-2 py-1 rounded-full ${
            overBudget ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
          }`}
        >
          {overBudget ? "Exceeded" : "On Track"}
        </span>
      </div>

      <p className="text-sm text-slate-600 mb-1">Spent: ${spent.toFixed(2)}</p>
      <p className="text-sm text-slate-600 mb-3">Limit: ${limit.toFixed(2)}</p>

      <div className="w-full h-3 bg-slate-200 rounded-full overflow-hidden">
        <div
          className={`h-full ${overBudget ? "bg-red-500" : "bg-indigo-500"}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

export default BudgetCard;