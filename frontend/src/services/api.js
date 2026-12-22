
const API_BASE_URL = "http://localhost:5000";

// Check backend connection
export const checkBackendHealth = async () => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/health`);

    if (!response.ok) {
      throw new Error("Backend health check failed");
    }

    return await response.json();
  } catch (error) {
    console.error("Backend connection error:", error);
    throw error;
  }
};

// Submit a new customer enquiry
export const createCustomer = async (customerData) => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/customers`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(customerData),
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to submit enquiry");
    }

    return result;
  } catch (error) {
    console.error("Customer submission error:", error);
    throw error;
  }
};

// Fetch AI usage report (Management only)
export const getAIUsageReport = async () => {
  try {
    const token = localStorage.getItem("srkToken");

    if (!token) {
      throw new Error("Management authentication required. Please log in again.");
    }

    const response = await fetch(`${API_BASE_URL}/api/ai-usage/report`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const result = await response.json();

    if (!response.ok) {
      throw new Error(result.message || "Unable to fetch AI usage report");
    }

    return result;
  } catch (error) {
    console.error("AI usage report error:", error);
    throw error;
  }
};
