import { useCallback, useEffect, useState } from "react";

const API_URL = "http://localhost:5000/api/customer-management";

const installationStatuses = [
  "Not Started",
  "Site Survey",
  "Quotation Approved",
  "Installation Scheduled",
  "Installation In Progress",
  "Installed",
  "Net Metering Pending",
  "Completed",
];

const netMeteringStatuses = [
  "Not Applied",
  "Applied",
  "Approved",
  "Installed",
];

const subsidyStatuses = [
  "Not Applicable",
  "Not Applied",
  "Applied",
  "Approved",
  "Received",
];

const paymentMethods = [
  "Cash",
  "UPI",
  "Bank Transfer",
  "Loan",
  "Other",
];

const paymentStatuses = [
  "Pending",
  "Partially Paid",
  "Paid",
];

const serviceStatuses = [
  "Open",
  "In Progress",
  "Resolved",
  "Closed",
];

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);

const formatDate = (value) => {
  if (!value) return "Not recorded";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not recorded";

  return date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const dateInputValue = (value) => {
  if (!value) return "";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "";

  return date.toISOString().split("T")[0];
};

const initialProfile = {
  name: "",
  phone: "",
  email: "",
  propertyType: "",
  monthlyBill: "",
  location: "",
};

const initialInstallation = {
  status: "Not Started",
  systemCapacity: "",
  panelBrand: "",
  inverterBrand: "",
  installationDate: "",
  completionDate: "",
  netMeteringStatus: "Not Applied",
  subsidyStatus: "Not Applied",
  notes: "",
};

const initialPayment = {
  totalAmount: 0,
  amountPaid: 0,
  paymentMethod: "Other",
  paymentStatus: "Pending",
  lastPaymentDate: "",
  notes: "",
};

const initialService = {
  title: "",
  description: "",
  notes: "",
};

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-gray-600">
        {label}
      </span>
      {children}
    </label>
  );
}

function Input({ className = "", ...props }) {
  return (
    <input
      {...props}
      className={`w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100 ${className}`}
    />
  );
}

function Select({ children, ...props }) {
  return (
    <select
      {...props}
      className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
    >
      {children}
    </select>
  );
}

function Textarea({ ...props }) {
  return (
    <textarea
      {...props}
      rows={3}
      className="w-full resize-y rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition focus:border-green-700 focus:ring-2 focus:ring-green-100"
    />
  );
}

function SectionCard({ title, description, children, action }) {
  return (
    <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
      <div className="mb-6 flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold text-[#18352b]">{title}</h3>
          {description && (
            <p className="mt-1 text-sm text-gray-500">{description}</p>
          )}
        </div>
        {action}
      </div>
      {children}
    </section>
  );
}

function StatusBadge({ status }) {
  const value = status || "Not recorded";

  let style = "bg-gray-100 text-gray-600";

  if (
    ["Completed", "Installed", "Paid", "Resolved", "Approved", "Received"].includes(
      value
    )
  ) {
    style = "bg-green-50 text-green-700";
  } else if (
    ["In Progress", "Partially Paid", "Applied", "Scheduled"].includes(value)
  ) {
    style = "bg-blue-50 text-blue-700";
  } else if (["Rejected", "Closed"].includes(value)) {
    style = "bg-red-50 text-red-700";
  } else if (
    ["Pending", "Open", "Not Started", "Not Applied"].includes(value)
  ) {
    style = "bg-amber-50 text-amber-700";
  }

  return (
    <span
      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${style}`}
    >
      {value}
    </span>
  );
}

function CustomerProfile({
  customerId,
  token,
  onClose,
  onUpdated,
}) {
  const [customer, setCustomer] = useState(null);

  const [profile, setProfile] = useState(initialProfile);
  const [installation, setInstallation] = useState(initialInstallation);
  const [payment, setPayment] = useState(initialPayment);
  const [services, setServices] = useState([]);

  const [activeTab, setActiveTab] = useState("overview");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [showServiceForm, setShowServiceForm] = useState(false);
  const [newService, setNewService] = useState(initialService);

  const [editingServiceId, setEditingServiceId] = useState(null);
  const [serviceUpdate, setServiceUpdate] = useState({
    status: "Open",
    notes: "",
  });

  const authToken = token || localStorage.getItem("srkToken");

  const request = useCallback(
    async (endpoint, options = {}) => {
      const response = await fetch(`${API_URL}${endpoint}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${authToken}`,
          ...options.headers,
        },
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.message || "Something went wrong.");
      }

      return data;
    },
    [authToken]
  );

  const loadCustomer = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await request(`/customers/${customerId}/profile`);

      const record = data.customer || data.data || data;

      setCustomer(record);

      setProfile({
        name: record.name || "",
        phone: record.phone || "",
        email: record.email || "",
        propertyType: record.propertyType || "",
        monthlyBill: record.monthlyBill ?? "",
        location: record.location || "",
      });

      const installationData = record.installation || {};

      setInstallation({
        status: installationData.status || "Not Started",
        systemCapacity: installationData.systemCapacity ?? "",
        panelBrand: installationData.panelBrand || "",
        inverterBrand: installationData.inverterBrand || "",
        installationDate: dateInputValue(
          installationData.installationDate
        ),
        completionDate: dateInputValue(
          installationData.completionDate
        ),
        netMeteringStatus:
          installationData.netMeteringStatus || "Not Applied",
        subsidyStatus:
          installationData.subsidyStatus || "Not Applied",
        notes: installationData.notes || "",
      });

      const paymentData = record.payment || {};

      setPayment({
        totalAmount: paymentData.totalAmount ?? 0,
        amountPaid: paymentData.amountPaid ?? 0,
        paymentMethod: paymentData.paymentMethod || "Other",
        paymentStatus: paymentData.paymentStatus || "Pending",
        lastPaymentDate: dateInputValue(
          paymentData.lastPaymentDate
        ),
        notes: paymentData.notes || "",
      });

      setServices(record.serviceRequests || []);
    } catch (err) {
      setError(err.message || "Unable to load customer profile.");
    } finally {
      setLoading(false);
    }
  }, [customerId, request]);

  // Corrected useEffect to avoid synchronous state updates inside the effect.
  useEffect(() => {
    const timerId = window.setTimeout(() => {
      if (customerId && authToken) {
        loadCustomer();
      } else {
        setLoading(false);
        setError("Customer ID or authentication token is missing.");
      }
    }, 0);

    return () => window.clearTimeout(timerId);
  }, [customerId, authToken, loadCustomer]);

  const showMessage = (message) => {
    setSuccess(message);
    setError("");

    setTimeout(() => {
      setSuccess("");
    }, 3500);
  };

  const saveSection = async (endpoint, payload, message) => {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      await request(endpoint, {
        method: "PATCH",
        body: JSON.stringify(payload),
      });

      await loadCustomer();

      showMessage(message);

      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message || "Unable to save changes.");
    } finally {
      setSaving(false);
    }
  };

  const saveProfile = () => {
    if (!profile.name.trim() || !profile.phone.trim()) {
      setError("Customer name and phone number are required.");
      return;
    }

    saveSection(
      `/customers/${customerId}/profile`,
      {
        ...profile,
        monthlyBill: Number(profile.monthlyBill) || 0,
      },
      "Customer details updated successfully."
    );
  };

  const saveInstallation = () => {
    saveSection(
      `/customers/${customerId}/installation`,
      {
        ...installation,
        systemCapacity:
          installation.systemCapacity === ""
            ? null
            : Number(installation.systemCapacity),
      },
      "Installation details updated successfully."
    );
  };

  const savePayment = () => {
    const total = Number(payment.totalAmount) || 0;
    const paid = Number(payment.amountPaid) || 0;

    if (total < 0 || paid < 0) {
      setError("Payment amounts cannot be negative.");
      return;
    }

    if (paid > total) {
      setError("Amount paid cannot exceed the total amount.");
      return;
    }

    saveSection(
      `/customers/${customerId}/payment`,
      {
        ...payment,
        totalAmount: total,
        amountPaid: paid,
      },
      "Payment details updated successfully."
    );
  };

  const addService = async (event) => {
    event.preventDefault();

    if (!newService.title.trim()) {
      setError("Please enter a service request title.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      await request(`/customers/${customerId}/services`, {
        method: "POST",
        body: JSON.stringify(newService),
      });

      setNewService(initialService);
      setShowServiceForm(false);

      await loadCustomer();

      showMessage("Service request added successfully.");

      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message || "Unable to add service request.");
    } finally {
      setSaving(false);
    }
  };

  const updateService = async (serviceId) => {
    try {
      setSaving(true);
      setError("");

      await request(
        `/customers/${customerId}/services/${serviceId}`,
        {
          method: "PATCH",
          body: JSON.stringify(serviceUpdate),
        }
      );

      setEditingServiceId(null);

      await loadCustomer();

      showMessage("Service request updated successfully.");

      if (onUpdated) onUpdated();
    } catch (err) {
      setError(err.message || "Unable to update service request.");
    } finally {
      setSaving(false);
    }
  };

  const outstanding =
    (Number(payment.totalAmount) || 0) -
    (Number(payment.amountPaid) || 0);

  const tabs = [
    { id: "overview", label: "Overview" },
    { id: "installation", label: "Installation" },
    { id: "payment", label: "Payments" },
    { id: "services", label: "Service Requests" },
  ];

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="rounded-2xl bg-white px-10 py-12 text-center shadow-xl">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-green-100 border-t-green-800" />
          <p className="font-semibold text-[#18352b]">
            Loading customer profile...
          </p>
        </div>
      </div>
    );
  }

  if (error && !customer) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
          <h2 className="text-xl font-bold text-red-700">
            Unable to load profile
          </h2>

          <p className="mt-3 text-sm text-gray-600">{error}</p>

          <div className="mt-6 flex gap-3">
            <button
              onClick={loadCustomer}
              className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white"
            >
              Retry
            </button>

            <button
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!customer) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-black/50 p-2 backdrop-blur-sm sm:p-5">
      <div className="mx-auto my-2 min-h-[90vh] w-full max-w-6xl overflow-hidden rounded-3xl bg-[#f5f7f3] shadow-2xl sm:my-5">
        {/* Header */}
        <div className="bg-[#123d2d] px-5 py-6 text-white sm:px-8">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-green-200">
                SRK Solar · Management
              </p>

              <h2 className="mt-2 text-2xl font-bold sm:text-3xl">
                Customer Profile
              </h2>

              <p className="mt-2 text-sm text-green-100">
                Manage customer information, installation, payments and
                after-sales service.
              </p>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl border border-white/20 px-4 py-2 text-sm font-semibold text-white transition hover:bg-white/10"
            >
              ✕ Close
            </button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-2xl font-bold">
              {customer.name?.charAt(0)?.toUpperCase() || "C"}
            </div>

            <div>
              <h3 className="text-xl font-bold">{customer.name}</h3>
              <p className="mt-1 text-sm text-green-100">
                {customer.phone}
                {customer.email ? ` · ${customer.email}` : ""}
              </p>
            </div>

            <div className="sm:ml-auto">
              <span className="rounded-full bg-green-100 px-4 py-2 text-xs font-bold text-green-900">
                Official Customer
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-7">
          {/* Messages */}
          {error && (
            <div className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              <span>{error}</span>
              <button onClick={() => setError("")}>✕</button>
            </div>
          )}

          {success && (
            <div className="mb-5 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-800">
              ✓ {success}
            </div>
          )}

          {/* Summary cards */}
          <div className="mb-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-gray-100 bg-white p-4">
              <p className="text-xs font-medium text-gray-500">
                Monthly Electricity Bill
              </p>
              <p className="mt-2 text-xl font-bold text-[#18352b]">
                {formatCurrency(customer.monthlyBill)}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4">
              <p className="text-xs font-medium text-gray-500">
                Solar System Capacity
              </p>
              <p className="mt-2 text-xl font-bold text-[#18352b]">
                {installation.systemCapacity
                  ? `${installation.systemCapacity} kW`
                  : "Not recorded"}
              </p>
            </div>

            <div className="rounded-2xl border border-gray-100 bg-white p-4">
              <p className="text-xs font-medium text-gray-500">
                Outstanding Payment
              </p>
              <p className="mt-2 text-xl font-bold text-[#18352b]">
                {formatCurrency(outstanding)}
              </p>
            </div>
          </div>

          {/* Navigation */}
          <div className="mb-6 flex gap-2 overflow-x-auto border-b border-gray-200 pb-3">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                  activeTab === tab.id
                    ? "bg-[#174b35] text-white shadow-sm"
                    : "bg-white text-gray-600 hover:bg-green-50"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* OVERVIEW */}
          {activeTab === "overview" && (
            <SectionCard
              title="Customer Information"
              description="Update the customer's contact and property information."
              action={
                <button
                  onClick={saveProfile}
                  disabled={saving}
                  className="rounded-xl bg-[#174b35] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#123d2d] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              }
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Customer Name">
                  <Input
                    value={profile.name}
                    onChange={(e) =>
                      setProfile({ ...profile, name: e.target.value })
                    }
                  />
                </Field>

                <Field label="Phone Number">
                  <Input
                    value={profile.phone}
                    onChange={(e) =>
                      setProfile({ ...profile, phone: e.target.value })
                    }
                  />
                </Field>

                <Field label="Email Address">
                  <Input
                    type="email"
                    value={profile.email}
                    onChange={(e) =>
                      setProfile({ ...profile, email: e.target.value })
                    }
                  />
                </Field>

                <Field label="Property Type">
                  <Select
                    value={profile.propertyType}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        propertyType: e.target.value,
                      })
                    }
                  >
                    <option value="">Select property type</option>
                    <option value="House">House</option>
                    <option value="Residential">Residential</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Other">Other</option>
                  </Select>
                </Field>

                <Field label="Monthly Electricity Bill (₹)">
                  <Input
                    type="number"
                    min="0"
                    value={profile.monthlyBill}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        monthlyBill: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Location / Address">
                  <Input
                    value={profile.location}
                    onChange={(e) =>
                      setProfile({
                        ...profile,
                        location: e.target.value,
                      })
                    }
                  />
                </Field>
              </div>

              <div className="mt-7 grid grid-cols-1 gap-4 border-t border-gray-100 pt-6 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Customer Source
                  </p>
                  <p className="mt-2 font-semibold capitalize text-[#18352b]">
                    {customer.source || "Direct"}
                  </p>
                </div>

                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                    Customer Since
                  </p>
                  <p className="mt-2 font-semibold text-[#18352b]">
                    {formatDate(customer.createdAt)}
                  </p>
                </div>
              </div>
            </SectionCard>
          )}

          {/* INSTALLATION */}
          {activeTab === "installation" && (
            <SectionCard
              title="Solar Installation"
              description="Track the customer's solar installation and government approvals."
              action={
                <button
                  onClick={saveInstallation}
                  disabled={saving}
                  className="rounded-xl bg-[#174b35] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Installation"}
                </button>
              }
            >
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Installation Status">
                  <Select
                    value={installation.status}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        status: e.target.value,
                      })
                    }
                  >
                    {installationStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </Select>
                </Field>

                <Field label="System Capacity (kW)">
                  <Input
                    type="number"
                    min="0"
                    step="0.1"
                    value={installation.systemCapacity}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        systemCapacity: e.target.value,
                      })
                    }
                    placeholder="Example: 3"
                  />
                </Field>

                <Field label="Solar Panel Brand">
                  <Input
                    value={installation.panelBrand}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        panelBrand: e.target.value,
                      })
                    }
                    placeholder="Enter panel brand"
                  />
                </Field>

                <Field label="Inverter Brand">
                  <Input
                    value={installation.inverterBrand}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        inverterBrand: e.target.value,
                      })
                    }
                    placeholder="Enter inverter brand"
                  />
                </Field>

                <Field label="Installation Date">
                  <Input
                    type="date"
                    value={installation.installationDate}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        installationDate: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Completion Date">
                  <Input
                    type="date"
                    value={installation.completionDate}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        completionDate: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Net Metering Status">
                  <Select
                    value={installation.netMeteringStatus}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        netMeteringStatus: e.target.value,
                      })
                    }
                  >
                    {netMeteringStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </Select>
                </Field>

                <Field label="Solar Subsidy Status">
                  <Select
                    value={installation.subsidyStatus}
                    onChange={(e) =>
                      setInstallation({
                        ...installation,
                        subsidyStatus: e.target.value,
                      })
                    }
                  >
                    {subsidyStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </Select>
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Installation Notes">
                    <Textarea
                      value={installation.notes}
                      onChange={(e) =>
                        setInstallation({
                          ...installation,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Add installation updates, observations or remarks..."
                    />
                  </Field>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 rounded-xl bg-[#f5f7f3] p-4">
                <div>
                  <p className="text-xs text-gray-500">
                    Current Installation
                  </p>
                  <div className="mt-2">
                    <StatusBadge status={installation.status} />
                  </div>
                </div>

                <div className="ml-4">
                  <p className="text-xs text-gray-500">Net Metering</p>
                  <div className="mt-2">
                    <StatusBadge
                      status={installation.netMeteringStatus}
                    />
                  </div>
                </div>

                <div className="ml-4">
                  <p className="text-xs text-gray-500">Subsidy</p>
                  <div className="mt-2">
                    <StatusBadge status={installation.subsidyStatus} />
                  </div>
                </div>
              </div>
            </SectionCard>
          )}
                    {/* PAYMENTS */}
          {activeTab === "payment" && (
            <SectionCard
              title="Payment Management"
              description="Record payments and track the remaining customer balance."
              action={
                <button
                  onClick={savePayment}
                  disabled={saving}
                  className="rounded-xl bg-[#174b35] px-5 py-2.5 text-sm font-semibold text-white disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Payment"}
                </button>
              }
            >
              <div className="mb-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="rounded-xl bg-[#f5f7f3] p-4">
                  <p className="text-xs text-gray-500">Total Amount</p>
                  <p className="mt-2 text-xl font-bold text-[#18352b]">
                    {formatCurrency(payment.totalAmount)}
                  </p>
                </div>

                <div className="rounded-xl bg-green-50 p-4">
                  <p className="text-xs text-green-700">Amount Paid</p>
                  <p className="mt-2 text-xl font-bold text-green-800">
                    {formatCurrency(payment.amountPaid)}
                  </p>
                </div>

                <div className="rounded-xl bg-amber-50 p-4">
                  <p className="text-xs text-amber-700">
                    Outstanding Balance
                  </p>
                  <p className="mt-2 text-xl font-bold text-amber-800">
                    {formatCurrency(outstanding)}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <Field label="Total Project Amount (₹)">
                  <Input
                    type="number"
                    min="0"
                    value={payment.totalAmount}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        totalAmount: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Amount Received (₹)">
                  <Input
                    type="number"
                    min="0"
                    value={payment.amountPaid}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        amountPaid: e.target.value,
                      })
                    }
                  />
                </Field>

                <Field label="Payment Method">
                  <Select
                    value={payment.paymentMethod}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        paymentMethod: e.target.value,
                      })
                    }
                  >
                    {paymentMethods.map((method) => (
                      <option key={method}>{method}</option>
                    ))}
                  </Select>
                </Field>

                <Field label="Payment Status">
                  <Select
                    value={payment.paymentStatus}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        paymentStatus: e.target.value,
                      })
                    }
                  >
                    {paymentStatuses.map((status) => (
                      <option key={status}>{status}</option>
                    ))}
                  </Select>
                </Field>

                <Field label="Last Payment Date">
                  <Input
                    type="date"
                    value={payment.lastPaymentDate}
                    onChange={(e) =>
                      setPayment({
                        ...payment,
                        lastPaymentDate: e.target.value,
                      })
                    }
                  />
                </Field>

                <div className="sm:col-span-2">
                  <Field label="Payment Notes">
                    <Textarea
                      value={payment.notes}
                      onChange={(e) =>
                        setPayment({
                          ...payment,
                          notes: e.target.value,
                        })
                      }
                      placeholder="Add payment remarks..."
                    />
                  </Field>
                </div>
              </div>
            </SectionCard>
          )}

          {/* SERVICE REQUESTS */}
          {activeTab === "services" && (
            <div className="space-y-5">
              <SectionCard
                title="Service Requests"
                description="Manage maintenance requests, complaints and after-sales support."
                action={
                  <button
                    onClick={() => setShowServiceForm(!showServiceForm)}
                    className="rounded-xl bg-[#174b35] px-4 py-2.5 text-sm font-semibold text-white"
                  >
                    {showServiceForm ? "Cancel" : "+ Add Request"}
                  </button>
                }
              >
                {showServiceForm && (
                  <form
                    onSubmit={addService}
                    className="mb-7 rounded-2xl border border-green-100 bg-green-50/50 p-4 sm:p-5"
                  >
                    <h4 className="mb-4 font-bold text-[#18352b]">
                      New Service Request
                    </h4>

                    <div className="space-y-4">
                      <Field label="Request Title">
                        <Input
                          value={newService.title}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              title: e.target.value,
                            })
                          }
                          placeholder="Example: Solar panel maintenance"
                        />
                      </Field>

                      <Field label="Description">
                        <Textarea
                          value={newService.description}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              description: e.target.value,
                            })
                          }
                          placeholder="Describe the customer's issue..."
                        />
                      </Field>

                      <Field label="Notes">
                        <Textarea
                          value={newService.notes}
                          onChange={(e) =>
                            setNewService({
                              ...newService,
                              notes: e.target.value,
                            })
                          }
                          placeholder="Additional notes..."
                        />
                      </Field>

                      <button
                        type="submit"
                        disabled={saving}
                        className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
                      >
                        {saving ? "Adding..." : "Create Service Request"}
                      </button>
                    </div>
                  </form>
                )}

                {services.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-gray-200 py-12 text-center">
                    <div className="text-3xl">🛠️</div>
                    <h4 className="mt-3 font-bold text-[#18352b]">
                      No Service Requests
                    </h4>
                    <p className="mt-1 text-sm text-gray-500">
                      Service requests created for this customer will appear
                      here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {services.map((service) => {
                      const serviceId = service._id;

                      return (
                        <div
                          key={serviceId}
                          className="rounded-2xl border border-gray-100 p-4 sm:p-5"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-3">
                            <div>
                              <h4 className="font-bold text-[#18352b]">
                                {service.title}
                              </h4>

                              <p className="mt-1 text-xs text-gray-400">
                                Requested:{" "}
                                {formatDate(service.requestedDate)}
                              </p>
                            </div>

                            <StatusBadge status={service.status} />
                          </div>

                          {service.description && (
                            <p className="mt-4 text-sm leading-6 text-gray-600">
                              {service.description}
                            </p>
                          )}

                          {service.notes && (
                            <p className="mt-3 rounded-xl bg-gray-50 p-3 text-sm text-gray-600">
                              <strong>Notes:</strong> {service.notes}
                            </p>
                          )}

                          {service.resolvedDate && (
                            <p className="mt-3 text-xs text-green-700">
                              Resolved: {formatDate(service.resolvedDate)}
                            </p>
                          )}

                          <div className="mt-4 border-t border-gray-100 pt-4">
                            {editingServiceId === serviceId ? (
                              <div className="space-y-3">
                                <Field label="Update Status">
                                  <Select
                                    value={serviceUpdate.status}
                                    onChange={(e) =>
                                      setServiceUpdate({
                                        ...serviceUpdate,
                                        status: e.target.value,
                                      })
                                    }
                                  >
                                    {serviceStatuses.map((status) => (
                                      <option key={status}>{status}</option>
                                    ))}
                                  </Select>
                                </Field>

                                <Field label="Update Notes">
                                  <Textarea
                                    value={serviceUpdate.notes}
                                    onChange={(e) =>
                                      setServiceUpdate({
                                        ...serviceUpdate,
                                        notes: e.target.value,
                                      })
                                    }
                                  />
                                </Field>

                                <div className="flex gap-2">
                                  <button
                                    onClick={() =>
                                      updateService(serviceId)
                                    }
                                    disabled={saving}
                                    className="rounded-lg bg-[#174b35] px-4 py-2 text-sm font-semibold text-white"
                                  >
                                    {saving ? "Saving..." : "Save"}
                                  </button>

                                  <button
                                    onClick={() =>
                                      setEditingServiceId(null)
                                    }
                                    className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-600"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              </div>
                            ) : (
                              <button
                                onClick={() => {
                                  setEditingServiceId(serviceId);
                                  setServiceUpdate({
                                    status: service.status || "Open",
                                    notes: service.notes || "",
                                  });
                                }}
                                className="text-sm font-semibold text-[#174b35] hover:underline"
                              >
                                Update Request →
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </SectionCard>
            </div>
          )}

          <div className="mt-7 flex justify-end">
            <button
              onClick={onClose}
              className="rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
            >
              Close Customer Profile
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default CustomerProfile;