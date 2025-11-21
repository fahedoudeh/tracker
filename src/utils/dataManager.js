const API_URL = "http://localhost:5000/api";

// Load data from server
export const loadData = async () => {
  try {
    const response = await fetch(`${API_URL}/data`);
    if (!response.ok) throw new Error("Failed to load data");
    return await response.json();
  } catch (error) {
    console.error("Error loading data:", error);
    // Return default structure if server fails
    return {
      transactions: [],
      categories: [],
      budgetLimits: {},
      goals: [],
      settings: {},
    };
  }
};

// Save data to server
export const saveData = async (data) => {
  try {
    const response = await fetch(`${API_URL}/data`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data),
    });

    if (!response.ok) throw new Error("Failed to save data");
    return await response.json();
  } catch (error) {
    console.error("Error saving data:", error);
    throw error;
  }
};

// Create backup
export const createBackup = async () => {
  try {
    const response = await fetch(`${API_URL}/backup`);
    if (!response.ok) throw new Error("Failed to create backup");
    return await response.json();
  } catch (error) {
    console.error("Error creating backup:", error);
    throw error;
  }
};

// Export data as JSON file (for manual download)
export const exportToJSON = (data) => {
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
