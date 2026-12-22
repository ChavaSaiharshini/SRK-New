import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

const API_URL = "http://localhost:5000/api/customer-management";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const inputClass =
  "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-[#387b54]";

function CustomerProfile() {
  const { id } = useParams();
  const navigate = useNavigate();

  const token = localStorage.getItem("srkToken");

  const [customer, setCustomer] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeSection, setActiveSection] = useState("overview");
  const [saving, setSaving] = useState(false);

  const [profileForm, setProfileForm] = useState({});
  const [installationForm, setInstallationForm] = useState({});
  const [paymentForm, setPaymentForm] = useState({});

  const [serviceForm, setServiceForm] = useState({
    title: "",
    description: "",
    notes: "",
  });

  const [editingService, setEditingService] = useState(null);

  const headers = useMemo(
    () => ({
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    }),
    [token]
  );

  const loadCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      if (!token) {
        throw new Error("Please log in using your Management account.");
      }

      const response = await fetch(
        `${API_URL}/customers/${id}/profile`,
        { headers }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to load customer.");
      }

      const data = result.data;

      setCustomer(data);

      setProfileForm({
        name: data.name || "",
        phone: data.phone || "",
        email: data.email || "",
        propertyType: data.propertyType || "",
        monthlyBill: data.monthlyBill ?? "",
        location: data.location || "",
      });

      setInstallationForm({
        status: data.installation?.status || "Not Started",
        systemCapacity: data.installation?.systemCapacity ?? "",
        panelBrand: data.installation?.panelBrand || "",
        inverterBrand: data.installation?.inverterBrand || "",
        installationDate: data.installation?.installationDate
          ? data.installation.installationDate.slice(0, 10)
          : "",
        completionDate: data.installation?.completionDate
          ? data.installation.completionDate.slice(0, 10)
          : "",
        netMeteringStatus:
          data.installation?.netMeteringStatus || "Not Applied",
        subsidyStatus:
          data.installation?.subsidyStatus || "Not Applied",
        notes: data.installation?.notes || "",
      });

      setPaymentForm({
        totalAmount: data.payment?.totalAmount ?? 0,
        amountPaid: data.payment?.amountPaid ?? 0,
        paymentMethod: data.payment?.paymentMethod || "Other",
        paymentStatus: data.payment?.paymentStatus || "Pending",
        lastPaymentDate: data.payment?.lastPaymentDate
          ? data.payment.lastPaymentDate.slice(0, 10)
          : "",
        notes: data.payment?.notes || "",
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id, token, headers]);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      loadCustomer();
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [loadCustomer]);

  const saveSection = async (endpoint, body, successMessage) => {
    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/customers/${id}/${endpoint}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(body),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save changes.");
      }

      window.alert(successMessage);
      await loadCustomer();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = (e) => {
    e.preventDefault();

    saveSection(
      "profile",
      {
        ...profileForm,
        monthlyBill:
          profileForm.monthlyBill === ""
            ? null
            : Number(profileForm.monthlyBill),
      },
      "Customer profile updated successfully."
    );
  };

  const saveInstallation = (e) => {
    e.preventDefault();

    saveSection(
      "installation",
      {
        ...installationForm,
        systemCapacity:
          installationForm.systemCapacity === ""
            ? null
            : Number(installationForm.systemCapacity),
      },
      "Installation details updated successfully."
    );
  };

  const savePayment = (e) => {
    e.preventDefault();

    saveSection(
      "payment",
      {
        ...paymentForm,
        totalAmount: Number(paymentForm.totalAmount),
        amountPaid: Number(paymentForm.amountPaid),
      },
      "Payment information updated successfully."
    );
  };

  const addServiceRequest = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/customers/${id}/services`,
        {
          method: "POST",
          headers,
          body: JSON.stringify(serviceForm),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to add service request.");
      }

      setServiceForm({
        title: "",
        description: "",
        notes: "",
      });

      await loadCustomer();

      window.alert("Service request added successfully.");
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const updateService = async (requestId, updates) => {
    try {
      setSaving(true);

      const response = await fetch(
        `${API_URL}/customers/${id}/services/${requestId}`,
        {
          method: "PATCH",
          headers,
          body: JSON.stringify(updates),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to update service.");
      }

      await loadCustomer();
      setEditingService(null);
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  const sections = [
    { id: "overview", label: "Overview", icon: "◫" },
    { id: "installation", label: "Installation", icon: "☀" },
    { id: "payment", label: "Payments", icon: "₹" },
    { id: "services", label: "Service History", icon: "⚙" },
  ];

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f5f7f3]">
        <p className="text-sm font-medium text-gray-500">
          Loading customer profile...
        </p>
      </div>
    );
  }

  if (error || !customer) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-[#f5f7f3] p-6">
        <p className="text-lg font-semibold text-red-600">
          {error || "Customer not found."}
        </p>

        <button
          onClick={() => navigate("/management")}
          className="mt-5 rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white"
        >
          Back to Management
        </button>
      </div>
    );
  }

  const remainingAmount = Math.max(
    0,
    Number(paymentForm.totalAmount || 0) -
      Number(paymentForm.amountPaid || 0)
  );

  return (
    <div className="min-h-screen bg-[#f5f7f3] text-[#18352b]">
      {/* Header */}
      <header className="border-b border-[#e7ece5] bg-white px-5 py-5 sm:px-10">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold tracking-[0.2em] text-[#789084]">
              SRK SOLAR / CUSTOMER MANAGEMENT
            </p>

            <h1 className="mt-2 text-2xl font-bold sm:text-3xl">
              Customer Profile
            </h1>
          </div>

          <button
            onClick={() => navigate("/management")}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-semibold transition hover:bg-gray-50"
          >
            ← Back
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-7 px-5 py-8 sm:px-10">
        {/* Customer identity */}
        <section className="rounded-3xl bg-[#174b35] p-7 text-white shadow-sm sm:p-9">
          <div className="flex flex-wrap items-start justify-between gap-5">
            <div className="flex items-center gap-5">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/15 text-2xl font-bold">
                {customer.name?.charAt(0)?.toUpperCase() || "C"}
              </div>

              <div>
                <h2 className="text-2xl font-bold sm:text-3xl">
                  {customer.name}
                </h2>

                <p className="mt-2 text-sm text-green-100">
                  {customer.phone} · {customer.email || "No email"}
                </p>

                <p className="mt-1 text-sm text-green-100">
                  {customer.location || "Location not provided"}
                </p>
              </div>
            </div>

            <span className="rounded-full bg-[#c6e6a6] px-4 py-2 text-xs font-bold text-[#174b35]">
              ✓ Official Customer
            </span>
          </div>

          <div className="mt-8 grid gap-5 border-t border-white/15 pt-6 sm:grid-cols-3">
            <div>
              <p className="text-xs text-green-200">Customer Source</p>
              <p className="mt-2 font-semibold capitalize">
                {customer.source || "Direct"}
              </p>
            </div>

            <div>
              <p className="text-xs text-green-200">Property Type</p>
              <p className="mt-2 font-semibold">
                {customer.propertyType || "—"}
              </p>
            </div>

            <div>
              <p className="text-xs text-green-200">Monthly Electricity Bill</p>
              <p className="mt-2 font-semibold">
                {formatCurrency(customer.monthlyBill)}
              </p>
            </div>
          </div>
        </section>

        {/* Section navigation */}
        <nav className="flex gap-2 overflow-x-auto rounded-2xl border border-[#e8ede6] bg-white p-2">
          {sections.map((section) => (
            <button
              key={section.id}
              onClick={() => setActiveSection(section.id)}
              className={`shrink-0 rounded-xl px-5 py-3 text-sm font-semibold transition ${
                activeSection === section.id
                  ? "bg-[#174b35] text-white"
                  : "text-gray-500 hover:bg-gray-100"
              }`}
            >
              {section.icon} &nbsp; {section.label}
            </button>
          ))}
        </nav>

        {/* Overview */}
        {activeSection === "overview" && (
          <section className="grid gap-5 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e8ede6] bg-white p-7">
              <h3 className="text-xl font-bold">Customer Information</h3>

              <form onSubmit={saveProfile} className="mt-6 space-y-4">
                <label className="block text-sm font-medium">
                  Full Name
                  <input
                    required
                    className={`${inputClass} mt-2`}
                    value={profileForm.name || ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        name: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block text-sm font-medium">
                  Phone Number
                  <input
                    required
                    className={`${inputClass} mt-2`}
                    value={profileForm.phone || ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        phone: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block text-sm font-medium">
                  Email
                  <input
                    type="email"
                    className={`${inputClass} mt-2`}
                    value={profileForm.email || ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        email: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block text-sm font-medium">
                  Property Type
                  <select
                    className={`${inputClass} mt-2`}
                    value={profileForm.propertyType || ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        propertyType: e.target.value,
                      })
                    }
                  >
                    <option value="">Select property type</option>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Other">Other</option>
                  </select>
                </label>

                <label className="block text-sm font-medium">
                  Monthly Electricity Bill (₹)
                  <input
                    type="number"
                    min="0"
                    className={`${inputClass} mt-2`}
                    value={profileForm.monthlyBill ?? ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        monthlyBill: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="block text-sm font-medium">
                  Location
                  <input
                    className={`${inputClass} mt-2`}
                    value={profileForm.location || ""}
                    onChange={(e) =>
                      setProfileForm({
                        ...profileForm,
                        location: e.target.value,
                      })
                    }
                  />
                </label>

                <button
                  disabled={saving}
                  className="w-full rounded-xl bg-[#174b35] px-5 py-3 font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Customer Information"}
                </button>
              </form>
            </div>

            <div className="space-y-5">
              <div className="rounded-2xl border border-[#e8ede6] bg-white p-7">
                <h3 className="text-xl font-bold">Account Summary</h3>

                <div className="mt-6 space-y-5">
                  <div>
                    <p className="text-sm text-gray-500">Customer Since</p>
                    <p className="mt-1 font-semibold">
                      {formatDate(customer.createdAt)}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Installation Status
                    </p>
                    <p className="mt-1 font-semibold">
                      {customer.installation?.status || "Not Started"}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">
                      Service Requests
                    </p>
                    <p className="mt-1 font-semibold">
                      {customer.serviceRequests?.length || 0}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm text-gray-500">Payment Balance</p>
                    <p className="mt-1 text-2xl font-bold text-[#174b35]">
                      {formatCurrency(
                        Math.max(
                          0,
                          Number(customer.payment?.totalAmount || 0) -
                            Number(customer.payment?.amountPaid || 0)
                        )
                      )}
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-[#e8ede6] bg-white p-7">
                <h3 className="text-lg font-bold">Customer Source</h3>
                <p className="mt-3 text-sm leading-6 text-gray-500">
                  This customer was registered through{" "}
                  <strong className="capitalize text-[#174b35]">
                    {customer.source || "direct"}
                  </strong>
                  . The original enquiry or lead remains in its respective
                  records for historical tracking.
                </p>
              </div>
            </div>
          </section>
        )}

        {/* Installation */}
        {activeSection === "installation" && (
          <section className="rounded-2xl border border-[#e8ede6] bg-white p-7 sm:p-9">
            <h3 className="text-2xl font-bold">Solar Installation</h3>

            <p className="mt-2 text-sm text-gray-500">
              Manage the customer's solar project and installation progress.
            </p>

            <form onSubmit={saveInstallation} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Installation Status
                  <select
                    className={`${inputClass} mt-2`}
                    value={installationForm.status}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        status: e.target.value,
                      })
                    }
                  >
                    {[
                      "Not Started",
                      "Site Survey",
                      "Quotation Approved",
                      "Installation Scheduled",
                      "Installation In Progress",
                      "Installed",
                      "Net Metering Pending",
                      "Completed",
                    ].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  System Capacity (kW)
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    className={`${inputClass} mt-2`}
                    value={installationForm.systemCapacity}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        systemCapacity: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Solar Panel Brand
                  <input
                    className={`${inputClass} mt-2`}
                    value={installationForm.panelBrand}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        panelBrand: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Inverter Brand
                  <input
                    className={`${inputClass} mt-2`}
                    value={installationForm.inverterBrand}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        inverterBrand: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Installation Date
                  <input
                    type="date"
                    className={`${inputClass} mt-2`}
                    value={installationForm.installationDate}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        installationDate: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Completion Date
                  <input
                    type="date"
                    className={`${inputClass} mt-2`}
                    value={installationForm.completionDate}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        completionDate: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Net Metering Status
                  <select
                    className={`${inputClass} mt-2`}
                    value={installationForm.netMeteringStatus}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        netMeteringStatus: e.target.value,
                      })
                    }
                  >
                    {[
                      "Not Applied",
                      "Applied",
                      "Approved",
                      "Installed",
                    ].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Subsidy Status
                  <select
                    className={`${inputClass} mt-2`}
                    value={installationForm.subsidyStatus}
                    onChange={(e) =>
                      setInstallationForm({
                        ...installationForm,
                        subsidyStatus: e.target.value,
                      })
                    }
                  >
                    {[
                      "Not Applicable",
                      "Not Applied",
                      "Applied",
                      "Approved",
                      "Received",
                    ].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>
              </div>

              <label className="block text-sm font-medium">
                Installation Notes
                <textarea
                  rows="4"
                  className={`${inputClass} mt-2`}
                  value={installationForm.notes}
                  onChange={(e) =>
                    setInstallationForm({
                      ...installationForm,
                      notes: e.target.value,
                    })
                  }
                />
              </label>

              <button
                disabled={saving}
                className="rounded-xl bg-[#174b35] px-7 py-3 font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Installation Details"}
              </button>
            </form>
          </section>
        )}

        {/* Payments */}
        {activeSection === "payment" && (
          <section className="rounded-2xl border border-[#e8ede6] bg-white p-7 sm:p-9">
            <h3 className="text-2xl font-bold">Payment Management</h3>

            <p className="mt-2 text-sm text-gray-500">
              Track the customer's quotation and payment information.
            </p>

            <div className="mt-7 grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl bg-[#edf3ed] p-5">
                <p className="text-sm text-gray-500">Total Amount</p>
                <p className="mt-2 text-2xl font-bold">
                  {formatCurrency(paymentForm.totalAmount)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#e9f5eb] p-5">
                <p className="text-sm text-gray-500">Amount Paid</p>
                <p className="mt-2 text-2xl font-bold text-emerald-700">
                  {formatCurrency(paymentForm.amountPaid)}
                </p>
              </div>

              <div className="rounded-2xl bg-[#fff2df] p-5">
                <p className="text-sm text-gray-500">Remaining Balance</p>
                <p className="mt-2 text-2xl font-bold text-orange-700">
                  {formatCurrency(remainingAmount)}
                </p>
              </div>
            </div>

            <form onSubmit={savePayment} className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <label className="text-sm font-medium">
                  Total Quotation Amount (₹)
                  <input
                    required
                    type="number"
                    min="0"
                    className={`${inputClass} mt-2`}
                    value={paymentForm.totalAmount}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        totalAmount: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Amount Paid (₹)
                  <input
                    required
                    type="number"
                    min="0"
                    className={`${inputClass} mt-2`}
                    value={paymentForm.amountPaid}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        amountPaid: e.target.value,
                      })
                    }
                  />
                </label>

                <label className="text-sm font-medium">
                  Payment Method
                  <select
                    className={`${inputClass} mt-2`}
                    value={paymentForm.paymentMethod}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        paymentMethod: e.target.value,
                      })
                    }
                  >
                    {[
                      "Cash",
                      "UPI",
                      "Bank Transfer",
                      "Loan",
                      "Other",
                    ].map((method) => (
                      <option key={method}>{method}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Payment Status
                  <select
                    className={`${inputClass} mt-2`}
                    value={paymentForm.paymentStatus}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        paymentStatus: e.target.value,
                      })
                    }
                  >
                    {["Pending", "Partially Paid", "Paid"].map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </select>
                </label>

                <label className="text-sm font-medium">
                  Last Payment Date
                  <input
                    type="date"
                    className={`${inputClass} mt-2`}
                    value={paymentForm.lastPaymentDate}
                    onChange={(e) =>
                      setPaymentForm({
                        ...paymentForm,
                        lastPaymentDate: e.target.value,
                      })
                    }
                  />
                </label>
              </div>

              <label className="block text-sm font-medium">
                Payment Notes
                <textarea
                  rows="3"
                  className={`${inputClass} mt-2`}
                  value={paymentForm.notes}
                  onChange={(e) =>
                    setPaymentForm({
                      ...paymentForm,
                      notes: e.target.value,
                    })
                  }
                />
              </label>

              <button
                disabled={saving}
                className="rounded-xl bg-[#174b35] px-7 py-3 font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Payment Details"}
              </button>
            </form>
          </section>
        )}

        {/* Service history */}
        {activeSection === "services" && (
          <section className="space-y-6">
            <div className="rounded-2xl border border-[#e8ede6] bg-white p-7">
              <h3 className="text-xl font-bold">Create Service Request</h3>

              <form
                onSubmit={addServiceRequest}
                className="mt-5 space-y-4"
              >
                <input
                  required
                  placeholder="Service request title"
                  className={inputClass}
                  value={serviceForm.title}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      title: e.target.value,
                    })
                  }
                />

                <textarea
                  rows="3"
                  placeholder="Describe the customer's issue or request..."
                  className={inputClass}
                  value={serviceForm.description}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      description: e.target.value,
                    })
                  }
                />

                <textarea
                  rows="2"
                  placeholder="Internal notes"
                  className={inputClass}
                  value={serviceForm.notes}
                  onChange={(e) =>
                    setServiceForm({
                      ...serviceForm,
                      notes: e.target.value,
                    })
                  }
                />

                <button
                  disabled={saving}
                  className="rounded-xl bg-[#174b35] px-6 py-3 font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
                >
                  {saving ? "Adding..." : "+ Add Service Request"}
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-[#e8ede6] bg-white p-7">
              <h3 className="text-xl font-bold">Service History</h3>

              <div className="mt-6 space-y-4">
                {(customer.serviceRequests || []).map((request) => (
                  <div
                    key={request._id}
                    className="rounded-2xl border border-gray-100 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h4 className="font-bold">{request.title}</h4>

                        <p className="mt-1 text-xs text-gray-400">
                          Requested: {formatDate(request.requestedDate)}
                        </p>
                      </div>

                      <span className="rounded-full bg-[#edf3ed] px-3 py-2 text-xs font-semibold text-[#286344]">
                        {request.status}
                      </span>
                    </div>

                    <p className="mt-4 text-sm text-gray-600">
                      {request.description || "No description provided."}
                    </p>

                    {request.notes && (
                      <p className="mt-2 text-sm text-gray-500">
                        Notes: {request.notes}
                      </p>
                    )}

                    <div className="mt-5 flex flex-wrap items-center gap-3">
                      <select
                        value={
                          editingService?.id === request._id
                            ? editingService.status
                            : request.status
                        }
                        onChange={(e) =>
                          setEditingService({
                            id: request._id,
                            status: e.target.value,
                          })
                        }
                        className="rounded-xl border border-gray-200 px-3 py-2 text-sm"
                      >
                        {[
                          "Open",
                          "In Progress",
                          "Resolved",
                          "Closed",
                        ].map((status) => (
                          <option key={status}>{status}</option>
                        ))}
                      </select>

                      <button
                        disabled={
                          saving ||
                          !editingService ||
                          editingService.id !== request._id ||
                          editingService.status === request.status
                        }
                        onClick={() =>
                          updateService(request._id, {
                            status: editingService.status,
                          })
                        }
                        className="rounded-xl bg-[#174b35] px-4 py-2 text-sm font-semibold text-white disabled:opacity-40"
                      >
                        Update Status
                      </button>
                    </div>

                    {request.resolvedDate && (
                      <p className="mt-3 text-xs text-gray-400">
                        Resolved: {formatDate(request.resolvedDate)}
                      </p>
                    )}
                  </div>
                ))}

                {(!customer.serviceRequests ||
                  customer.serviceRequests.length === 0) && (
                  <p className="rounded-xl bg-gray-50 p-8 text-center text-sm text-gray-500">
                    No service requests have been recorded for this customer.
                  </p>
                )}
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

export default CustomerProfile;