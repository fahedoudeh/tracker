import React, { useState } from "react";
import { Plus, X, Trash2, Settings as SettingsIcon } from "lucide-react";
import "./SettingsPanel.css";

const SettingsPanel = ({
  categories,
  setCategories,
  darkMode,
  setDarkMode,
}) => {
  const [newCategory, setNewCategory] = useState("");
  const [categoryType, setCategoryType] = useState("expenses");

  const handleAddCategory = (e) => {
    e.preventDefault();

    if (newCategory.trim()) {
      const updatedCategories = { ...categories };

      // Safety check: ensure the array exists
      if (!Array.isArray(updatedCategories[categoryType])) {
        updatedCategories[categoryType] = [];
      }

      if (!updatedCategories[categoryType].includes(newCategory.trim())) {
        updatedCategories[categoryType] = [
          ...updatedCategories[categoryType],
          newCategory.trim(),
        ];
        setCategories(updatedCategories);
        setNewCategory("");
      } else {
        alert("Deze categorie bestaat al!");
      }
    }
  };

  const handleDeleteCategory = (type, category) => {
    if (
      window.confirm(`Weet je zeker dat je "${category}" wilt verwijderen?`)
    ) {
      const updatedCategories = { ...categories };
      updatedCategories[type] = updatedCategories[type].filter(
        (c) => c !== category
      );
      setCategories(updatedCategories);
    }
  };

  const handleClearAllData = () => {
    const confirmation = window.prompt(
      'Type "VERWIJDER" om alle data te wissen. Deze actie kan niet ongedaan worden gemaakt!'
    );

    if (confirmation === "VERWIJDER") {
      if (
        window.confirm(
          "Laatste waarschuwing! Dit verwijdert ALLES. Weet je het zeker?"
        )
      ) {
        // Just reload - Supabase data stays safe
        window.location.reload();
      }
    }
  };

  // Safety checks for categories
  const safeIncome = Array.isArray(categories?.income) ? categories.income : [];
  const safeExpenses = Array.isArray(categories?.expenses)
    ? categories.expenses
    : [];

  return (
    <div className="settings-page">
      <h2 className="section-title">Instellingen</h2>

      {/* Dark Mode Toggle */}
      <div className="settings-section">
        <h3 className="settings-section-title">
          <SettingsIcon size={20} />
          Weergave
        </h3>

        <div className="setting-item">
          <div className="setting-info">
            <h4>Donkere Modus</h4>
            <p>Schakel tussen lichte en donkere weergave</p>
          </div>
          <label className="toggle-switch-large">
            <input
              type="checkbox"
              checked={darkMode}
              onChange={(e) => setDarkMode(e.target.checked)}
            />
            <span className="toggle-slider-large"></span>
          </label>
        </div>
      </div>

      {/* Category Management */}
      <div className="settings-section">
        <h3 className="settings-section-title">
          <SettingsIcon size={20} />
          Categorieën Beheren
        </h3>

        <form onSubmit={handleAddCategory} className="add-category-form">
          <select
            value={categoryType}
            onChange={(e) => setCategoryType(e.target.value)}
            className="category-type-select"
          >
            <option value="expenses">Uitgaven</option>
            <option value="income">Inkomen</option>
          </select>

          <input
            type="text"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
            placeholder="Nieuwe categorie..."
            className="category-input"
          />

          <button type="submit" className="add-category-btn">
            <Plus size={20} />
            Toevoegen
          </button>
        </form>

        {/* Income Categories */}
        <div className="categories-group">
          <h4 className="categories-group-title">Inkomen Categorieën</h4>
          <div className="categories-list">
            {safeIncome.map((cat, index) => (
              <div key={index} className="category-chip">
                <span>{cat}</span>
                <button
                  onClick={() => handleDeleteCategory("income", cat)}
                  className="delete-category-btn"
                  title="Verwijder categorie"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {safeIncome.length === 0 && (
              <p className="no-categories">Geen inkomen categorieën</p>
            )}
          </div>
        </div>

        {/* Expense Categories */}
        <div className="categories-group">
          <h4 className="categories-group-title">Uitgaven Categorieën</h4>
          <div className="categories-list">
            {safeExpenses.map((cat, index) => (
              <div key={index} className="category-chip">
                <span>{cat}</span>
                <button
                  onClick={() => handleDeleteCategory("expenses", cat)}
                  className="delete-category-btn"
                  title="Verwijder categorie"
                >
                  <X size={14} />
                </button>
              </div>
            ))}
            {safeExpenses.length === 0 && (
              <p className="no-categories">Geen uitgaven categorieën</p>
            )}
          </div>
        </div>
      </div>

      {/* Data Management */}
      <div className="settings-section danger-section">
        <h3 className="settings-section-title">
          <Trash2 size={20} />
          Data Beheer
        </h3>

        <div className="danger-zone">
          <div className="danger-info">
            <h4>Cache Wissen</h4>
            <p>Dit vernieuwt de app. Je data in Supabase blijft veilig.</p>
          </div>
          <button className="danger-btn" onClick={handleClearAllData}>
            <Trash2 size={16} />
            Cache Wissen
          </button>
        </div>
      </div>

      {/* App Info */}
      <div className="settings-section">
        <h3 className="settings-section-title">Over</h3>
        <div className="app-info">
          <p>
            <strong>Budget Tracker</strong> - Versie 2.0.0
          </p>
          <p>
            Een complete financiële management tool met cloud sync via Supabase.
          </p>
          <div className="features-list">
            <h4>Functies:</h4>
            <ul>
              <li>✓ Cloud synchronisatie</li>
              <li>✓ Gebruikersaccounts</li>
              <li>✓ Transacties met schulden tracking</li>
              <li>✓ Budget limieten met waarschuwingen</li>
              <li>✓ Geavanceerde analyses en grafieken</li>
              <li>✓ Spaardoelen tracking</li>
              <li>✓ Notities functie</li>
              <li>✓ Donkere modus</li>
              <li>✓ Volledig responsive design</li>
            </ul>
          </div>

          <div className="storage-info">
            <h4>Data Opslag:</h4>
            <p>
              Al je data wordt veilig opgeslagen in de cloud via Supabase.
              Toegankelijk vanaf elk apparaat!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsPanel;
