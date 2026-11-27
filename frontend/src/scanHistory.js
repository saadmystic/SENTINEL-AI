const HISTORY_KEY = "sentinel_scan_history";

export const saveScan = (scan) => {
  try {
    const existingHistory = JSON.parse(
      localStorage.getItem(HISTORY_KEY) || "[]"
    );

    const newScan = {
      id: crypto.randomUUID(),
      timestamp: new Date().toISOString(),
      ...scan,
    };

    const updatedHistory = [newScan, ...existingHistory].slice(0, 100);

    localStorage.setItem(HISTORY_KEY, JSON.stringify(updatedHistory));

    return newScan;
  } catch (error) {
    console.error("Unable to save scan history:", error);
    return null;
  }
};

export const getScanHistory = () => {
  try {
    return JSON.parse(localStorage.getItem(HISTORY_KEY) || "[]");
  } catch (error) {
    console.error("Unable to load scan history:", error);
    return [];
  }
};

export const clearScanHistory = () => {
  localStorage.removeItem(HISTORY_KEY);
};