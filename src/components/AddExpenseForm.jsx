import React, { useState } from "react";
import { db, auth } from "../firebase";
import { collection, addDoc, Timestamp } from "firebase/firestore";

const AddExpenseForm = ({ onNewExpense, categories }) => {
  const [expense, setExpense] = useState({
    category: categories[0],
    amount: "",
  });

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!expense.amount || Number(expense.amount) <= 0) return;

    await addDoc(collection(db, "expenses"), {
      userId: auth.currentUser.uid,
      category: expense.category,
      amount: parseFloat(expense.amount),
      date: Timestamp.now(),
    });

    setExpense({ category: categories[0], amount: "" });
    onNewExpense();
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6">
      <h2 className="text-xl font-bold text-slate-800 mb-4">Add Expense</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Category
          </label>
          <select
            value={expense.category}
            onChange={(e) =>
              setExpense({ ...expense, category: e.target.value })
            }
            className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          >
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1">
            Amount
          </label>
          <input
            type="number"
            placeholder="Enter amount"
            value={expense.amount}
            onChange={(e) =>
              setExpense({ ...expense, amount: e.target.value })
            }
            className="w-full border border-slate-300 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
          />
        </div>

        <button
          type="submit"
          className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition"
        >
          Add Expense
        </button>
      </form>
    </div>
  );
}

export default AddExpenseForm;