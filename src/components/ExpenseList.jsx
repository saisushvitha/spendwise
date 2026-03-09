import { useState } from "react";

const ExpenseList = ({ expenses, onDeleteExpense, onUpdateExpense }) => {
  const [editingId, setEditingId] = useState(null);
  const [editedExpense, setEditedExpense] = useState({
    category: "",
    amount: "",
  });

  const startEdit = (expense) => {
    setEditingId(expense.id);
    setEditedExpense({
      category: expense.category,
      amount: expense.amount,
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditedExpense({
      category: "",
      amount: "",
    });
  };

  const saveEdit = (id) => {
    if (!editedExpense.amount || Number(editedExpense.amount) <= 0) return;

    onUpdateExpense(id, {
      category: editedExpense.category,
      amount: Number(editedExpense.amount),
    });

    cancelEdit();
  };

  if (!expenses.length) {
    return (
      <div className="text-slate-500 text-center py-8">
        No expenses added yet.
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {expenses.map((exp) => {
        const isEditing = editingId === exp.id;

        return (
          <div
            key={exp.id}
            className="border border-slate-200 rounded-xl p-4 bg-white"
          >
            {isEditing ? (
              <div className="space-y-3">
                <select
                  value={editedExpense.category}
                  onChange={(e) =>
                    setEditedExpense({
                      ...editedExpense,
                      category: e.target.value,
                    })
                  }
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                >
                  <option value="Groceries">Groceries</option>
                  <option value="Online Shopping">Online Shopping</option>
                  <option value="Dresses">Dresses</option>
                  <option value="Food Orders">Food Orders</option>
                  <option value="Activities">Activities</option>
                </select>

                <input
                  type="number"
                  value={editedExpense.amount}
                  onChange={(e) =>
                    setEditedExpense({
                      ...editedExpense,
                      amount: e.target.value,
                    })
                  }
                  className="w-full border border-slate-300 rounded-xl px-3 py-2"
                />

                <div className="flex gap-2">
                  <button
                    onClick={() => saveEdit(exp.id)}
                    className="bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700"
                  >
                    Save
                  </button>
                  <button
                    onClick={cancelEdit}
                    className="bg-slate-200 text-slate-700 px-4 py-2 rounded-xl hover:bg-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium text-slate-800">{exp.category}</p>
                  <p className="text-sm text-slate-500">
                    ${Number(exp.amount).toFixed(2)}
                  </p>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => startEdit(exp)}
                    className="bg-blue-100 text-blue-700 px-3 py-2 rounded-xl hover:bg-blue-200"
                  >
                    Edit
                  </button>
                  <button
                    onClick={() => onDeleteExpense(exp.id)}
                    className="bg-red-100 text-red-700 px-3 py-2 rounded-xl hover:bg-red-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default ExpenseList;