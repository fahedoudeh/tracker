import React, { useState, useEffect } from "react";
import {
  Wallet,
  Home,
  TrendingUp,
  TrendingDown,
  FileText,
  Settings,
  PieChart,
  BarChart3,
  Target,
  Download,
  Upload,
  CreditCard,
  LogOut,
  Moon,
  Sun,
  StickyNote,
} from "lucide-react";
import { supabase } from "./utils/supabaseClient";
import Auth from "./components/Auth";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";
import Budget from "./components/Budget";
import Analytics from "./components/Analytics";
import Goals from "./components/Goals";
import Debts from "./components/Debts";
import Notes from "./components/Notes";
import SettingsPanel from "./components/SettingsPanel";
import { MessageSquare } from "lucide-react"; 
import Feedback from "./components/Feedback";
import "./App.css";

function App() {
  const [session, setSession] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeView, setActiveView] = useState("dashboard");
  const [darkMode, setDarkMode] = useState(false);
  const [saveStatus, setSaveStatus] = useState("");

  const [showFeedback, setShowFeedback] = useState(false);

  // Initialize data states
  const [transactions, setTransactions] = useState([]);
  const [categories, setCategories] = useState({
    income: ["Salaris", "Toeslagen"],
    expenses: [
      "Huur",
      "Energie",
      "Water",
      "Internet",
      "Telefoon",
      "ZLM",
      "Kinderopvang",
      "Online Subscriptions",
      "Boodschappen",
      "Transport",
      "Verzekeringen",
      "Overig",
    ],
    debts: ["Studieschuld", "Toeslagenschuld", "Persoonlijk"],
  });
  const [budgetLimits, setBudgetLimits] = useState({});
  const [recurringTransactions, setRecurringTransactions] = useState([]);
  const [goals, setGoals] = useState([]);
  const [debts, setDebts] = useState([]);

  // Check for existing session on mount
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Load data from Supabase when user is logged in
  useEffect(() => {
    if (session?.user) {
      loadDataFromSupabase();
    }
  }, [session]);

  const loadDataFromSupabase = async () => {
    try {
      console.log("📥 Loading data from Supabase...");

      const { data, error } = await supabase
        .from("budget_data")
        .select("*")
        .eq("user_id", session.user.id)
        .single();

      if (error && error.code !== "PGRST116") {
        throw error;
      }

      if (data) {
        setTransactions(data.transactions || []);
        setCategories(data.categories || categories);
        setBudgetLimits(data.budget_limits || {});
        setRecurringTransactions(data.recurring_transactions || []);
        setGoals(data.goals || []);
        setDebts(data.debts || []);
        setDarkMode(data.settings?.darkMode || false);
        console.log("✅ Data loaded from Supabase");
      }
    } catch (error) {
      console.error("❌ Error loading data:", error);
    }
  };

  // Save data to Supabase whenever it changes
  useEffect(() => {
    if (session?.user && !loading) {
      const saveDataToSupabase = async () => {
        try {
          setSaveStatus("saving");

          // First check if data exists
          const { data: existing } = await supabase
            .from("budget_data")
            .select("id")
            .eq("user_id", session.user.id)
            .single();

          const dataToSave = {
            user_id: session.user.id,
            transactions,
            categories,
            budget_limits: budgetLimits,
            recurring_transactions: recurringTransactions,
            goals,
            debts,
            settings: { darkMode },
            updated_at: new Date().toISOString(),
          };

          if (existing) {
            // UPDATE existing record
            const { error } = await supabase
              .from("budget_data")
              .update(dataToSave)
              .eq("user_id", session.user.id);

            if (error) throw error;
          } else {
            // INSERT new record
            const { error } = await supabase
              .from("budget_data")
              .insert(dataToSave);

            if (error) throw error;
          }

          setSaveStatus("saved");
          console.log("💾 Data saved to Supabase");

          setTimeout(() => setSaveStatus(""), 2000);
        } catch (error) {
          console.error("❌ Error saving data:", error);
          setSaveStatus("error");
        }
      };

      const timeoutId = setTimeout(saveDataToSupabase, 1000);
      return () => clearTimeout(timeoutId);
    }
  }, [
    transactions,
    categories,
    budgetLimits,
    recurringTransactions,
    goals,
    debts,
    darkMode,
    session,
    loading,
  ]);

  // Apply dark mode
  useEffect(() => {
    if (darkMode) {
      document.body.classList.add("dark-mode");
    } else {
      document.body.classList.remove("dark-mode");
    }
  }, [darkMode]);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    setSession(null);
    setActiveView("dashboard");
  };

  const handleExport = () => {
    const data = {
      transactions,
      categories,
      budgetLimits,
      recurringTransactions,
      goals,
      debts,
      settings: { darkMode },
    };

    const dataStr = JSON.stringify(data, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `budget-export-${
      new Date().toISOString().split("T")[0]
    }.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImport = (event) => {
    const file = event.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = async (e) => {
        try {
          const data = JSON.parse(e.target.result);

          setTransactions(data.transactions || []);
          setCategories(data.categories || categories);
          setBudgetLimits(data.budgetLimits || {});
          setRecurringTransactions(data.recurringTransactions || []);
          setGoals(data.goals || []);
          setDebts(data.debts || []);
          if (data.settings?.darkMode !== undefined) {
            setDarkMode(data.settings.darkMode);
          }

          alert("✅ Data succesvol geïmporteerd!");
        } catch (error) {
          alert("❌ Ongeldige JSON file");
        }
      };
      reader.readAsText(file);
    }
  };

  const menuItems = [
    { id: "dashboard", label: "Dashboard", icon: Home },
    { id: "transactions", label: "Transacties", icon: Wallet },
    { id: "budget", label: "Budget", icon: Target },
    { id: "debts", label: "Schulden", icon: CreditCard },
    { id: "analytics", label: "Analyses", icon: BarChart3 },
    { id: "goals", label: "Doelen", icon: TrendingUp },
    { id: "notes", label: "Notities", icon: StickyNote },
    { id: "settings", label: "Instellingen", icon: Settings },
  ];

  // Show auth screen if not logged in
  if (!session) {
    return <Auth />;
  }

  if (loading) {
    return (
      <div
        className="app-container"
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: "100vh",
        }}
      >
        <div style={{ textAlign: "center" }}>
          <Wallet size={48} style={{ animation: "pulse 1.5s infinite" }} />
          <p>Data laden...</p>
        </div>
        
      </div>
    );
  }

  return (
    <div className="app-container">
      {/* Header */}
      <header className="app-header">
        <div className="header-content">
          <div className="logo">
            <Wallet size={32} />
            <div className="logo-text">
              <h1>
                {session.user.user_metadata?.full_name ||
                  session.user.email?.split("@")[0] ||
                  "Gebruiker"}
              </h1>
              <span className="logo-subtitle">Mijn Financiën</span>
            </div>
            {saveStatus === "saving" && (
              <span
                style={{
                  fontSize: "12px",
                  color: "rgba(255,255,255,0.8)",
                  marginLeft: "1rem",
                }}
              >
                💾 Opslaan...
              </span>
            )}
            {saveStatus === "saved" && (
              <span
                style={{
                  fontSize: "12px",
                  color: "#4CAF50",
                  marginLeft: "1rem",
                }}
              >
                ✓ Opgeslagen
              </span>
            )}
            {saveStatus === "error" && (
              <span
                style={{
                  fontSize: "12px",
                  color: "#fca5a5",
                  marginLeft: "1rem",
                }}
              >
                ⚠ Save error
              </span>
            )}
          </div>
          <div className="header-actions">
           

            <button
              className="icon-btn"
              onClick={() => setDarkMode(!darkMode)}
              title={darkMode ? "Light mode" : "Dark mode"}
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              className="icon-btn"
              onClick={handleExport}
              title="Exporteer data"
            >
              <Download size={20} />
            </button>
            <label className="icon-btn" title="Importeer data">
              <Upload size={20} />
              <input
                type="file"
                accept=".json"
                onChange={handleImport}
                style={{ display: "none" }}
              />
            </label>
            <button
              className="icon-btn"
              onClick={() => setShowFeedback(true)}
              title="Feedback geven"
            >
              <MessageSquare size={20} />
            </button>
            <button
              className="icon-btn logout-btn"
              onClick={handleLogout}
              title="Uitloggen"
            >
              <LogOut size={20} />
            </button>
          </div>
        </div>
      </header>

      {/* Navigation */}
      <nav className="app-nav">
        {menuItems.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={`nav-item ${activeView === item.id ? "active" : ""}`}
              onClick={() => setActiveView(item.id)}
            >
              <Icon size={20} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Main Content */}
      <main className="app-main">
        {activeView === "dashboard" && (
          <Dashboard
            transactions={transactions}
            categories={categories}
            budgetLimits={budgetLimits}
            debts={debts}
          />
        )}
        {activeView === "transactions" && (
          <Transactions
            transactions={transactions}
            setTransactions={setTransactions}
            categories={categories}
            recurringTransactions={recurringTransactions}
            setRecurringTransactions={setRecurringTransactions}
            debts={debts}
            setDebts={setDebts}
          />
        )}
        {activeView === "budget" && (
          <Budget
            budgetLimits={budgetLimits}
            setBudgetLimits={setBudgetLimits}
            categories={categories}
            transactions={transactions}
          />
        )}
        {activeView === "debts" && (
          <Debts
            debts={debts}
            setDebts={setDebts}
            transactions={transactions}
            categories={categories}
            setCategories={setCategories}
          />
        )}
        {activeView === "analytics" && (
          <Analytics transactions={transactions} categories={categories} />
        )}
        {activeView === "goals" && (
          <Goals
            goals={goals}
            setGoals={setGoals}
            transactions={transactions}
          />
        )}
        {activeView === "notes" && <Notes userId={session.user.id} />}
        {activeView === "settings" && (
          <SettingsPanel
            categories={categories}
            setCategories={setCategories}
            darkMode={darkMode}
            setDarkMode={setDarkMode}
          />
        )}
      </main>

      {/* Feedback Modal - MOVED HERE! */}
      {showFeedback && <Feedback onClose={() => setShowFeedback(false)} />}
    </div>
  );}

export default App;
