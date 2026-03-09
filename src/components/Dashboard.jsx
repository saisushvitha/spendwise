import React, { useEffect, useRef, useState } from "react";
import { db } from "../firebase";
import {
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  updateDoc,
  getDoc,
} from "firebase/firestore";
import AddExpenseForm from "./AddExpenseForm";
import ExpenseList from "./ExpenseList";
import BudgetCard from "./BudgetCard";
import SetBudgetForm from "./SetBudgetForm";
import { toast, ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const categories = [
  "Groceries",
  "Online Shopping",
  "Dresses",
  "Food Orders",
  "Activities",
];

const Dashboard = ({ user, onLogout }) => {
  const [expenses, setExpenses] = useState([]);
  const [budgetData, setBudgetData] = useState({});
  const [loading, setLoading] = useState(true);
  const shownBudgetAlerts = useRef({});

  useEffect(() => {
    if (user?.uid) {
      fetchDashboardData();
    }
  }, [user]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);

      const expenseQuery = query(
        collection(db, "expenses"),
        where("userId", "==", user.uid)
      );

      const expenseSnap = await getDocs(expenseQuery);

      const expenseData = expenseSnap.docs.map((docSnap) => ({
        id: docSnap.id,
        ...docSnap.data(),
      }));

      expenseData.sort((a, b) => {
        const aTime = a.date?.seconds || 0;
        const bTime = b.date?.seconds || 0;
        return bTime - aTime;
      });

      const budgets = {};

      await Promise.all(
        categories.map(async (cat) => {
          const budgetRef = doc(db, "budgets", `${user.uid}_${cat}`);
          const budgetSnap = await getDoc(budgetRef);

          if (budgetSnap.exists()) {
            budgets[cat] = Number(budgetSnap.data().limit ?? 0);
          } else {
            budgets[cat] = 0;
          }
        })
      );

      const calculatedBudgets = {};

      categories.forEach((cat) => {
        const spent = expenseData
          .filter((e) => e.category === cat)
          .reduce((sum, e) => sum + Number(e.amount || 0), 0);

        const limit = budgets[cat] || 0;
        const isExceeded = limit > 0 && spent > limit;

        calculatedBudgets[cat] = {
          spent,
          limit,
        };

        if (isExceeded && !shownBudgetAlerts.current[cat]) {
          toast.error(
            `${cat} budget exceeded. Spent: $${spent.toFixed(2)}, Limit: $${limit.toFixed(2)}`
          );
          shownBudgetAlerts.current[cat] = true;
        }

        if (!isExceeded) {
          shownBudgetAlerts.current[cat] = false;
        }
      });

      setExpenses(expenseData);
      setBudgetData(calculatedBudgets);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      toast.error("Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const deleteExpense = async (expenseId) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this expense?"
    );
    if (!confirmed) return;

    try {
      await deleteDoc(doc(db, "expenses", expenseId));
      toast.success("Expense deleted successfully");
      await fetchDashboardData();
    } catch (error) {
      console.error("Error deleting expense:", error);
      toast.error("Failed to delete expense");
    }
  };

  const updateExpense = async (expenseId, updatedData) => {
    try {
      await updateDoc(doc(db, "expenses", expenseId), {
        category: updatedData.category,
        amount: Number(updatedData.amount),
      });
      toast.success("Expense updated successfully");
      await fetchDashboardData();
    } catch (error) {
      console.error("Error updating expense:", error);
      toast.error("Failed to update expense");
    }
  };

  const totalSpent = expenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  const totalBudget = Object.values(budgetData).reduce(
    (sum, item) => sum + Number(item.limit || 0),
    0
  );

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b sticky top-0 z-20">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-slate-800">SpendWise</h1>
            <p className="text-sm text-slate-500">Welcome, {user.email}</p>
          </div>

          <button
            onClick={onLogout}
            className="bg-slate-800 text-white px-4 py-2 rounded-xl hover:bg-slate-900 transition"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-slate-500 text-sm">Total Expenses</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">
              ${totalSpent.toFixed(2)}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-slate-500 text-sm">Total Budget</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">
              ${totalBudget.toFixed(2)}
            </h2>
          </div>

          <div className="bg-white rounded-2xl shadow-sm p-6">
            <p className="text-slate-500 text-sm">Categories</p>
            <h2 className="text-3xl font-bold text-slate-800 mt-2">
              {categories.length}
            </h2>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          <div className="lg:col-span-1">
            <SetBudgetForm
              categories={categories}
              onBudgetSaved={fetchDashboardData}
              user={user}
            />

            <AddExpenseForm
              onNewExpense={fetchDashboardData}
              categories={categories}
            />
          </div>

          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl shadow-sm p-6 mb-8">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Budget Overview
              </h2>

              <div className="grid sm:grid-cols-2 gap-4">
                {categories.map((cat) => (
                  <BudgetCard
                    key={cat}
                    category={cat}
                    spent={budgetData[cat]?.spent || 0}
                    limit={budgetData[cat]?.limit || 0}
                  />
                ))}
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-sm p-6">
              <h2 className="text-xl font-bold text-slate-800 mb-4">
                Recent Expenses
              </h2>

              {loading ? (
                <p className="text-slate-500">Loading expenses...</p>
              ) : (
                <ExpenseList
                  expenses={expenses}
                  categories={categories}
                  onDeleteExpense={deleteExpense}
                  onUpdateExpense={updateExpense}
                />
              )}
            </div>
          </div>
        </div>
      </main>

      <ToastContainer position="top-right" autoClose={4000} />
    </div>
  );
};

export default Dashboard;