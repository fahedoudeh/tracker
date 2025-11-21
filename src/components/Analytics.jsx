import React, { useMemo, useState } from 'react';
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { format, startOfMonth, endOfMonth, subMonths, eachMonthOfInterval } from 'date-fns';
import { nl } from 'date-fns/locale';
import { TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import './Analytics.css';

const Analytics = ({ transactions, categories }) => {
  const [timeRange, setTimeRange] = useState('6'); // months

  const monthlyData = useMemo(() => {
    const months = parseInt(timeRange);
    const endDate = new Date();
    const startDate = subMonths(endDate, months - 1);
    
    const monthsArray = eachMonthOfInterval({ start: startDate, end: endDate });
    
    return monthsArray.map(month => {
      const monthStart = startOfMonth(month);
      const monthEnd = endOfMonth(month);
      
      const monthTransactions = transactions.filter(t => {
        const tDate = new Date(t.date);
        return tDate >= monthStart && tDate <= monthEnd;
      });

      const income = monthTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
      
      const expenses = monthTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

      return {
        month: format(month, 'MMM yy', { locale: nl }),
        inkomen: income,
        uitgaven: expenses,
        saldo: income - expenses
      };
    });
  }, [transactions, timeRange]);

  const categoryData = useMemo(() => {
    const categoryTotals = {};
    
    transactions.forEach(t => {
      if (t.type === 'expense') {
        categoryTotals[t.category] = (categoryTotals[t.category] || 0) + t.amount;
      }
    });

    return Object.entries(categoryTotals)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);
  }, [transactions]);

  const incomeBreakdown = useMemo(() => {
    const incomeTotals = {};
    
    transactions.forEach(t => {
      if (t.type === 'income') {
        incomeTotals[t.category] = (incomeTotals[t.category] || 0) + t.amount;
      }
    });

    return Object.entries(incomeTotals)
      .map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const insights = useMemo(() => {
    if (monthlyData.length < 2) return null;

    const latestMonth = monthlyData[monthlyData.length - 1];
    const previousMonth = monthlyData[monthlyData.length - 2];

    const incomeChange = latestMonth.inkomen - previousMonth.inkomen;
    const expenseChange = latestMonth.uitgaven - previousMonth.uitgaven;
    const savingsRate = latestMonth.inkomen > 0 
      ? ((latestMonth.saldo / latestMonth.inkomen) * 100).toFixed(1)
      : 0;

    const avgIncome = monthlyData.reduce((sum, m) => sum + m.inkomen, 0) / monthlyData.length;
    const avgExpenses = monthlyData.reduce((sum, m) => sum + m.uitgaven, 0) / monthlyData.length;

    return {
      incomeChange,
      expenseChange,
      savingsRate,
      avgIncome,
      avgExpenses
    };
  }, [monthlyData]);

  const COLORS = ['#667eea', '#764ba2', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#fee140', '#30cfd0'];

  return (
    <div className="analytics-page">
      <div className="page-header">
        <h2 className="section-title">Analyses & Inzichten</h2>
        <div className="time-range-selector">
          <Calendar size={20} />
          <select value={timeRange} onChange={(e) => setTimeRange(e.target.value)}>
            <option value="3">3 Maanden</option>
            <option value="6">6 Maanden</option>
            <option value="12">12 Maanden</option>
            <option value="24">24 Maanden</option>
          </select>
        </div>
      </div>

      {/* Insights Cards */}
      {insights && (
        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-header">
              <span className="insight-label">Spaarpercentage</span>
              <TrendingUp size={20} />
            </div>
            <div className="insight-value">{insights.savingsRate}%</div>
            <div className="insight-subtitle">Van je inkomen</div>
          </div>

          <div className="insight-card">
            <div className="insight-header">
              <span className="insight-label">Gem. Inkomen</span>
              <TrendingUp size={20} />
            </div>
            <div className="insight-value">€{insights.avgIncome.toFixed(0)}</div>
            <div className="insight-subtitle">Per maand</div>
          </div>

          <div className="insight-card">
            <div className="insight-header">
              <span className="insight-label">Gem. Uitgaven</span>
              <TrendingDown size={20} />
            </div>
            <div className="insight-value">€{insights.avgExpenses.toFixed(0)}</div>
            <div className="insight-subtitle">Per maand</div>
          </div>

          <div className="insight-card">
            <div className="insight-header">
              <span className="insight-label">Wijziging Inkomen</span>
              {insights.incomeChange >= 0 ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
            </div>
            <div className={`insight-value ${insights.incomeChange >= 0 ? 'positive' : 'negative'}`}>
              {insights.incomeChange >= 0 ? '+' : ''}€{insights.incomeChange.toFixed(0)}
            </div>
            <div className="insight-subtitle">T.o.v. vorige maand</div>
          </div>
        </div>
      )}

      {/* Monthly Trend Chart */}
      <div className="chart-card-large">
        <h3 className="chart-title">Maandelijks Overzicht</h3>
        <ResponsiveContainer width="100%" height={350}>
          <LineChart data={monthlyData}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis />
            <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
            <Legend />
            <Line 
              type="monotone" 
              dataKey="inkomen" 
              stroke="#10b981" 
              strokeWidth={3}
              name="Inkomen"
            />
            <Line 
              type="monotone" 
              dataKey="uitgaven" 
              stroke="#ef4444" 
              strokeWidth={3}
              name="Uitgaven"
            />
            <Line 
              type="monotone" 
              dataKey="saldo" 
              stroke="#667eea" 
              strokeWidth={3}
              name="Saldo"
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Category Charts */}
      <div className="charts-row">
        {/* Expenses by Category */}
        <div className="chart-card-half">
          <h3 className="chart-title">Uitgaven per Categorie</h3>
          {categoryData.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={categoryData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {categoryData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">Nog geen uitgavendata</div>
          )}
        </div>

        {/* Income Breakdown */}
        <div className="chart-card-half">
          <h3 className="chart-title">Inkomen Breakdown</h3>
          {incomeBreakdown.length > 0 ? (
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={incomeBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
                <Bar dataKey="value" fill="#10b981" name="Inkomen" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="no-data">Nog geen inkomensdata</div>
          )}
        </div>
      </div>

      {/* Top Spending Categories */}
      <div className="chart-card-large">
        <h3 className="chart-title">Top Uitgavencategorieën</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={categoryData.slice(0, 8)} layout="horizontal">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" />
            <YAxis dataKey="name" type="category" width={120} />
            <Tooltip formatter={(value) => `€${value.toFixed(2)}`} />
            <Bar dataKey="value" fill="#667eea" />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default Analytics;
