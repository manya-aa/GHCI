// src/App.jsx
import React, { useState, useMemo } from "react";

const initialTransactions = [
  { id: 1, date: "2025-11-01", description: "Zomato", amount: 650, category: "Dining" },
  { id: 2, date: "2025-11-02", description: "Uber", amount: 220, category: "Travel" },
  { id: 3, date: "2025-11-03", description: "BigBazaar", amount: 1800, category: "Groceries" },
  { id: 4, date: "2025-11-04", description: "Netflix", amount: 499, category: "Entertainment" },
  { id: 5, date: "2025-11-05", description: "Amazon", amount: 1200, category: "Shopping" },
];

const categories = ["Dining", "Travel", "Groceries", "Entertainment", "Shopping", "Bills", "Others"];

function App() {
  const [activeTab, setActiveTab] = useState("upload");
  const [fileName, setFileName] = useState("");
  const [transactions, setTransactions] = useState(initialTransactions);
  const [monthlyBudget, setMonthlyBudget] = useState(10000);

  // ---- Derived Analytics ----
  const totalSpent = useMemo(
    () => transactions.reduce((sum, t) => sum + t.amount, 0),
    [transactions]
  );

  const categoryTotals = useMemo(() => {
    const map = {};
    transactions.forEach((t) => {
      map[t.category] = (map[t.category] || 0) + t.amount;
    });
    return map;
  }, [transactions]);

  const topCategories = useMemo(
    () =>
      Object.entries(categoryTotals)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 3),
    [categoryTotals]
  );

  const suspiciousTransactions = useMemo(
    () => transactions.filter((t) => t.amount >= 1500),
    [transactions]
  );

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFileName(file.name);

    // Here you would parse the statement and setTransactions()
    // For now we just keep dummy data.
  };

  const updateCategory = (id, newCategory) => {
    setTransactions((prev) =>
      prev.map((t) => (t.id === id ? { ...t, category: newCategory } : t))
    );
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-50 flex flex-col">
      {/* Top Navbar */}
      <header className="w-full border-b border-slate-700 bg-slate-900/80 backdrop-blur sticky top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-xl bg-emerald-500 flex items-center justify-center text-xl font-bold">
              ₹
            </span>
            <div>
              <h1 className="font-semibold text-lg">IntelliSpend</h1>
              <p className="text-xs text-slate-400">
                Smart budgeting &amp; spending insights
              </p>
            </div>
          </div>

          <nav className="flex gap-2 text-sm">
            <TabButton label="Upload" active={activeTab === "upload"} onClick={() => setActiveTab("upload")} />
            <TabButton label="Transactions" active={activeTab === "transactions"} onClick={() => setActiveTab("transactions")} />
            <TabButton label="Dashboard" active={activeTab === "dashboard"} onClick={() => setActiveTab("dashboard")} />
            <TabButton label="Corrections" active={activeTab === "corrections"} onClick={() => setActiveTab("corrections")} />
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl mx-auto w-full px-4 py-6 space-y-6">
        {activeTab === "upload" && (
          <UploadScreen fileName={fileName} onFileUpload={handleFileUpload} />
        )}

        {activeTab === "transactions" && (
          <TransactionsView
            transactions={transactions}
            onUpdateCategory={updateCategory}
          />
        )}

        {activeTab === "dashboard" && (
          <Dashboard
            monthlyBudget={monthlyBudget}
            setMonthlyBudget={setMonthlyBudget}
            totalSpent={totalSpent}
            topCategories={topCategories}
            categoryTotals={categoryTotals}
            suspiciousTransactions={suspiciousTransactions}
          />
        )}

        {activeTab === "corrections" && (
          <CorrectionInterface
            transactions={transactions}
            onUpdateCategory={updateCategory}
          />
        )}
      </main>

      <footer className="border-t border-slate-800 text-xs text-slate-500 py-3 text-center">
        IntelliSpend · Simple, user-friendly budgeting UI
      </footer>
    </div>
  );
}

/* ----------------- Components ------------------ */

function TabButton({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1 rounded-full border text-xs md:text-sm transition
      ${active
          ? "bg-emerald-500 text-slate-900 border-emerald-400"
          : "border-slate-700 text-slate-300 hover:bg-slate-800"
        }`}
    >
      {label}
    </button>
  );
}

/* 1. Upload Screen */
function UploadScreen({ fileName, onFileUpload }) {
  return (
    <section className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 flex flex-col md:flex-row md:items-center gap-6">
      <div className="flex-1 space-y-3">
        <h2 className="text-xl font-semibold">1. Upload Bank Statement</h2>
        <p className="text-sm text-slate-300 max-w-lg">
          Upload your bank statement (PDF/CSV) with one click. We&apos;ll read
          the transactions, categorize them, and generate insights for you.
        </p>
        <ul className="text-xs text-slate-400 list-disc list-inside">
          <li>Your data is processed securely.</li>
          <li>No credentials required — just export from your bank.</li>
        </ul>
      </div>

      <div className="w-full md:w-72">
        <label className="w-full flex flex-col items-center justify-center gap-3 border-2 border-dashed border-slate-600 rounded-2xl px-4 py-8 cursor-pointer hover:border-emerald-400 hover:bg-slate-800/70 transition">
          <span className="text-4xl">📄</span>
          <span className="text-sm font-medium">
            {fileName || "Click to upload statement"}
          </span>
          <span className="text-[11px] text-slate-400">
            Supported: .csv, .xls, .xlsx, .pdf
          </span>
          <input type="file" className="hidden" onChange={onFileUpload} />
        </label>
      </div>
    </section>
  );
}

/* 2. Categorized Transactions View */
function TransactionsView({ transactions, onUpdateCategory }) {
  return (
    <section className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 space-y-4">
      <div className="flex justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-semibold">2. Categorized Transactions</h2>
          <p className="text-sm text-slate-300">
            All your transactions with clear category tags like Dining, Travel,
            Groceries, etc.
          </p>
        </div>
        <span className="text-xs text-slate-400">
          {transactions.length} transactions
        </span>
      </div>

      <div className="overflow-x-auto rounded-xl border border-slate-700">
        <table className="min-w-full text-sm">
          <thead className="bg-slate-900">
            <tr className="text-left text-xs uppercase tracking-wide text-slate-400">
              <th className="px-3 py-2">Date</th>
              <th className="px-3 py-2">Description</th>
              <th className="px-3 py-2">Amount</th>
              <th className="px-3 py-2">Category</th>
            </tr>
          </thead>
          <tbody>
            {transactions.map((t) => (
              <tr
                key={t.id}
                className="border-t border-slate-800 hover:bg-slate-900/60"
              >
                <td className="px-3 py-2 text-slate-300">{t.date}</td>
                <td className="px-3 py-2">{t.description}</td>
                <td className="px-3 py-2 font-medium">₹{t.amount}</td>
                <td className="px-3 py-2">
                  <select
                    value={t.category}
                    onChange={(e) => onUpdateCategory(t.id, e.target.value)}
                    className="bg-slate-900 border border-slate-700 rounded-full px-3 py-1 text-xs"
                  >
                    {categories.map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </td>
              </tr>
            ))}

            {transactions.length === 0 && (
              <tr>
                <td
                  className="px-3 py-6 text-center text-slate-400 text-sm"
                  colSpan={4}
                >
                  No transactions yet. Upload a statement to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/* 3. Dashboard & Analytics */
function Dashboard({
  monthlyBudget,
  setMonthlyBudget,
  totalSpent,
  topCategories,
  categoryTotals,
  suspiciousTransactions,
}) {
  const remaining = Math.max(monthlyBudget - totalSpent, 0);
  const spentPercent = Math.min((totalSpent / monthlyBudget) * 100, 100);

  // simple data for chart: convert categoryTotals to array
  const categoryArray = Object.entries(categoryTotals);

  return (
    <section className="space-y-4">
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
        <h2 className="text-xl font-semibold mb-2">
          3. Dashboard &amp; Analytics
        </h2>
        <p className="text-sm text-slate-300 mb-4">
          Monthly spending overview, top categories, patterns, budget
          suggestions, and alerts for unusual or suspicious spending.
        </p>

        <div className="grid md:grid-cols-3 gap-4">
          {/* Monthly spending card */}
          <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 space-y-3">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-semibold">Monthly Spending</h3>
              <span className="text-[11px] text-slate-400">This month</span>
            </div>

            <div className="text-2xl font-bold">₹{totalSpent}</div>
            <div className="text-xs text-slate-400">
              Budget: ₹
              <input
                type="number"
                className="bg-transparent border-b border-slate-600 w-20 text-xs ml-1"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(Number(e.target.value) || 0)}
              />
            </div>

            <div className="w-full h-2 rounded-full bg-slate-700 overflow-hidden">
              <div
                className={`h-full ${
                  spentPercent > 90 ? "bg-red-500" : "bg-emerald-500"
                }`}
                style={{ width: `${spentPercent}%` }}
              />
            </div>
            <div className="flex justify-between text-[11px] text-slate-400">
              <span>Spent {spentPercent.toFixed(0)}%</span>
              <span>Left ₹{remaining}</span>
            </div>
          </div>

          {/* Top categories */}
          <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold">Top Categories</h3>
            <ul className="space-y-2 text-xs">
              {topCategories.map(([name, amount]) => (
                <li
                  key={name}
                  className="flex justify-between items-center bg-slate-800 rounded-lg px-3 py-2"
                >
                  <span>{name}</span>
                  <span className="font-medium">₹{amount}</span>
                </li>
              ))}
              {topCategories.length === 0 && (
                <li className="text-slate-400 text-xs">
                  No data yet. Upload a statement.
                </li>
              )}
            </ul>
          </div>

          {/* Budget suggestion / alerts */}
          <div className="bg-slate-900/60 border border-slate-700 rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-semibold">Suggestions &amp; Alerts</h3>
            <ul className="text-xs space-y-2">
              {spentPercent > 100 && (
                <li className="text-red-400">
                  • You&apos;ve exceeded your monthly budget. Consider lowering
                  spending in top categories.
                </li>
              )}
              {spentPercent <= 100 && spentPercent >= 80 && (
                <li className="text-amber-300">
                  • You&apos;re close to your budget limit. Try reducing
                  discretionary spending.
                </li>
              )}
              {spentPercent < 80 && (
                <li className="text-emerald-300">
                  • Good job! You&apos;re within your budget. Keep tracking to
                  maintain this trend.
                </li>
              )}
              {suspiciousTransactions.length > 0 && (
                <li className="text-pink-300">
                  • {suspiciousTransactions.length} transaction(s) above ₹1500
                  detected. Review them in the Alerts section.
                </li>
              )}
            </ul>
          </div>
        </div>

        {/* Simple bar chart for category totals */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold mb-3">Spending by Category</h3>
          {categoryArray.length === 0 ? (
            <p className="text-xs text-slate-400">
              No data to show. Upload a statement.
            </p>
          ) : (
            <div className="flex items-end gap-4 h-40">
              {categoryArray.map(([name, amount]) => {
                const max = Math.max(...categoryArray.map(([, v]) => v));
                const height = (amount / max) * 100;
                return (
                  <div key={name} className="flex-1 flex flex-col items-center">
                    <div
                      className="w-6 md:w-8 rounded-t-md bg-emerald-500"
                      style={{ height: `${height}%` }}
                    />
                    <span className="mt-1 text-[10px] text-center text-slate-300">
                      {name}
                    </span>
                    <span className="text-[10px] text-slate-500">
                      ₹{amount}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Suspicious / unusual spending list */}
      <div className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold">
            Alerts for Unusual / Suspicious Spending
          </h3>
          <span className="text-[11px] text-slate-400">
            Threshold: ₹1500+
          </span>
        </div>

        {suspiciousTransactions.length === 0 ? (
          <p className="text-xs text-emerald-300">
            ✅ No suspicious high-value transactions detected.
          </p>
        ) : (
          <div className="space-y-2 text-xs">
            {suspiciousTransactions.map((t) => (
              <div
                key={t.id}
                className="flex justify-between items-center bg-slate-900/70 border border-red-500/50 rounded-lg px-3 py-2"
              >
                <div>
                  <p className="font-medium">
                    {t.description} • ₹{t.amount}
                  </p>
                  <p className="text-[11px] text-slate-400">
                    {t.date} · Category: {t.category}
                  </p>
                </div>
                <span className="text-[11px] text-red-300 font-semibold">
                  Review
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

/* 4. Correction Interface */
function CorrectionInterface({ transactions, onUpdateCategory }) {
  return (
    <section className="bg-slate-800/60 border border-slate-700 rounded-2xl p-6 space-y-4">
      <h2 className="text-xl font-semibold">4. Correction Interface</h2>
      <p className="text-sm text-slate-300">
        If a category is wrong, users can manually correct it here. Changes are
        instantly reflected in the Dashboard.
      </p>

      <div className="space-y-3">
        {transactions.map((t) => (
          <div
            key={t.id}
            className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-900/70 border border-slate-700 rounded-xl px-4 py-3"
          >
            <div>
              <p className="text-sm font-medium">
                {t.description} • ₹{t.amount}
              </p>
              <p className="text-[11px] text-slate-400">{t.date}</p>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-400">Category:</span>
              <select
                value={t.category}
                onChange={(e) => onUpdateCategory(t.id, e.target.value)}
                className="bg-slate-900 border border-slate-700 rounded-full px-3 py-1"
              >
                {categories.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
          </div>
        ))}

        {transactions.length === 0 && (
          <p className="text-xs text-slate-400">
            No transactions yet. Upload a statement first.
          </p>
        )}
      </div>
    </section>
  );
}

export default App;