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