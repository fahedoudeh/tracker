import React, { useState, useMemo } from 'react';
import { Target, Plus, Edit2, Trash2, TrendingUp, DollarSign } from 'lucide-react';
import './Goals.css';

const Goals = ({ goals, setGoals, transactions }) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    targetAmount: '',
    currentAmount: '',
    deadline: '',
    category: 'savings'
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    
    const newGoal = {
      id: editingId || Date.now(),
      ...formData,
      targetAmount: parseFloat(formData.targetAmount),
      currentAmount: parseFloat(formData.currentAmount || 0),
      createdAt: editingId ? goals.find(g => g.id === editingId).createdAt : new Date().toISOString()
    };

    if (editingId) {
      setGoals(goals.map(g => g.id === editingId ? newGoal : g));
    } else {
      setGoals([...goals, newGoal]);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: '',
      targetAmount: '',
      currentAmount: '',
      deadline: '',
      category: 'savings'
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (goal) => {
    setFormData({
      name: goal.name,
      targetAmount: goal.targetAmount.toString(),
      currentAmount: goal.currentAmount.toString(),
      deadline: goal.deadline,
      category: goal.category
    });
    setEditingId(goal.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Weet je zeker dat je dit doel wilt verwijderen?')) {
      setGoals(goals.filter(g => g.id !== id));
    }
  };

  const updateProgress = (id, amount) => {
    setGoals(goals.map(g => 
      g.id === id 
        ? { ...g, currentAmount: g.currentAmount + parseFloat(amount) }
        : g
    ));
  };

  const totalSavings = useMemo(() => {
    return transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0) - 
      transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
  }, [transactions]);

  const goalsWithProgress = useMemo(() => {
    return goals.map(goal => {
      const percentage = (goal.currentAmount / goal.targetAmount) * 100;
      const remaining = goal.targetAmount - goal.currentAmount;
      const daysRemaining = goal.deadline 
        ? Math.ceil((new Date(goal.deadline) - new Date()) / (1000 * 60 * 60 * 24))
        : null;
      
      return {
        ...goal,
        percentage: Math.min(percentage, 100),
        remaining,
        daysRemaining,
        status: percentage >= 100 ? 'completed' : percentage >= 75 ? 'almost' : 'in-progress'
      };
    });
  }, [goals]);

  return (
    <div className="goals-page">
      <div className="page-header">
        <h2 className="section-title">Spaardoelen</h2>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Nieuw Doel
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <div className="form-modal">
          <div className="form-card">
            <div className="form-header">
              <h3>{editingId ? 'Doel Bewerken' : 'Nieuw Doel'}</h3>
              <button className="close-btn" onClick={resetForm}>
                ×
              </button>
            </div>
            
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Doelnaam</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="Bijv. Noodfonds, Vakantie, Auto"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Streefbedrag (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.targetAmount}
                    onChange={(e) => setFormData({ ...formData, targetAmount: e.target.value })}
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Huidig Bedrag (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.currentAmount}
                    onChange={(e) => setFormData({ ...formData, currentAmount: e.target.value })}
                    placeholder="0.00"
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Deadline (optioneel)</label>
                  <input
                    type="date"
                    value={formData.deadline}
                    onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  />
                </div>

                <div className="form-group">
                  <label>Categorie</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    <option value="savings">Sparen</option>
                    <option value="emergency">Noodfonds</option>
                    <option value="vacation">Vakantie</option>
                    <option value="purchase">Grote Aankoop</option>
                    <option value="other">Overig</option>
                  </select>
                </div>
              </div>

              <div className="form-actions">
                <button type="button" className="secondary-btn" onClick={resetForm}>
                  Annuleren
                </button>
                <button type="submit" className="primary-btn">
                  {editingId ? 'Bijwerken' : 'Toevoegen'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Summary */}
      <div className="goals-summary">
        <div className="summary-card-goal">
          <DollarSign size={32} />
          <div className="summary-content">
            <p className="summary-label">Totaal Spaargeld</p>
            <h3 className="summary-value">€{totalSavings.toFixed(2)}</h3>
          </div>
        </div>

        <div className="summary-card-goal">
          <Target size={32} />
          <div className="summary-content">
            <p className="summary-label">Actieve Doelen</p>
            <h3 className="summary-value">{goals.length}</h3>
          </div>
        </div>

        <div className="summary-card-goal">
          <TrendingUp size={32} />
          <div className="summary-content">
            <p className="summary-label">Voltooid</p>
            <h3 className="summary-value">
              {goalsWithProgress.filter(g => g.status === 'completed').length}
            </h3>
          </div>
        </div>
      </div>

      {/* Goals List */}
      <div className="goals-grid">
        {goalsWithProgress.length === 0 ? (
          <div className="no-goals">
            <Target size={48} />
            <p>Nog geen spaardoelen ingesteld</p>
            <p className="no-goals-hint">Begin met het instellen van je eerste spaardoel</p>
          </div>
        ) : (
          goalsWithProgress.map(goal => (
            <div key={goal.id} className={`goal-card ${goal.status}`}>
              <div className="goal-header">
                <div className="goal-info">
                  <h4 className="goal-name">{goal.name}</h4>
                  <span className="goal-category">
                    {goal.category === 'savings' && 'Sparen'}
                    {goal.category === 'emergency' && 'Noodfonds'}
                    {goal.category === 'vacation' && 'Vakantie'}
                    {goal.category === 'purchase' && 'Grote Aankoop'}
                    {goal.category === 'other' && 'Overig'}
                  </span>
                </div>
                
                <div className="goal-actions">
                  <button
                    className="icon-btn-small"
                    onClick={() => handleEdit(goal)}
                    title="Bewerken"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button
                    className="icon-btn-small delete"
                    onClick={() => handleDelete(goal.id)}
                    title="Verwijderen"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="goal-amounts">
                <div className="amount-current">
                  <span className="amount-label">Huidig</span>
                  <span className="amount-value">€{goal.currentAmount.toFixed(2)}</span>
                </div>
                <div className="amount-target">
                  <span className="amount-label">Doel</span>
                  <span className="amount-value">€{goal.targetAmount.toFixed(2)}</span>
                </div>
              </div>

              <div className="goal-progress-container">
                <div className="goal-progress-bar">
                  <div 
                    className={`goal-progress-fill ${goal.status}`}
                    style={{ width: `${goal.percentage}%` }}
                  />
                </div>
                <span className="goal-percentage">{goal.percentage.toFixed(0)}%</span>
              </div>

              <div className="goal-footer">
                <div className="goal-remaining">
                  {goal.remaining > 0 ? (
                    <span>Nog €{goal.remaining.toFixed(2)} te gaan</span>
                  ) : (
                    <span className="completed-text">🎉 Doel bereikt!</span>
                  )}
                </div>
                
                {goal.daysRemaining !== null && goal.daysRemaining > 0 && (
                  <span className="goal-deadline">
                    {goal.daysRemaining} dagen resterend
                  </span>
                )}
              </div>

              {goal.remaining > 0 && (
                <button
                  className="add-progress-btn"
                  onClick={() => {
                    const amount = prompt('Hoeveel wil je toevoegen? (€)');
                    if (amount && !isNaN(amount)) {
                      updateProgress(goal.id, amount);
                    }
                  }}
                >
                  <Plus size={16} />
                  Voortgang Toevoegen
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default Goals;
