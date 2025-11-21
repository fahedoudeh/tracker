import React, { useState, useMemo } from "react";
import {
  CreditCard,
  Plus,
  Edit2,
  Trash2,
  TrendingDown,
  CheckCircle,
  Clock,
  DollarSign,
  Calendar,
  History,
  Trophy,
  Target,
} from "lucide-react";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import "./Debts.css";

const Debts = ({
  debts,
  setDebts,
  transactions,
  categories,
  setCategories,
}) => {
  // Safe categories with defaults - MUST be inside the component!
  const safeCategories = useMemo(
    () => ({
      debts: Array.isArray(categories?.debts)
        ? categories.debts
        : ["Studieschuld", "Toeslagenschuld", "Persoonlijk"],
    }),
    [categories]
  );

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [showHistory, setShowHistory] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    category: "",
    creditor: "",
    originalAmount: "",
    currentAmount: "",
    monthlyPayment: "",
    startDate: format(new Date(), "yyyy-MM-dd"),
    isAutomatic: false,
    paymentType: "fixed",
  });

  // Manage debt categories
  const [showCategoryForm, setShowCategoryForm] = useState(false);
  const [newCategory, setNewCategory] = useState("");

  const handleAddCategory = (e) => {
    e.preventDefault();
    if (
      newCategory.trim() &&
      !safeCategories.debts.includes(newCategory.trim())
    ) {
      const updatedCategories = {
        ...categories,
        debts: [...safeCategories.debts, newCategory.trim()],
      };
      setCategories(updatedCategories);
      setNewCategory("");
      setShowCategoryForm(false);
    } else {
      alert("Deze categorie bestaat al!");
    }
  };

  const handleDeleteCategory = (category) => {
    if (
      window.confirm(`Weet je zeker dat je "${category}" wilt verwijderen?`)
    ) {
      const updatedCategories = {
        ...categories,
        debts: safeCategories.debts.filter((c) => c !== category),
      };
      setCategories(updatedCategories);
    }
  };

  // ... rest of your code stays the same

  const handleSubmit = (e) => {
    e.preventDefault();

    const newDebt = {
      id: editingId || Date.now(),
      ...formData,
      originalAmount: parseFloat(formData.originalAmount),
      currentAmount: parseFloat(formData.currentAmount),
      monthlyPayment: parseFloat(formData.monthlyPayment),
      paymentHistory: editingId
        ? debts.find((d) => d.id === editingId).paymentHistory
        : [],
      createdAt: editingId
        ? debts.find((d) => d.id === editingId).createdAt
        : new Date().toISOString(),
      completed: false,
    };

    if (editingId) {
      setDebts(debts.map((d) => (d.id === editingId ? newDebt : d)));
    } else {
      setDebts([...debts, newDebt]);
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      name: "",
      category: "",
      creditor: "",
      originalAmount: "",
      currentAmount: "",
      monthlyPayment: "",
      startDate: format(new Date(), "yyyy-MM-dd"),
      isAutomatic: false,
      paymentType: "fixed",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (debt) => {
    setFormData({
      name: debt.name,
      category: debt.category,
      creditor: debt.creditor,
      originalAmount: debt.originalAmount.toString(),
      currentAmount: debt.currentAmount.toString(),
      monthlyPayment: debt.monthlyPayment.toString(),
      startDate: debt.startDate,
      isAutomatic: debt.isAutomatic,
      paymentType: debt.paymentType || "fixed",
    });
    setEditingId(debt.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (window.confirm("Weet je zeker dat je deze schuld wilt verwijderen?")) {
      setDebts(debts.filter((d) => d.id !== id));
    }
  };

  const markAsCompleted = (id) => {
    setDebts(
      debts.map((d) =>
        d.id === id ? { ...d, completed: true, currentAmount: 0 } : d
      )
    );
  };

  // Calculate debt payments from transactions
  const debtPayments = useMemo(() => {
    const payments = {};

    debts.forEach((debt) => {
      payments[debt.id] = transactions
        .filter((t) => t.type === "expense" && t.debtId === debt.id)
        .sort((a, b) => new Date(a.date) - new Date(b.date));
    });

    return payments;
  }, [transactions, debts]);

  // Enrich debts with calculations
  const enrichedDebts = useMemo(() => {
    return debts.map((debt) => {
      const totalPaid = debt.originalAmount - debt.currentAmount;
      const progress = (totalPaid / debt.originalAmount) * 100;
      const payments = debtPayments[debt.id] || [];

      // Calculate months remaining (only for fixed or if monthly payment is set)
      let monthsRemaining = 0;
      let payoffDate = null;

      if (
        debt.paymentType === "fixed" ||
        (debt.paymentType === "flexible" && debt.monthlyPayment > 0)
      ) {
        if (debt.currentAmount > 0 && debt.monthlyPayment > 0) {
          monthsRemaining = Math.ceil(debt.currentAmount / debt.monthlyPayment);
          payoffDate = new Date(
            new Date().setMonth(new Date().getMonth() + monthsRemaining)
          );
        }
      }

      // Categorize payments
      const regularPayments =
        debt.monthlyPayment > 0
          ? payments.filter((p) => p.amount <= debt.monthlyPayment)
          : [];
      const extraPayments =
        debt.monthlyPayment > 0
          ? payments.filter((p) => p.amount > debt.monthlyPayment)
          : payments; // All payments are "normal" if no monthly amount set

      return {
        ...debt,
        totalPaid,
        progress: Math.min(progress, 100),
        monthsRemaining,
        payoffDate,
        payments,
        regularPayments,
        extraPayments,
        status: debt.completed
          ? "completed"
          : progress >= 75
          ? "almost"
          : "active",
      };
    });
  }, [debts, debtPayments]);

  const activeDebts = enrichedDebts.filter((d) => !d.completed);
  const completedDebts = enrichedDebts.filter((d) => d.completed);

  // Total calculations
  const totalDebtRemaining = activeDebts.reduce(
    (sum, d) => sum + d.currentAmount,
    0
  );
  const totalOriginalDebt = debts.reduce((sum, d) => sum + d.originalAmount, 0);
  const totalPaid = debts.reduce(
    (sum, d) => sum + (d.originalAmount - d.currentAmount),
    0
  );
  const overallProgress =
    totalOriginalDebt > 0 ? (totalPaid / totalOriginalDebt) * 100 : 0;

  return (
    <div className="debts-page">
      <div className="page-header">
        <h2 className="section-title">Schulden Beheer</h2>
        <div className="header-actions-debts">
          <button
            className="secondary-btn-debt"
            onClick={() => setShowCategoryForm(!showCategoryForm)}
          >
            Categorieën Beheren
          </button>
          <button
            className="primary-btn"
            onClick={() => setShowForm(!showForm)}
          >
            <Plus size={20} />
            Nieuwe Schuld
          </button>
        </div>
      </div>

      {/* Category Management */}
      {showCategoryForm && (
        <div className="category-management-card">
          <h3>Schuld Categorieën</h3>
          <form onSubmit={handleAddCategory} className="category-form-inline">
            <input
              type="text"
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              placeholder="Nieuwe categorie..."
              className="category-input-inline"
            />
            <button type="submit" className="add-btn-small">
              <Plus size={16} />
              Toevoegen
            </button>
          </form>

          <div className="categories-chips">
            {safeCategories.debts.map((cat, index) => (
              <div key={index} className="category-chip-debt">
                <span>{cat}</span>
                <button
                  onClick={() => handleDeleteCategory(cat)}
                  className="delete-chip-btn"
                  title="Verwijder"
                >
                  ×
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Form */}
      {showForm && (
        <div className="form-modal">
          <div className="form-card">
            <div className="form-header">
              <h3>{editingId ? "Schuld Bewerken" : "Nieuwe Schuld"}</h3>
              <button className="close-btn" onClick={resetForm}>
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Naam</label>
                  <input
                    type="text"
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    placeholder="Bijv. DUO Lening"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Categorie</label>
                  <select
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                    required
                  >
                    <option value="">Selecteer categorie</option>
                    {safeCategories.debts.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Schuldeiser</label>
                <input
                  type="text"
                  value={formData.creditor}
                  onChange={(e) =>
                    setFormData({ ...formData, creditor: e.target.value })
                  }
                  placeholder="Bijv. DUO, Belastingdienst, Ahmed"
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Oorspronkelijk Bedrag (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.originalAmount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        originalAmount: e.target.value,
                      })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Huidig Restant (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.currentAmount}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        currentAmount: e.target.value,
                      })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Betalingstype</label>
                <select
                  value={formData.paymentType}
                  onChange={(e) =>
                    setFormData({ ...formData, paymentType: e.target.value })
                  }
                  required
                >
                  <option value="fixed">Vaste maandelijkse betaling</option>
                  <option value="flexible">Flexibele betaling</option>
                </select>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>
                    Maandelijkse Betaling (€)
                    {formData.paymentType === "flexible" && (
                      <span className="optional-label"> - Optioneel</span>
                    )}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.monthlyPayment}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        monthlyPayment: e.target.value,
                      })
                    }
                    placeholder={
                      formData.paymentType === "flexible"
                        ? "Streefbedrag (optioneel)"
                        : "0.00"
                    }
                    required={formData.paymentType === "fixed"}
                  />
                  {formData.paymentType === "flexible" && (
                    <small className="field-hint">
                      Laat leeg voor volledig flexibele betalingen
                    </small>
                  )}
                </div>

                <div className="form-group">
                  <label>Startdatum</label>
                  <input
                    type="date"
                    value={formData.startDate}
                    onChange={(e) =>
                      setFormData({ ...formData, startDate: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              {formData.paymentType === "fixed" && (
                <div className="checkbox-group">
                  <label>
                    <input
                      type="checkbox"
                      checked={formData.isAutomatic}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          isAutomatic: e.target.checked,
                        })
                      }
                    />
                    <span>Automatische betaling</span>
                  </label>
                </div>
              )}

              <div className="form-actions">
                <button
                  type="button"
                  className="secondary-btn"
                  onClick={resetForm}
                >
                  Annuleren
                </button>
                <button type="submit" className="primary-btn">
                  {editingId ? "Bijwerken" : "Toevoegen"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Overall Summary - Only if there are debts */}
      {debts.length > 0 && (
        <div className="overall-summary-card">
          <h3>Totaal Overzicht</h3>
          <div className="overall-stats">
            <div className="overall-stat">
              <span className="stat-label">Totaal Schuld</span>
              <span className="stat-value">
                €{totalDebtRemaining.toFixed(2)}
              </span>
            </div>
            <div className="overall-stat">
              <span className="stat-label">Totaal Afbetaald</span>
              <span className="stat-value success">
                €{totalPaid.toFixed(2)}
              </span>
            </div>
            <div className="overall-stat">
              <span className="stat-label">Algemene Voortgang</span>
              <span className="stat-value">{overallProgress.toFixed(0)}%</span>
            </div>
          </div>
        </div>
      )}

      {/* Official Debts Summary */}
      {activeDebts.filter((d) => d.category !== "Persoonlijk").length > 0 && (
        <div className="debt-type-section official">
          <h3 className="debt-type-title">
            <CreditCard size={24} />
            Officiële Schulden (
            {activeDebts.filter((d) => d.category !== "Persoonlijk").length})
          </h3>

          {/* Overall Summary - Only if there are debts */}
          {debts.length > 0 && (
            <div className="overall-summary-card">
              <h3>Totaal Overzicht</h3>
              <div className="overall-stats">
                <div className="overall-stat">
                  <span className="stat-label">Totaal Schuld</span>
                  <span className="stat-value">
                    €{totalDebtRemaining.toFixed(2)}
                  </span>
                </div>
                <div className="overall-stat">
                  <span className="stat-label">Totaal Afbetaald</span>
                  <span className="stat-value success">
                    €{totalPaid.toFixed(2)}
                  </span>
                </div>
                <div className="overall-stat">
                  <span className="stat-label">Algemene Voortgang</span>
                  <span className="stat-value">
                    {overallProgress.toFixed(0)}%
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Official Debts Summary */}
          {activeDebts.filter((d) => d.category !== "Persoonlijk").length >
            0 && (
            <div className="debt-type-section official">
              <h3 className="debt-type-title">
                <CreditCard size={24} />
                Officiële Schulden (
                {activeDebts.filter((d) => d.category !== "Persoonlijk").length}
                )
              </h3>

              <div className="debts-summary">
                <div className="summary-card-debt total">
                  <CreditCard size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Totaal Resterend</p>
                    <h3 className="summary-value">
                      €
                      {activeDebts
                        .filter((d) => d.category !== "Persoonlijk")
                        .reduce((sum, d) => sum + d.currentAmount, 0)
                        .toFixed(2)}
                    </h3>
                  </div>
                </div>

                <div className="summary-card-debt paid">
                  <DollarSign size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Afbetaald</p>
                    <h3 className="summary-value">
                      €
                      {debts
                        .filter((d) => d.category !== "Persoonlijk")
                        .reduce(
                          (sum, d) =>
                            sum + (d.originalAmount - d.currentAmount),
                          0
                        )
                        .toFixed(2)}
                    </h3>
                  </div>
                </div>

                <div className="summary-card-debt progress">
                  <TrendingDown size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Voortgang</p>
                    <h3 className="summary-value">
                      {(() => {
                        const officialDebts = debts.filter(
                          (d) => d.category !== "Persoonlijk"
                        );
                        const totalOriginal = officialDebts.reduce(
                          (sum, d) => sum + d.originalAmount,
                          0
                        );
                        const totalPaidOfficial = officialDebts.reduce(
                          (sum, d) =>
                            sum + (d.originalAmount - d.currentAmount),
                          0
                        );
                        return totalOriginal > 0
                          ? ((totalPaidOfficial / totalOriginal) * 100).toFixed(
                              0
                            )
                          : 0;
                      })()}
                      %
                    </h3>
                  </div>
                </div>

                <div className="summary-card-debt monthly">
                  <Calendar size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Maandelijkse Lasten</p>
                    <h3 className="summary-value">
                      €
                      {activeDebts
                        .filter(
                          (d) =>
                            d.category !== "Persoonlijk" &&
                            d.paymentType === "fixed"
                        )
                        .reduce((sum, d) => sum + (d.monthlyPayment || 0), 0)
                        .toFixed(2)}
                    </h3>
                  </div>
                </div>
              </div>

              {/* Official Debts Cards */}
              <div className="debts-grid">
                {activeDebts
                  .filter((d) => d.category !== "Persoonlijk")
                  .map((debt) => (
                    <div key={debt.id} className={`debt-card ${debt.status}`}>
                      <div className="debt-header">
                        <div className="debt-info">
                          <h4 className="debt-name">{debt.name}</h4>
                          <span className="debt-category">{debt.category}</span>
                          <span className="debt-creditor">
                            <CreditCard size={14} />
                            {debt.creditor}
                          </span>
                        </div>

                        <div className="debt-actions">
                          <button
                            className="icon-btn-small"
                            onClick={() => setShowHistory(debt)}
                            title="Betalingsgeschiedenis"
                          >
                            <History size={16} />
                          </button>
                          <button
                            className="icon-btn-small"
                            onClick={() => handleEdit(debt)}
                            title="Bewerken"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="icon-btn-small delete"
                            onClick={() => handleDelete(debt.id)}
                            title="Verwijderen"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      {debt.isAutomatic && (
                        <div className="automatic-badge">
                          <CheckCircle size={14} />
                          Automatische incasso
                        </div>
                      )}

                      <div className="debt-amounts">
                        <div className="amount-box">
                          <span className="amount-label">Restant</span>
                          <span className="amount-value large">
                            €{debt.currentAmount.toFixed(2)}
                          </span>
                        </div>
                        <div className="amount-box">
                          <span className="amount-label">Afbetaald</span>
                          <span className="amount-value">
                            €{debt.totalPaid.toFixed(2)}
                          </span>
                        </div>
                        <div className="amount-box">
                          <span className="amount-label">Per maand</span>
                          <span className="amount-value">
                            €{(debt.monthlyPayment || 0).toFixed(2)}
                          </span>
                        </div>
                      </div>

                      <div className="debt-progress-container">
                        <div className="debt-progress-bar">
                          <div
                            className={`debt-progress-fill ${debt.status}`}
                            style={{ width: `${debt.progress}%` }}
                          />
                        </div>
                        <span className="debt-percentage">
                          {debt.progress.toFixed(0)}%
                        </span>
                      </div>

                      {debt.progress >= 25 && debt.progress < 100 && (
                        <div className="milestone-badges">
                          {debt.progress >= 25 && (
                            <span className="milestone-badge">🎯 25%</span>
                          )}
                          {debt.progress >= 50 && (
                            <span className="milestone-badge">🔥 50%</span>
                          )}
                          {debt.progress >= 75 && (
                            <span className="milestone-badge">⭐ 75%</span>
                          )}
                        </div>
                      )}

                      <div className="debt-footer">
                        <div className="debt-timeline">
                          {debt.paymentType === "flexible" ? (
                            <>
                              <Calendar size={16} />
                              <span className="flexible-payment-text">
                                Betaal wanneer mogelijk
                              </span>
                              {debt.monthlyPayment > 0 &&
                                debt.monthsRemaining > 0 && (
                                  <span className="payoff-estimate">
                                    (Streefbedrag: €
                                    {debt.monthlyPayment.toFixed(2)}/maand → ~
                                    {debt.monthsRemaining} maanden)
                                  </span>
                                )}
                            </>
                          ) : debt.monthsRemaining > 0 ? (
                            <>
                              <Calendar size={16} />
                              <span>Nog {debt.monthsRemaining} maanden</span>
                              {debt.payoffDate && (
                                <span className="payoff-date">
                                  (Schuldenvrij:{" "}
                                  {format(debt.payoffDate, "MMMM yyyy", {
                                    locale: nl,
                                  })}
                                  )
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="almost-done">Bijna klaar! 🎉</span>
                          )}
                        </div>

                        {debt.extraPayments.length > 0 &&
                          debt.paymentType === "fixed" && (
                            <span className="extra-payments-badge">
                              ⚡ {debt.extraPayments.length} extra betalingen
                            </span>
                          )}

                        {debt.paymentType === "flexible" &&
                          debt.payments.length > 0 && (
                            <span className="flexible-payments-badge">
                              💰 {debt.payments.length} betalingen gedaan
                            </span>
                          )}
                      </div>

                      {debt.currentAmount <= debt.monthlyPayment &&
                        debt.currentAmount > 0 && (
                          <button
                            className="complete-debt-btn"
                            onClick={() => markAsCompleted(debt.id)}
                          >
                            <CheckCircle size={16} />
                            Markeer als Afgerond
                          </button>
                        )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* Personal Debts Summary */}
          {activeDebts.filter((d) => d.category === "Persoonlijk").length >
            0 && (
            <div className="debt-type-section personal">
              <h3 className="debt-type-title">
                <Target size={24} />
                Persoonlijke Schulden (
                {activeDebts.filter((d) => d.category === "Persoonlijk").length}
                )
              </h3>

              <div className="debts-summary personal-summary">
                <div className="summary-card-debt total">
                  <Target size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Totaal Resterend</p>
                    <h3 className="summary-value">
                      €
                      {activeDebts
                        .filter((d) => d.category === "Persoonlijk")
                        .reduce((sum, d) => sum + d.currentAmount, 0)
                        .toFixed(2)}
                    </h3>
                  </div>
                </div>

                <div className="summary-card-debt paid">
                  <DollarSign size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Afbetaald</p>
                    <h3 className="summary-value">
                      €
                      {debts
                        .filter((d) => d.category === "Persoonlijk")
                        .reduce(
                          (sum, d) =>
                            sum + (d.originalAmount - d.currentAmount),
                          0
                        )
                        .toFixed(2)}
                    </h3>
                  </div>
                </div>

                <div className="summary-card-debt progress">
                  <TrendingDown size={32} />
                  <div className="summary-content">
                    <p className="summary-label">Voortgang</p>
                    <h3 className="summary-value">
                      {(() => {
                        const personalDebts = debts.filter(
                          (d) => d.category === "Persoonlijk"
                        );
                        const totalOriginal = personalDebts.reduce(
                          (sum, d) => sum + d.originalAmount,
                          0
                        );
                        const totalPaidPersonal = personalDebts.reduce(
                          (sum, d) =>
                            sum + (d.originalAmount - d.currentAmount),
                          0
                        );
                        return totalOriginal > 0
                          ? ((totalPaidPersonal / totalOriginal) * 100).toFixed(
                              0
                            )
                          : 0;
                      })()}
                      %
                    </h3>
                  </div>
                </div>
              </div>

              {/* Personal Debts Cards */}
              <div className="debts-grid">
                {activeDebts
                  .filter((d) => d.category === "Persoonlijk")
                  .map((debt) => (
                    <div
                      key={debt.id}
                      className={`debt-card ${debt.status} personal-card`}
                    >
                      <div className="debt-header">
                        <div className="debt-info">
                          <h4 className="debt-name">{debt.name}</h4>
                          <span className="debt-category personal">
                            {debt.category}
                          </span>
                          <span className="debt-creditor">
                            <Target size={14} />
                            {debt.creditor}
                          </span>
                        </div>

                        <div className="debt-actions">
                          <button
                            className="icon-btn-small"
                            onClick={() => setShowHistory(debt)}
                            title="Betalingsgeschiedenis"
                          >
                            <History size={16} />
                          </button>
                          <button
                            className="icon-btn-small"
                            onClick={() => handleEdit(debt)}
                            title="Bewerken"
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            className="icon-btn-small delete"
                            onClick={() => handleDelete(debt.id)}
                            title="Verwijderen"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>

                      <div className="debt-amounts">
                        <div className="amount-box">
                          <span className="amount-label">Restant</span>
                          <span className="amount-value large">
                            €{debt.currentAmount.toFixed(2)}
                          </span>
                        </div>
                        <div className="amount-box">
                          <span className="amount-label">Afbetaald</span>
                          <span className="amount-value">
                            €{debt.totalPaid.toFixed(2)}
                          </span>
                        </div>
                        {debt.monthlyPayment > 0 && (
                          <div className="amount-box">
                            <span className="amount-label">Streefbedrag</span>
                            <span className="amount-value">
                              €{debt.monthlyPayment.toFixed(2)}
                            </span>
                          </div>
                        )}
                      </div>

                      <div className="debt-progress-container">
                        <div className="debt-progress-bar">
                          <div
                            className={`debt-progress-fill ${debt.status}`}
                            style={{ width: `${debt.progress}%` }}
                          />
                        </div>
                        <span className="debt-percentage">
                          {debt.progress.toFixed(0)}%
                        </span>
                      </div>

                      {debt.progress >= 25 && debt.progress < 100 && (
                        <div className="milestone-badges">
                          {debt.progress >= 25 && (
                            <span className="milestone-badge">🎯 25%</span>
                          )}
                          {debt.progress >= 50 && (
                            <span className="milestone-badge">🔥 50%</span>
                          )}
                          {debt.progress >= 75 && (
                            <span className="milestone-badge">⭐ 75%</span>
                          )}
                        </div>
                      )}

                      <div className="debt-footer">
                        <div className="debt-timeline">
                          <Calendar size={16} />
                          <span className="flexible-payment-text">
                            {debt.paymentType === "flexible"
                              ? "Betaal wanneer mogelijk"
                              : `Nog ${debt.monthsRemaining} maanden`}
                          </span>
                          {debt.monthlyPayment > 0 &&
                            debt.monthsRemaining > 0 &&
                            debt.paymentType === "flexible" && (
                              <span className="payoff-estimate">
                                (~{debt.monthsRemaining} maanden bij
                                streefbedrag)
                              </span>
                            )}
                        </div>

                        {debt.payments.length > 0 && (
                          <span className="flexible-payments-badge">
                            💰 {debt.payments.length} betalingen gedaan
                          </span>
                        )}
                      </div>

                      {debt.currentAmount <= (debt.monthlyPayment || 100) &&
                        debt.currentAmount > 0 && (
                          <button
                            className="complete-debt-btn"
                            onClick={() => markAsCompleted(debt.id)}
                          >
                            <CheckCircle size={16} />
                            Markeer als Afgerond
                          </button>
                        )}
                    </div>
                  ))}
              </div>
            </div>
          )}

          {/* No Active Debts */}
          {activeDebts.length === 0 && (
            <div className="no-debts">
              <Trophy size={48} />
              <p>🎉 Geen actieve schulden!</p>
              <p className="no-debts-hint">
                Je bent schuldenvrij! Geweldig gedaan!
              </p>
            </div>
          )}

          {/* Official Debts Cards */}
          <div className="debts-grid">
            {activeDebts
              .filter((d) => d.category !== "Persoonlijk")
              .map((debt) => (
                <div key={debt.id} className={`debt-card ${debt.status}`}>
                  <div className="debt-header">
                    <div className="debt-info">
                      <h4 className="debt-name">{debt.name}</h4>
                      <span className="debt-category">{debt.category}</span>
                      <span className="debt-creditor">
                        <CreditCard size={14} />
                        {debt.creditor}
                      </span>
                    </div>

                    <div className="debt-actions">
                      <button
                        className="icon-btn-small"
                        onClick={() => setShowHistory(debt)}
                        title="Betalingsgeschiedenis"
                      >
                        <History size={16} />
                      </button>
                      <button
                        className="icon-btn-small"
                        onClick={() => handleEdit(debt)}
                        title="Bewerken"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="icon-btn-small delete"
                        onClick={() => handleDelete(debt.id)}
                        title="Verwijderen"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  {debt.isAutomatic && (
                    <div className="automatic-badge">
                      <CheckCircle size={14} />
                      Automatische incasso
                    </div>
                  )}

                  <div className="debt-amounts">
                    <div className="amount-box">
                      <span className="amount-label">Restant</span>
                      <span className="amount-value large">
                        €{debt.currentAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="amount-box">
                      <span className="amount-label">Afbetaald</span>
                      <span className="amount-value">
                        €{debt.totalPaid.toFixed(2)}
                      </span>
                    </div>
                    <div className="amount-box">
                      <span className="amount-label">Per maand</span>
                      <span className="amount-value">
                        €{(debt.monthlyPayment || 0).toFixed(2)}
                      </span>
                    </div>
                  </div>

                  <div className="debt-progress-container">
                    <div className="debt-progress-bar">
                      <div
                        className={`debt-progress-fill ${debt.status}`}
                        style={{ width: `${debt.progress}%` }}
                      />
                    </div>
                    <span className="debt-percentage">
                      {debt.progress.toFixed(0)}%
                    </span>
                  </div>

                  {debt.progress >= 25 && debt.progress < 100 && (
                    <div className="milestone-badges">
                      {debt.progress >= 25 && (
                        <span className="milestone-badge">🎯 25%</span>
                      )}
                      {debt.progress >= 50 && (
                        <span className="milestone-badge">🔥 50%</span>
                      )}
                      {debt.progress >= 75 && (
                        <span className="milestone-badge">⭐ 75%</span>
                      )}
                    </div>
                  )}

                  <div className="debt-footer">
                    <div className="debt-timeline">
                      {debt.paymentType === "flexible" ? (
                        <>
                          <Calendar size={16} />
                          <span className="flexible-payment-text">
                            Betaal wanneer mogelijk
                          </span>
                          {debt.monthlyPayment > 0 &&
                            debt.monthsRemaining > 0 && (
                              <span className="payoff-estimate">
                                (Streefbedrag: €{debt.monthlyPayment.toFixed(2)}
                                /maand → ~{debt.monthsRemaining} maanden)
                              </span>
                            )}
                        </>
                      ) : debt.monthsRemaining > 0 ? (
                        <>
                          <Calendar size={16} />
                          <span>Nog {debt.monthsRemaining} maanden</span>
                          {debt.payoffDate && (
                            <span className="payoff-date">
                              (Schuldenvrij:{" "}
                              {format(debt.payoffDate, "MMMM yyyy", {
                                locale: nl,
                              })}
                              )
                            </span>
                          )}
                        </>
                      ) : (
                        <span className="almost-done">Bijna klaar! 🎉</span>
                      )}
                    </div>

                    {debt.extraPayments.length > 0 &&
                      debt.paymentType === "fixed" && (
                        <span className="extra-payments-badge">
                          ⚡ {debt.extraPayments.length} extra betalingen
                        </span>
                      )}

                    {debt.paymentType === "flexible" &&
                      debt.payments.length > 0 && (
                        <span className="flexible-payments-badge">
                          💰 {debt.payments.length} betalingen gedaan
                        </span>
                      )}
                  </div>

                  {debt.currentAmount <= debt.monthlyPayment &&
                    debt.currentAmount > 0 && (
                      <button
                        className="complete-debt-btn"
                        onClick={() => markAsCompleted(debt.id)}
                      >
                        <CheckCircle size={16} />
                        Markeer als Afgerond
                      </button>
                    )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Personal Debts Summary */}
      {activeDebts.filter((d) => d.category === "Persoonlijk").length > 0 && (
        <div className="debt-type-section personal">
          <h3 className="debt-type-title">
            <Target size={24} />
            Persoonlijke Schulden (
            {activeDebts.filter((d) => d.category === "Persoonlijk").length})
          </h3>

          <div className="debts-summary personal-summary">
            <div className="summary-card-debt total">
              <Target size={32} />
              <div className="summary-content">
                <p className="summary-label">Totaal Resterend</p>
                <h3 className="summary-value">
                  €
                  {activeDebts
                    .filter((d) => d.category === "Persoonlijk")
                    .reduce((sum, d) => sum + d.currentAmount, 0)
                    .toFixed(2)}
                </h3>
              </div>
            </div>

            <div className="summary-card-debt paid">
              <DollarSign size={32} />
              <div className="summary-content">
                <p className="summary-label">Afbetaald</p>
                <h3 className="summary-value">
                  €
                  {debts
                    .filter((d) => d.category === "Persoonlijk")
                    .reduce(
                      (sum, d) => sum + (d.originalAmount - d.currentAmount),
                      0
                    )
                    .toFixed(2)}
                </h3>
              </div>
            </div>

            <div className="summary-card-debt progress">
              <TrendingDown size={32} />
              <div className="summary-content">
                <p className="summary-label">Voortgang</p>
                <h3 className="summary-value">
                  {(() => {
                    const personalDebts = debts.filter(
                      (d) => d.category === "Persoonlijk"
                    );
                    const totalOriginal = personalDebts.reduce(
                      (sum, d) => sum + d.originalAmount,
                      0
                    );
                    const totalPaidPersonal = personalDebts.reduce(
                      (sum, d) => sum + (d.originalAmount - d.currentAmount),
                      0
                    );
                    return totalOriginal > 0
                      ? ((totalPaidPersonal / totalOriginal) * 100).toFixed(0)
                      : 0;
                  })()}
                  %
                </h3>
              </div>
            </div>
          </div>

          {/* Personal Debts Cards */}
          <div className="debts-grid">
            {activeDebts
              .filter((d) => d.category === "Persoonlijk")
              .map((debt) => (
                <div
                  key={debt.id}
                  className={`debt-card ${debt.status} personal-card`}
                >
                  <div className="debt-header">
                    <div className="debt-info">
                      <h4 className="debt-name">{debt.name}</h4>
                      <span className="debt-category personal">
                        {debt.category}
                      </span>
                      <span className="debt-creditor">
                        <Target size={14} />
                        {debt.creditor}
                      </span>
                    </div>

                    <div className="debt-actions">
                      <button
                        className="icon-btn-small"
                        onClick={() => setShowHistory(debt)}
                        title="Betalingsgeschiedenis"
                      >
                        <History size={16} />
                      </button>
                      <button
                        className="icon-btn-small"
                        onClick={() => handleEdit(debt)}
                        title="Bewerken"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button
                        className="icon-btn-small delete"
                        onClick={() => handleDelete(debt.id)}
                        title="Verwijderen"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </div>

                  <div className="debt-amounts">
                    <div className="amount-box">
                      <span className="amount-label">Restant</span>
                      <span className="amount-value large">
                        €{debt.currentAmount.toFixed(2)}
                      </span>
                    </div>
                    <div className="amount-box">
                      <span className="amount-label">Afbetaald</span>
                      <span className="amount-value">
                        €{debt.totalPaid.toFixed(2)}
                      </span>
                    </div>
                    {debt.monthlyPayment > 0 && (
                      <div className="amount-box">
                        <span className="amount-label">Streefbedrag</span>
                        <span className="amount-value">
                          €{debt.monthlyPayment.toFixed(2)}
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="debt-progress-container">
                    <div className="debt-progress-bar">
                      <div
                        className={`debt-progress-fill ${debt.status}`}
                        style={{ width: `${debt.progress}%` }}
                      />
                    </div>
                    <span className="debt-percentage">
                      {debt.progress.toFixed(0)}%
                    </span>
                  </div>

                  {debt.progress >= 25 && debt.progress < 100 && (
                    <div className="milestone-badges">
                      {debt.progress >= 25 && (
                        <span className="milestone-badge">🎯 25%</span>
                      )}
                      {debt.progress >= 50 && (
                        <span className="milestone-badge">🔥 50%</span>
                      )}
                      {debt.progress >= 75 && (
                        <span className="milestone-badge">⭐ 75%</span>
                      )}
                    </div>
                  )}

                  <div className="debt-footer">
                    <div className="debt-timeline">
                      <Calendar size={16} />
                      <span className="flexible-payment-text">
                        {debt.paymentType === "flexible"
                          ? "Betaal wanneer mogelijk"
                          : `Nog ${debt.monthsRemaining} maanden`}
                      </span>
                      {debt.monthlyPayment > 0 &&
                        debt.monthsRemaining > 0 &&
                        debt.paymentType === "flexible" && (
                          <span className="payoff-estimate">
                            (~{debt.monthsRemaining} maanden bij streefbedrag)
                          </span>
                        )}
                    </div>

                    {debt.payments.length > 0 && (
                      <span className="flexible-payments-badge">
                        💰 {debt.payments.length} betalingen gedaan
                      </span>
                    )}
                  </div>

                  {debt.currentAmount <= (debt.monthlyPayment || 100) &&
                    debt.currentAmount > 0 && (
                      <button
                        className="complete-debt-btn"
                        onClick={() => markAsCompleted(debt.id)}
                      >
                        <CheckCircle size={16} />
                        Markeer als Afgerond
                      </button>
                    )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* No Active Debts */}
      {activeDebts.length === 0 && (
        <div className="no-debts">
          <Trophy size={48} />
          <p>🎉 Geen actieve schulden!</p>
          <p className="no-debts-hint">
            Je bent schuldenvrij! Geweldig gedaan!
          </p>
        </div>
      )}

      {/* Payment History Modal */}
      {showHistory && (
        <div className="form-modal">
          <div className="history-card">
            <div className="form-header">
              <h3>
                <History size={20} />
                Betalingsgeschiedenis - {showHistory.name}
              </h3>
              <button
                className="close-btn"
                onClick={() => setShowHistory(null)}
              >
                ×
              </button>
            </div>

            <div className="history-content">
              {showHistory.payments.length === 0 ? (
                <p className="no-history">Nog geen betalingen geregistreerd</p>
              ) : (
                <div className="history-timeline">
                  {showHistory.payments.map((payment, index) => {
                    const isExtra = payment.amount > showHistory.monthlyPayment;
                    return (
                      <div
                        key={index}
                        className={`history-item ${
                          isExtra ? "extra" : "regular"
                        }`}
                      >
                        <div className="history-date">
                          {format(new Date(payment.date), "dd MMM yyyy", {
                            locale: nl,
                          })}
                        </div>
                        <div className="history-details">
                          <span className="history-amount">
                            €{payment.amount.toFixed(2)}
                          </span>
                          {isExtra && (
                            <span className="extra-badge">Extra betaling!</span>
                          )}
                          {payment.description && (
                            <span className="history-description">
                              {payment.description}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              <div className="history-summary">
                <div className="summary-row">
                  <span>Totaal betalingen:</span>
                  <strong>{showHistory.payments.length}</strong>
                </div>
                <div className="summary-row">
                  <span>Reguliere betalingen:</span>
                  <strong>{showHistory.regularPayments.length}</strong>
                </div>
                <div className="summary-row">
                  <span>Extra betalingen:</span>
                  <strong className="extra-text">
                    {showHistory.extraPayments.length}
                  </strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Active Debts */}
      <div className="debts-section">
        <h3 className="subsection-title">
          <Clock size={20} />
          Actieve Schulden ({activeDebts.length})
        </h3>

        {activeDebts.length === 0 ? (
          <div className="no-debts">
            <Trophy size={48} />
            <p>🎉 Geen actieve schulden!</p>
            <p className="no-debts-hint">
              Je bent schuldenvrij! Geweldig gedaan!
            </p>
          </div>
        ) : (
          <div className="debts-grid">
            {activeDebts.map((debt) => (
              <div key={debt.id} className={`debt-card ${debt.status}`}>
                <div className="debt-header">
                  <div className="debt-info">
                    <h4 className="debt-name">{debt.name}</h4>
                    <span className="debt-category">{debt.category}</span>
                    <span className="debt-creditor">
                      <CreditCard size={14} />
                      {debt.creditor}
                    </span>
                  </div>

                  <div className="debt-actions">
                    <button
                      className="icon-btn-small"
                      onClick={() => setShowHistory(debt)}
                      title="Betalingsgeschiedenis"
                    >
                      <History size={16} />
                    </button>
                    <button
                      className="icon-btn-small"
                      onClick={() => handleEdit(debt)}
                      title="Bewerken"
                    >
                      <Edit2 size={16} />
                    </button>
                    <button
                      className="icon-btn-small delete"
                      onClick={() => handleDelete(debt.id)}
                      title="Verwijderen"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                {debt.isAutomatic && (
                  <div className="automatic-badge">
                    <CheckCircle size={14} />
                    Automatische incasso
                  </div>
                )}

                <div className="debt-amounts">
                  <div className="amount-box">
                    <span className="amount-label">Restant</span>
                    <span className="amount-value large">
                      €{debt.currentAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="amount-box">
                    <span className="amount-label">Afbetaald</span>
                    <span className="amount-value">
                      €{debt.totalPaid.toFixed(2)}
                    </span>
                  </div>
                  <div className="amount-box">
                    <span className="amount-label">Per maand</span>
                    <span className="amount-value">
                      €{(debt.monthlyPayment || 0).toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="debt-progress-container">
                  <div className="debt-progress-bar">
                    <div
                      className={`debt-progress-fill ${debt.status}`}
                      style={{ width: `${debt.progress}%` }}
                    />
                  </div>
                  <span className="debt-percentage">
                    {debt.progress.toFixed(0)}%
                  </span>
                </div>

                {/* Milestones */}
                {debt.progress >= 25 && debt.progress < 100 && (
                  <div className="milestone-badges">
                    {debt.progress >= 25 && (
                      <span className="milestone-badge">🎯 25%</span>
                    )}
                    {debt.progress >= 50 && (
                      <span className="milestone-badge">🔥 50%</span>
                    )}
                    {debt.progress >= 75 && (
                      <span className="milestone-badge">⭐ 75%</span>
                    )}
                  </div>
                )}

                <div className="debt-footer">
                  <div className="debt-timeline">
                    {debt.paymentType === "flexible" ? (
                      <>
                        <Calendar size={16} />
                        <span className="flexible-payment-text">
                          Betaal wanneer mogelijk
                        </span>
                        {debt.monthlyPayment > 0 &&
                          debt.monthsRemaining > 0 && (
                            <span className="payoff-estimate">
                              (Streefbedrag: €{debt.monthlyPayment.toFixed(2)}
                              /maand → ~{debt.monthsRemaining} maanden)
                            </span>
                          )}
                      </>
                    ) : debt.monthsRemaining > 0 ? (
                      <>
                        <Calendar size={16} />
                        <span>Nog {debt.monthsRemaining} maanden</span>
                        {debt.payoffDate && (
                          <span className="payoff-date">
                            (Schuldenvrij:{" "}
                            {format(debt.payoffDate, "MMMM yyyy", {
                              locale: nl,
                            })}
                            )
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="almost-done">Bijna klaar! 🎉</span>
                    )}
                  </div>

                  {debt.extraPayments.length > 0 &&
                    debt.paymentType === "fixed" && (
                      <span className="extra-payments-badge">
                        ⚡ {debt.extraPayments.length} extra betalingen
                      </span>
                    )}

                  {debt.paymentType === "flexible" &&
                    debt.payments.length > 0 && (
                      <span className="flexible-payments-badge">
                        💰 {debt.payments.length} betalingen gedaan
                      </span>
                    )}
                </div>

                {debt.currentAmount <= debt.monthlyPayment && (
                  <button
                    className="complete-debt-btn"
                    onClick={() => markAsCompleted(debt.id)}
                  >
                    <CheckCircle size={16} />
                    Markeer als Afgerond
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Completed Debts */}
      {completedDebts.length > 0 && (
        <div className="debts-section completed-section">
          <h3 className="subsection-title">
            <Trophy size={20} />
            Afgeronde Schulden ({completedDebts.length})
          </h3>

          <div className="completed-debts-grid">
            {completedDebts.map((debt) => (
              <div key={debt.id} className="debt-card completed">
                <div className="completed-badge-large">
                  <CheckCircle size={32} />
                  <span>VOLTOOID</span>
                </div>

                <div className="debt-header">
                  <div className="debt-info">
                    <h4 className="debt-name">{debt.name}</h4>
                    <span className="debt-category">{debt.category}</span>
                    <span className="debt-creditor">
                      <CreditCard size={14} />
                      {debt.creditor}
                    </span>
                  </div>

                  <div className="debt-actions">
                    <button
                      className="icon-btn-small"
                      onClick={() => setShowHistory(debt)}
                      title="Betalingsgeschiedenis"
                    >
                      <History size={16} />
                    </button>
                    <button
                      className="icon-btn-small delete"
                      onClick={() => handleDelete(debt.id)}
                      title="Verwijderen"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>

                <div className="completed-stats">
                  <div className="stat-item">
                    <span className="stat-label">Totaal Afbetaald</span>
                    <span className="stat-value">
                      €{debt.originalAmount.toFixed(2)}
                    </span>
                  </div>
                  <div className="stat-item">
                    <span className="stat-label">Betalingen</span>
                    <span className="stat-value">{debt.payments.length}</span>
                  </div>
                  {debt.extraPayments.length > 0 && (
                    <div className="stat-item">
                      <span className="stat-label">Extra Betalingen</span>
                      <span className="stat-value extra-text">
                        {debt.extraPayments.length}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default Debts;
