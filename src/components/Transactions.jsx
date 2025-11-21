import React, { useState, useMemo } from "react";
import {
  Plus,
  X,
  Edit2,
  Trash2,
  Search,
  Filter,
  Repeat,
  Calendar,
} from "lucide-react";
import { format } from "date-fns";
import { nl } from "date-fns/locale";
import "./Transactions.css";

const Transactions = ({
  transactions,
  setTransactions,
  categories,
  recurringTransactions,
  setRecurringTransactions,
  debts,
  setDebts,
}) => {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState("all");
  const [filterCategory, setFilterCategory] = useState("all");
  const [formData, setFormData] = useState({
    type: "expense",
    category: "",
    amount: "",
    date: format(new Date(), "yyyy-MM-dd"),
    description: "",
    isRecurring: false,
    frequency: "monthly",
    debtId: null,
  });

  const handleSubmit = (e) => {
    e.preventDefault();

    const newTransaction = {
      id: editingId || Date.now(),
      ...formData,
      amount: parseFloat(formData.amount),
    };

    // Check if this is a debt payment
    const isDebtCategory =
      categories.debts && categories.debts.includes(formData.category);

    if (isDebtCategory && formData.type === "expense") {
      // Find matching debt or create link
      const matchingDebt = debts.find(
        (d) => d.category === formData.category && !d.completed
      );

      if (matchingDebt) {
        newTransaction.debtId = matchingDebt.id;

        // Update debt's current amount
        const updatedDebts = debts.map((d) => {
          if (d.id === matchingDebt.id) {
            const newAmount = Math.max(
              0,
              d.currentAmount - parseFloat(formData.amount)
            );
            return {
              ...d,
              currentAmount: newAmount,
              paymentHistory: [
                ...(d.paymentHistory || []),
                {
                  date: formData.date,
                  amount: parseFloat(formData.amount),
                  description: formData.description,
                  previousAmount: d.currentAmount,
                  newAmount: newAmount,
                },
              ],
            };
          }
          return d;
        });
        setDebts(updatedDebts);
      }
    }

    if (editingId) {
      setTransactions(
        transactions.map((t) => (t.id === editingId ? newTransaction : t))
      );
    } else {
      setTransactions([...transactions, newTransaction]);
    }

    if (formData.isRecurring) {
      const recurring = {
        id: newTransaction.id,
        ...formData,
        amount: parseFloat(formData.amount),
        active: true,
        startDate: formData.date,
      };

      if (editingId) {
        setRecurringTransactions(
          recurringTransactions.map((r) => (r.id === editingId ? recurring : r))
        );
      } else {
        setRecurringTransactions([...recurringTransactions, recurring]);
      }
    }

    resetForm();
  };

  const resetForm = () => {
    setFormData({
      type: "expense",
      category: "",
      amount: "",
      date: format(new Date(), "yyyy-MM-dd"),
      description: "",
      isRecurring: false,
      frequency: "monthly",
      debtId: null,
    });
    setEditingId(null);
    setShowForm(false);
  };

  const handleEdit = (transaction) => {
    setFormData({
      type: transaction.type,
      category: transaction.category,
      amount: transaction.amount.toString(),
      date: transaction.date,
      description: transaction.description || "",
      isRecurring: transaction.isRecurring || false,
      frequency: transaction.frequency || "monthly",
      debtId: transaction.debtId || null,
    });
    setEditingId(transaction.id);
    setShowForm(true);
  };

  const handleDelete = (id) => {
    if (
      window.confirm("Weet je zeker dat je deze transactie wilt verwijderen?")
    ) {
      setTransactions(transactions.filter((t) => t.id !== id));
      setRecurringTransactions(
        recurringTransactions.filter((r) => r.id !== id)
      );
    }
  };

  const toggleRecurring = (id) => {
    setRecurringTransactions(
      recurringTransactions.map((r) =>
        r.id === id ? { ...r, active: !r.active } : r
      )
    );
  };

  const stopRecurring = (id, endDate) => {
    setRecurringTransactions(
      recurringTransactions.map((r) =>
        r.id === id ? { ...r, active: false, endDate } : r
      )
    );
  };

  const filteredTransactions = useMemo(() => {
    return transactions
      .filter((t) => {
        const matchesSearch =
          t.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (t.description &&
            t.description.toLowerCase().includes(searchTerm.toLowerCase()));
        const matchesType = filterType === "all" || t.type === filterType;
        const matchesCategory =
          filterCategory === "all" || t.category === filterCategory;

        return matchesSearch && matchesType && matchesCategory;
      })
      .sort((a, b) => new Date(b.date) - new Date(a.date));
  }, [transactions, searchTerm, filterType, filterCategory]);

  const allCategories = useMemo(() => {
    const income = Array.isArray(categories?.income) ? categories.income : [];
    const expenses = Array.isArray(categories?.expenses)
      ? categories.expenses
      : [];
    const debtsArr = Array.isArray(categories?.debts) ? categories.debts : [];
    return [...income, ...expenses, ...debtsArr];
  }, [categories]);

  // Get current category type options
  const getCurrentCategoryOptions = () => {
    if (formData.type === "income") {
      return categories.income || [];
    } else {
      // Combine expenses and debts for expense type
      const expenses = categories.expenses || [];
      const debtsArr = categories.debts || [];
      return [...expenses, ...debtsArr];
    }
  };

  return (
    <div className="transactions-page">
      <div className="page-header">
        <h2 className="section-title">Transacties</h2>
        <button className="primary-btn" onClick={() => setShowForm(!showForm)}>
          <Plus size={20} />
          Nieuwe Transactie
        </button>
      </div>

      {/* Transaction Form */}
      {showForm && (
        <div className="form-modal">
          <div className="form-card">
            <div className="form-header">
              <h3>{editingId ? "Transactie Bewerken" : "Nieuwe Transactie"}</h3>
              <button className="close-btn" onClick={resetForm}>
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div className="form-row">
                <div className="form-group">
                  <label>Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        type: e.target.value,
                        category: "",
                      })
                    }
                    required
                  >
                    <option value="expense">Uitgave</option>
                    <option value="income">Inkomen</option>
                  </select>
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
                    {getCurrentCategoryOptions().map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Bedrag (€)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.amount}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: e.target.value })
                    }
                    placeholder="0.00"
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Datum</label>
                  <input
                    type="date"
                    value={formData.date}
                    onChange={(e) =>
                      setFormData({ ...formData, date: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Beschrijving (optioneel)</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) =>
                    setFormData({ ...formData, description: e.target.value })
                  }
                  placeholder="Voeg een notitie toe..."
                />
              </div>

              <div className="checkbox-group">
                <label>
                  <input
                    type="checkbox"
                    checked={formData.isRecurring}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        isRecurring: e.target.checked,
                      })
                    }
                  />
                  <span>Terugkerende transactie</span>
                </label>
              </div>

              {formData.isRecurring && (
                <div className="form-group">
                  <label>Frequentie</label>
                  <select
                    value={formData.frequency}
                    onChange={(e) =>
                      setFormData({ ...formData, frequency: e.target.value })
                    }
                  >
                    <option value="weekly">Wekelijks</option>
                    <option value="monthly">Maandelijks</option>
                    <option value="yearly">Jaarlijks</option>
                  </select>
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

      {/* Filters */}
      <div className="filters-section">
        <div className="search-box">
          <Search size={20} />
          <input
            type="text"
            placeholder="Zoek transacties..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <select
          className="filter-select"
          value={filterType}
          onChange={(e) => setFilterType(e.target.value)}
        >
          <option value="all">Alle Types</option>
          <option value="income">Inkomen</option>
          <option value="expense">Uitgaven</option>
        </select>

        <select
          className="filter-select"
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
        >
          <option value="all">Alle Categorieën</option>
          {allCategories.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>
      </div>

      {/* Recurring Transactions */}
      {recurringTransactions.length > 0 && (
        <div className="recurring-section">
          <h3 className="subsection-title">
            <Repeat size={20} />
            Terugkerende Transacties
          </h3>
          <div className="recurring-list">
            {recurringTransactions.map((recurring) => (
              <div key={recurring.id} className="recurring-item">
                <div className="recurring-info">
                  <span className="recurring-category">
                    {recurring.category}
                  </span>
                  <span className="recurring-details">
                    €{recurring.amount.toFixed(2)} ·{" "}
                    {recurring.frequency === "weekly"
                      ? "Wekelijks"
                      : recurring.frequency === "monthly"
                      ? "Maandelijks"
                      : "Jaarlijks"}
                  </span>
                </div>
                <div className="recurring-actions">
                  <label className="toggle-switch">
                    <input
                      type="checkbox"
                      checked={recurring.active}
                      onChange={() => toggleRecurring(recurring.id)}
                    />
                    <span className="toggle-slider"></span>
                  </label>
                  {recurring.active && (
                    <button
                      className="icon-btn-small"
                      onClick={() => {
                        const endDate = prompt("Einddatum (YYYY-MM-DD):");
                        if (endDate) stopRecurring(recurring.id, endDate);
                      }}
                      title="Stop terugkerende transactie"
                    >
                      <Calendar size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Transactions List */}
      <div className="transactions-container">
        <h3 className="subsection-title">
          Alle Transacties ({filteredTransactions.length})
        </h3>

        {filteredTransactions.length === 0 ? (
          <div className="no-transactions">
            <p>Geen transacties gevonden</p>
          </div>
        ) : (
          <div className="transactions-table">
            {filteredTransactions.map((transaction) => {
              const isDebtPayment = transaction.debtId;
              return (
                <div key={transaction.id} className="transaction-row">
                  <div className="transaction-main">
                    <div className="transaction-details">
                      <span
                        className={`transaction-type-badge ${transaction.type}`}
                      >
                        {transaction.type === "income" ? "Inkomen" : "Uitgave"}
                      </span>
                      <div className="transaction-text">
                        <span className="transaction-category-name">
                          {transaction.category}
                          {isDebtPayment && (
                            <span className="debt-badge-small">💳 Schuld</span>
                          )}
                        </span>
                        {transaction.description && (
                          <span className="transaction-description">
                            {transaction.description}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="transaction-right">
                      <div className="transaction-meta">
                        <span className="transaction-date-badge">
                          {format(new Date(transaction.date), "dd MMM yyyy", {
                            locale: nl,
                          })}
                        </span>
                        <span
                          className={`transaction-amount-large ${transaction.type}`}
                        >
                          {transaction.type === "income" ? "+" : "-"}€
                          {transaction.amount.toFixed(2)}
                        </span>
                      </div>

                      <div className="transaction-actions-row">
                        {transaction.isRecurring && (
                          <span className="recurring-badge">
                            <Repeat size={14} />
                          </span>
                        )}
                        <button
                          className="icon-btn-small"
                          onClick={() => handleEdit(transaction)}
                          title="Bewerken"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          className="icon-btn-small delete"
                          onClick={() => handleDelete(transaction.id)}
                          title="Verwijderen"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Transactions;
