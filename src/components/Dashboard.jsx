import React, { useMemo } from "react";
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  AlertCircle,
  DollarSign,
  Home,
  Zap,
  Droplet,
  Wifi,
  Phone,
  CreditCard,
} from "lucide-react";
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";
import { format, startOfMonth, endOfMonth, isWithinInterval } from "date-fns";
import { nl } from "date-fns/locale";
import "./Dashboard.css";

const Dashboard = ({ transactions, categories, budgetLimits, debts }) => {
  const currentMonth = useMemo(() => {
    const now = new Date();
    return {
      start: startOfMonth(now),
      end: endOfMonth(now),
      name: format(now, "MMMM yyyy", { locale: nl }),
    };
  }, []);

  const monthTransactions = useMemo(() => {
    return transactions.filter((t) => {
      const transDate = new Date(t.date);
      return isWithinInterval(transDate, {
        start: currentMonth.start,
        end: currentMonth.end,
      });
    });
  }, [transactions, currentMonth]);

  const totals = useMemo(() => {
    let income = 0;
    let expenses = 0;

    monthTransactions.forEach((t) => {
      if (t.type === "income") {
        income += t.amount;
      } else {
        expenses += t.amount;
      }
    });

    return {
      income,
      expenses,
      balance: income - expenses,
      savings:
        income > 0 ? (((income - expenses) / income) * 100).toFixed(1) : 0,
    };
  }, [monthTransactions]);

  // Debt calculations
  const debtSummary = useMemo(() => {
    const activeDebts = debts?.filter((d) => !d.completed) || [];
    const totalDebt = activeDebts.reduce((sum, d) => sum + d.currentAmount, 0);
    const monthlyPayments = activeDebts.reduce(
      (sum, d) => sum + d.monthlyPayment,
      0
    );

    return {
      totalDebt,
      monthlyPayments,
      activeCount: activeDebts.length,
    };
  }, [debts]);

  const categoryBreakdown = useMemo(() => {
    const breakdown = {};

    monthTransactions
      .filter((t) => t.type === "expense")
      .forEach((t) => {
        breakdown[t.category] = (breakdown[t.category] || 0) + t.amount;
      });

    return Object.entries(breakdown)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [monthTransactions]);

  const alerts = useMemo(() => {
    const warnings = [];

    Object.entries(budgetLimits).forEach(([category, limit]) => {
      const spent =
        categoryBreakdown.find((c) => c.name === category)?.value || 0;
      const percentage = (spent / limit) * 100;

      if (percentage >= 90) {
        warnings.push({
          category,
          spent,
          limit,
          percentage: percentage.toFixed(0),
        });
      }
    });

    return warnings;
  }, [categoryBreakdown, budgetLimits]);

  const COLORS = [
    "#667eea",
    "#764ba2",
    "#f093fb",
    "#4facfe",
    "#43e97b",
    "#fa709a",
    "#fee140",
    "#30cfd0",
  ];

  const getCategoryIcon = (category) => {
    const icons = {
      Huur: Home,
      Energie: Zap,
      Water: Droplet,
      Internet: Wifi,
      Telefoon: Phone,
      Salaris: DollarSign,
      Toeslagen: Wallet,
    };
    return icons[category] || Wallet;
  };

  return (
    <div className="dashboard">
      <h2 className="section-title">Dashboard - {currentMonth.name}</h2>

      {/* Alerts */}
      {alerts.length > 0 && (
        <div className="alerts-section">
          {alerts.map((alert, index) => (
            <div key={index} className="alert-card">
              <AlertCircle size={20} />
              <div>
                <strong>{alert.category}</strong> heeft {alert.percentage}% van
                je budget bereikt
                <br />
                <span className="alert-details">
                  €{alert.spent.toFixed(2)} / €{alert.limit.toFixed(2)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Summary Cards */}
      <div className="summary-grid">
        <div className="summary-card income">
          <div className="card-icon">
            <TrendingUp size={24} />
          </div>
          <div className="card-content">
            <p className="card-label">Inkomen</p>
            <h3 className="card-value">€{totals.income.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card expense">
          <div className="card-icon">
            <TrendingDown size={24} />
          </div>
          <div className="card-content">
            <p className="card-label">Uitgaven</p>
            <h3 className="card-value">€{totals.expenses.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card balance">
          <div className="card-icon">
            <Wallet size={24} />
          </div>
          <div className="card-content">
            <p className="card-label">Saldo</p>
            <h3 className="card-value">€{totals.balance.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card debt">
          <div className="card-icon">
            <CreditCard size={24} />
          </div>
          <div className="card-content">
            <p className="card-label">Totaal Schuld</p>
            <h3 className="card-value">€{debtSummary.totalDebt.toFixed(2)}</h3>
            <p className="card-sublabel">
              {debtSummary.activeCount} actieve schulden
            </p>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="charts-grid">
        {/* Pie Chart */}
        <div className="chart-card">
          <h3 className="chart-title">Uitgaven per Categorie</h3>
          {categoryBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryBreakdown}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>
                    `${name} ${(percent * 100).toFixed(0)}%`
                  }
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryBreakdown.map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">Nog geen uitgaven deze maand</div>
          )}
        </div>

        {/* Top Categories */}
        <div className="chart-card">
          <h3 className="chart-title">Top 5 Uitgaven</h3>
          <div className="top-categories">
            {categoryBreakdown.slice(0, 5).map((cat, index) => {
              const Icon = getCategoryIcon(cat.name);
              const limit = budgetLimits[cat.name];
              const percentage = limit
                ? ((cat.value / limit) * 100).toFixed(0)
                : 0;

              return (
                <div key={index} className="category-item">
                  <div className="category-header">
                    <div className="category-info">
                      <Icon size={20} />
                      <span className="category-name">{cat.name}</span>
                    </div>
                    <span className="category-amount">
                      €{cat.value.toFixed(2)}
                    </span>
                  </div>
                  {limit && (
                    <div className="category-progress">
                      <div
                        className="progress-bar"
                        style={{
                          width: `${Math.min(percentage, 100)}%`,
                          backgroundColor:
                            percentage > 90
                              ? "#ef4444"
                              : percentage > 75
                              ? "#f59e0b"
                              : "#10b981",
                        }}
                      />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="recent-transactions">
        <h3 className="chart-title">Recente Transacties</h3>
        <div className="transactions-list">
          {monthTransactions
            .slice(-10)
            .reverse()
            .map((transaction, index) => (
              <div key={index} className="transaction-item">
                <div className="transaction-info">
                  <span className="transaction-category">
                    {transaction.category}
                  </span>
                  <span className="transaction-date">
                    {format(new Date(transaction.date), "dd MMM yyyy", {
                      locale: nl,
                    })}
                  </span>
                </div>
                <span className={`transaction-amount ${transaction.type}`}>
                  {transaction.type === "income" ? "+" : "-"}€
                  {transaction.amount.toFixed(2)}
                </span>
              </div>
            ))}
          {monthTransactions.length === 0 && (
            <div className="no-data">Nog geen transacties deze maand</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
