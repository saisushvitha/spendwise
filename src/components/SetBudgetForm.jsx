import React, { useEffect, useState } from "react";
import { db } from "../firebase";
import { doc, setDoc, deleteDoc, getDoc } from "firebase/firestore";
import { toast } from "react-toastify";

function SetBudgetForm({ categories, onBudgetSaved, user }) {
  const [limits, setLimits] = useState({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (user?.uid) {
      loadBudgets();
    }
  }, [user]);

  const loadBudgets = async () => {
    try {
      const loadedLimits = {};

      await Promise.all(
        categories.map(async (cat) => {
          const budgetRef = doc(db, "budgets", `${user.uid}_${cat}`);
          const budgetSnap = await getDoc(budgetRef);

          if (budgetSnap.exists()) {
            loadedLimits[cat] = budgetSnap.data().limit;
          } else {
            loadedLimits[cat] = "";
          }
        })
      );

      setLimits(loadedLimits);
    } catch (error) {
      console.error("Error loading budgets:", error);
      toast.error("Failed to load budget limits");
    }
  };

  const handleChange = (category, value) => {
    setLimits((prev) => ({
      ...prev,
      [category]: value,
    }));
  };

  const saveBudgets = async () => {
    try {
      setLoading(true);

      await Promise.all(
        categories.map(async (cat) => {
          const rawValue = limits[cat];
          const limit =
            rawValue === "" || rawValue === undefined ? 0 : Number(rawValue);

          await setDoc(
            doc(db, "budgets", `${user.uid}_${cat}`),
            {
              userId: user.uid,
              category: cat,
              limit,
            },
            { merge: true }
          );
        })
      );

      toast.success("Budget limits saved");
      await loadBudgets();
      if (onBudgetSaved) await onBudgetSaved();
    } catch (error) {
      console.error("Error saving budgets:", error);
      toast.error("Failed to save budget limits");
    } finally {
      setLoading(false);
    }
  };

  const deleteSingleBudget = async (category) => {
    try {
      await deleteDoc(doc(db, "budgets", `${user.uid}_${category}`));

      setLimits((prev) => ({
        ...prev,
        [category]: "",
      }));

      toast.success(`${category} budget removed`);
      await loadBudgets();
      if (onBudgetSaved) await onBudgetSaved();
    } catch (error) {
      console.error("Error deleting budget:", error);
      toast.error("Failed to delete budget");
    }
  };

  const resetAllBudgets = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete all budget limits?"
    );
    if (!confirmed) return;

    try {
      await Promise.all(
        categories.map((cat) =>
          deleteDoc(doc(db, "budgets", `${user.uid}_${cat}`))
        )
      );

      const cleared = {};
      categories.forEach((cat) => {
        cleared[cat] = "";
      });

      setLimits(cleared);

      toast.success("All budget limits deleted");
      await loadBudgets();
      if (onBudgetSaved) await onBudgetSaved();
    } catch (error) {
      console.error("Error resetting budgets:", error);
      toast.error("Failed to reset budgets");
    }
  };

  return (
    <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
      <div className="flex items-center justify-between mb-4 gap-3">
        <h2 className="text-xl font-bold">Set Monthly Budget Limits</h2>
        <button
          onClick={resetAllBudgets}
          className="text-sm bg-red-100 text-red-700 px-3 py-2 rounded-xl hover:bg-red-200"
        >
          Delete All
        </button>
      </div>

      <div className="space-y-4">
        {categories.map((cat) => (
          <div key={cat} className="flex items-center justify-between gap-3">
            <label className="text-slate-700 w-40">{cat}</label>

            <input
              type="number"
              placeholder="0"
              value={limits[cat] ?? ""}
              onChange={(e) => handleChange(cat, e.target.value)}
              className="border rounded-xl px-3 py-2 w-32"
            />

            <button
              onClick={() => deleteSingleBudget(cat)}
              className="text-sm bg-slate-100 text-slate-700 px-3 py-2 rounded-xl hover:bg-slate-200"
            >
              Delete
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={saveBudgets}
        disabled={loading}
        className="mt-5 bg-indigo-600 text-white px-4 py-2 rounded-xl hover:bg-indigo-700 disabled:opacity-60"
      >
        {loading ? "Saving..." : "Save Budgets"}
      </button>
    </div>
  );
}

export default SetBudgetForm;