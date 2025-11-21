import React, { useState, useMemo } from 'react';
import { Target, Plus, Edit2, Trash2, AlertCircle, TrendingUp } from 'lucide-react';
import './Budget.css';

const Budget = ({ budgetLimits, setBudgetLimits, categories, transactions }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({
    category: '',
    limit: ''
  });

  // Calculate spending per category for current month
  const currentMonthSpending = useMemo(() => {
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const spending = {};

    transactions
      .filter(t => t.type === 'expense' && new Date(t.date) >= monthStart)
      .forEach(t => {
        spending[t.category] = (spending[t.category] || 0) + t.amount;
      });

    return spending;
  }, [transactions]);

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newBudgets = {
      ...budgetLimits,
      [formData.category]: parseFloat(formData.limit)
    };

    setBudgetLimits(newBudgets);
    resetForm();
  };

  const resetForm = () => {
    setFormData({ category: '', limit: '' });
    setEditingCategory(null);
    setShowForm(false);
  };

  const handleEdit = (category, limit) => {
    setFormData({ category, limit: limit.toString() });
    setEditingCategory(category);
    setShowForm(true);
  };

  const handleDelete = (category) => {
    if (window.confirm(`Weet je zeker dat je het budget voor ${category} wilt verwijderen?`)) {
      const newBudgets = { ...budgetLimits };
      delete newBudgets[category];
      setBudgetLimits(newBudgets);
    }
  };

  const getStatus = (spent, limit) => {
    const percentage = (spent / limit) * 100;
    if (percentage >= 90) return 'danger';
    if (percentage >= 75) return 'warning';
    return 'good';
  };

  const budgetCategories = Object.entries(budgetLimits).map(([category, limit]) => {
    const spent = currentMonthSpending[category] || 0;
    const remaining = limit - spent;
    const percentage = (spent / limit) * 100;
    const status = getStatus(spent, limit);

    return { category, limit, spent, remaining, percentage, status };
  }).sort((a, b) => b.percentage - a.percentage);

  const totalBudget = Object.values(budgetLimits).reduce((sum, val) => sum + val, 0);
  const totalSpent = Object.values(currentMonthSpending).reduce((sum, val) => sum + val, 0);
  const totalRemaining = totalBudget - totalSpent;

  return (
    <div className="budget-page">
      <div className="page-header">
        <h2 className="section-title">Budget Beheer</h2>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Budget Toevoegen
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="budget-form-card">
          <h3>{editingCategory ? 'Budget Bewerken' : 'Nieuw Budget'}</h3>
          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label>Categorie</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  required
                  disabled={editingCategory !== null}
                >
                  <option value="">Selecteer categorie</option>
                  {categories.expenses.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Budget Limiet (€)</label>
                <input
                  type="number"
                  step="0.01"
                  value={formData.limit}
                  onChange={(e) => setFormData({ ...formData, limit: e.target.value })}
                  placeholder="0.00"
                  required
                />
              </div>
            </div>

            <div className="form-actions">
              <button type="button" className="secondary-btn" onClick={resetForm}>
                Annuleren
              </button>
              <button type="submit" className="primary-btn">
                {editingCategory ? 'Bijwerken' : 'Toevoegen'}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Summary Cards */}
      <div className="budget-summary">
        <div className="summary-card-budget total">
          <Target size={24} />
          <div className="summary-content">
            <p className="summary-label">Totaal Budget</p>
            <h3 className="summary-value">€{totalBudget.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card-budget spent">
          <TrendingUp size={24} />
          <div className="summary-content">
            <p className="summary-label">Uitgegeven</p>
            <h3 className="summary-value">€{totalSpent.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card-budget remaining">
          <AlertCircle size={24} />
          <div className="summary-content">
            <p className="summary-label">Resterend</p>
            <h3 className="summary-value">€{totalRemaining.toFixed(2)}</h3>
          </div>
        </div>
      </div>

      {/* Budget Items */}
      <div className="budget-items">
        {budgetCategories.length === 0 ? (
          <div className="no-budgets">
            <Target size={48} />
            <p>Nog geen budgets ingesteld</p>
            <p className="no-budgets-hint">Begin met het toevoegen van een budget voor je uitgavencategorieën</p>
          </div>
        ) : (
          budgetCategories.map(({ category, limit, spent, remaining, percentage, status }) => (
            <div key={category} className={`budget-item ${status}`}>
              <div className="budget-header">
                <div className="budget-info">
                  <h4 className="budget-category">{category}</h4>
                  <div className="budget-amounts">
                    <span className="amount-spent">€{spent.toFixed(2)}</span>
                    <span className="amount-separator">/</span>
                    <span className="amount-limit">€{limit.toFixed(2)}</span>
                  </div>
                </div>
                
                <div className="budget-actions">
                  <button
                    className="icon-btn-small"
                    onClick={() => handleEdit(category, limit)}
                    title="Bewerken"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="icon-btn-small delete"
                    onClick={() => handleDelete(category)}
                    title="Verwijderen"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="budget-progress-container">
                <div className="budget-progress-bar">
                  <div 
                    className={`budget-progress-fill ${status}`}
                    style={{ width: `${Math.min(percentage, 100)}%` }}
                  />
                </div>
                <span className="budget-percentage">{percentage.toFixed(0)}%</span>
              </div>

              <div className="budget-footer">
                <span className={`budget-remaining ${remaining < 0 ? 'negative' : ''}`}>
                  {remaining >= 0 ? 'Resterend' : 'Overschreden'}: €{Math.abs(remaining).toFixed(2)}
                </span>
                {status === 'danger' && (
                  <span className="budget-warning">
                    <AlertCircle size={14} />
                    Budget bijna bereikt!
                  </span>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Budget;
