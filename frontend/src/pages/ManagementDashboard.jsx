import { useCallback, useEffect, useState } from "react";
import CustomerProfile from "../components/CustomerProfile";
import AIUsageMonitoring from "../components/AIUsageMonitoring";

const API_URL = "http://localhost:5000/api/customer-management";
const CALL_API_URL = "http://localhost:5000/api/call-activities";

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (value) => {
  if (!value) return "—";
  const date = new Date(value);

  return Number.isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
};

const emptyForm = {
  name: "",
  phone: "",
  email: "",
  propertyType: "",
  monthlyBill: "",
  location: "",
  source: "direct",
};

function ManagementDashboard() {
  const [activeTab, setActiveTab] = useState("overview");

  const [customers, setCustomers] = useState([]);
  const [websiteEnquiries, setWebsiteEnquiries] = useState([]);
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [showAddForm, setShowAddForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [actionId, setActionId] = useState(null);

  const [selectedCustomerId, setSelectedCustomerId] = useState(null);

  const token = localStorage.getItem("srkToken");

  const handleLogout = () => {
    localStorage.removeItem("srkToken");
    localStorage.removeItem("srkUser");
    window.location.href = "/management/login";
  };

  // Fetch management records and call-centre activities.
  const fetchRecords = useCallback(async () => {
    if (!token) {
      setError("Please log in using your Management account.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const responses = await Promise.all([
        fetch(API_URL, { headers }),
        fetch(`${API_URL}?type=website`, { headers }),
        fetch(`${API_URL}?type=leads`, { headers }),
        fetch(CALL_API_URL, { headers }),
      ]);

      const results = await Promise.all(
        responses.map((response) => response.json())
      );

      if (responses.some((response) => !response.ok)) {
        throw new Error(
          results.find((result, index) => !responses[index].ok)?.message ||
            "Unable to load management records."
        );
      }

      setCustomers(results[0].data || []);
      setWebsiteEnquiries(results[1].data || []);
      setLeads(results[2].data || []);
      setActivities(results[3].data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchRecords();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchRecords]);

  // Add an official customer.
  const addCustomer = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      const response = await fetch(`${API_URL}/customers`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...form,
          monthlyBill:
            form.monthlyBill === "" ? null : Number(form.monthlyBill),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to add customer.");
      }

      window.alert("Customer registered successfully!");

      setForm(emptyForm);
      setShowAddForm(false);
      setActiveTab("customers");

      await fetchRecords();
    } catch (err) {
      window.alert(err.message);
    } finally {
      setSaving(false);
    }
  };

  // Register a website enquiry or Excel lead.
  const registerCustomer = async (type, id) => {
    const confirmed = window.confirm(
      "Are you sure you want to register this person as an official SRK Solar customer?"
    );

    if (!confirmed) return;

    try {
      setActionId(id);

      const response = await fetch(`${API_URL}/${type}/${id}/register`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Customer registration failed.");
      }

      window.alert("Successfully registered as an SRK Solar customer!");

      await fetchRecords();
      setActiveTab("customers");
    } catch (err) {
      window.alert(err.message);
    } finally {
      setActionId(null);
    }
  };

  const statusStyles = {
    New: "bg-blue-50 text-blue-700",
    Contacted: "bg-amber-50 text-amber-700",
    Interested: "bg-purple-50 text-purple-700",
    Converted: "bg-emerald-50 text-emerald-700",
    Rejected: "bg-red-50 text-red-700",
    "Not Interested": "bg-red-50 text-red-700",
    "Callback Requested": "bg-orange-50 text-orange-700",
  };

  const currentRecords =
    activeTab === "customers"
      ? customers
      : activeTab === "website"
        ? websiteEnquiries
        : leads;

  // Improved search and status filtering.
  const filteredRecords = currentRecords.filter((record) => {
    const searchValue = search.trim().toLowerCase();
    const normalizedSearchPhone = searchValue.replace(/\D/g, "");

    const name = String(record.name || "").toLowerCase();
    const email = String(record.email || "").toLowerCase();
    const location = String(record.location || "").toLowerCase();
    const phone = String(record.phone || "").toLowerCase();

    const normalizedPhone = phone.replace(/\D/g, "");

    const matchesSearch =
      !searchValue ||
      name.includes(searchValue) ||
      email.includes(searchValue) ||
      location.includes(searchValue) ||
      phone.includes(searchValue) ||
      (normalizedSearchPhone !== "" &&
        normalizedPhone.includes(normalizedSearchPhone));

    const matchesFilter =
      filter === "All" || record.status === filter;

    return matchesSearch && matchesFilter;
  });

  const statistics = [
    {
      label: "Existing Customers",
      value: customers.length,
      symbol: "♙",
      color: "bg-[#e6f0e7]",
    },
    {
      label: "Website Enquiries",
      value: websiteEnquiries.length,
      symbol: "✳",
      color: "bg-[#e8efff]",
    },
    {
      label: "Excel Leads",
      value: leads.length,
      symbol: "▤",
      color: "bg-[#f1eafa]",
    },
    {
      label: "Interested Leads",
      value: leads.filter((lead) => lead.status === "Interested").length,
      symbol: "↗",
      color: "bg-[#e4f3e9]",
    },
  ];

  const tabs = [
    { id: "overview", label: "Overview", icon: "◫" },
    { id: "customers", label: "Existing Customers", icon: "♙" },
    { id: "website", label: "Website Enquiries", icon: "✳" },
    { id: "leads", label: "Excel Leads", icon: "▤" },
    { id: "call-centre", label: "Call Centre Performance", icon: "☎" },
     { id: "ai-monitoring", label: "AI Monitoring", icon: "✧" },

  ];

  const interestedCalls = activities.filter(
    (item) => item.customerResponse === "Interested"
  ).length;

  const notInterestedCalls = activities.filter(
    (item) => item.customerResponse === "Not Interested"
  ).length;

  const callbackCalls = activities.filter(
    (item) => item.customerResponse === "Callback Requested"
  ).length;

  const staffPerformance = Object.values(
    activities.reduce((groups, activity) => {
      const staffName = activity.staffName || "Unknown Staff";

      if (!groups[staffName]) {
        groups[staffName] = {
          name: staffName,
          total: 0,
          interested: 0,
          notInterested: 0,
          callbacks: 0,
        };
      }

      const staff = groups[staffName];
      staff.total += 1;

      if (activity.customerResponse === "Interested") {
        staff.interested += 1;
      }

      if (activity.customerResponse === "Not Interested") {
        staff.notInterested += 1;
      }

      if (activity.customerResponse === "Callback Requested") {
        staff.callbacks += 1;
      }

      return groups;
    }, {})
  ).sort((a, b) => b.total - a.total);

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcomingFollowUps = activities
    .filter((activity) => {
      if (!activity.followUpDate) return false;

      const date = new Date(activity.followUpDate);
      date.setHours(0, 0, 0, 0);

      return date >= today;
    })
    .sort(
      (a, b) =>
        new Date(a.followUpDate) - new Date(b.followUpDate)
    );

  const activityStats = [
    {
      label: "Total Calls",
      value: activities.length,
      color: "bg-[#e8efff]",
      symbol: "☎",
    },
    {
      label: "Interested",
      value: interestedCalls,
      color: "bg-[#e9f5eb]",
      symbol: "↗",
    },
    {
      label: "Not Interested",
      value: notInterestedCalls,
      color: "bg-[#fceaea]",
      symbol: "×",
    },
    {
      label: "Callbacks",
      value: callbackCalls,
      color: "bg-[#fff2df]",
      symbol: "◷",
    },
  ];

  return (
    <div className="min-h-screen bg-[#f5f7f3] text-[#18352b]">
      <div className="flex min-h-screen">

        {/* Sidebar */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#123d2d] px-6 py-8 text-white md:flex">
          <div className="mb-12">
            <div className="text-2xl font-bold tracking-tight">
              SRK<span className="text-[#b9df8a]">.</span>SOLAR
            </div>
            <p className="mt-2 text-xs tracking-[0.25em] text-green-200">
              MANAGEMENT PORTAL
            </p>
          </div>

          <p className="mb-4 text-xs uppercase tracking-widest text-green-300">
            Workspace
          </p>

          <nav className="space-y-2">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setFilter("All");
                }}
                className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeTab === tab.id
                    ? "bg-white/15 text-white"
                    : "text-green-100 hover:bg-white/10"
                }`}
              >
                {tab.icon} &nbsp; {tab.label}
              </button>
            ))}
          </nav>

          <div className="mt-auto">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-semibold">SRK Solar</p>
              <p className="mt-1 text-xs text-green-200">
                Smart Energy. Better Tomorrow.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-xl border border-white/20 px-4 py-3 text-left text-sm font-semibold transition hover:bg-white/10"
            >
              ↪ &nbsp; Log out
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12">
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#789084]">
                SRK SOLAR / MANAGEMENT
              </p>

              <h1 className="mt-2 text-3xl font-bold tracking-tight sm:text-4xl">
                {tabs.find((tab) => tab.id === activeTab)?.label}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Manage your solar business, enquiries and customers.
              </p>
            </div>

            {activeTab !== "ai-monitoring" && (
  <div className="flex flex-wrap gap-3">
    <button
      onClick={fetchRecords}
      disabled={loading}
      className="rounded-xl border border-gray-200 bg-white px-5 py-3 text-sm font-semibold transition hover:bg-gray-50 disabled:opacity-50"
    >
      ↻ Refresh
    </button>

    <button
      onClick={() => setShowAddForm(true)}
      className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#236747]"
    >
      + Add Customer
    </button>
  </div>
)}
          </header>

          {/* Mobile navigation */}
          <div className="mb-7 flex gap-2 overflow-x-auto pb-2 md:hidden">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => {
                  setActiveTab(tab.id);
                  setSearch("");
                  setFilter("All");
                }}
                className={`shrink-0 rounded-xl px-4 py-3 text-sm font-semibold ${
                  activeTab === tab.id
                    ? "bg-[#174b35] text-white"
                    : "bg-white text-gray-600"
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Overview */}
          {activeTab === "overview" && (
            <>
              <section className="mb-9 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <span className={`${item.color} rounded-xl p-3`}>
                        {item.symbol}
                      </span>
                    </div>

                    <h2 className="mt-5 text-3xl font-bold">
                      {item.value.toLocaleString("en-IN")}
                    </h2>
                  </div>
                ))}
              </section>

              <section className="grid gap-5 lg:grid-cols-2">
                {[
                  {
                    title: "Existing Customers",
                    description:
                      "People whose solar installation or business SRK Solar has officially taken up.",
                    count: customers.length,
                    tab: "customers",
                    color: "bg-[#e6f0e7]",
                  },
                  {
                    title: "Website Enquiries",
                    description:
                      "People who have submitted their details to receive a solar quotation.",
                    count: websiteEnquiries.length,
                    tab: "website",
                    color: "bg-[#e8efff]",
                  },
                  {
                    title: "Excel Leads",
                    description:
                      "Prospects imported from electricity-bill lists for Call Centre follow-up.",
                    count: leads.length,
                    tab: "leads",
                    color: "bg-[#f1eafa]",
                  },
                  {
                    title: "Call Centre Activity",
                    description:
                      "Review staff calling performance, prospect responses and follow-ups.",
                    count: activities.length,
                    tab: "call-centre",
                    color: "bg-[#e4f3e9]",
                  },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="rounded-2xl border border-[#e8ede6] bg-white p-7 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <h2 className="text-xl font-bold">{item.title}</h2>
                      <span
                        className={`${item.color} rounded-xl px-4 py-3 text-2xl font-bold`}
                      >
                        {item.count.toLocaleString("en-IN")}
                      </span>
                    </div>

                    <p className="mt-4 text-sm leading-6 text-gray-500">
                      {item.description}
                    </p>

                    <button
                      onClick={() => setActiveTab(item.tab)}
                      className="mt-6 text-sm font-semibold text-[#286344] hover:underline"
                    >
                      View records →
                    </button>
                  </div>
                ))}
              </section>
            </>
          )}

          {/* Call Centre Performance */}
          {activeTab === "call-centre" && (
            <div className="space-y-7">
              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {activityStats.map((item) => (
                  <div
                    key={item.label}
                    className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">{item.label}</p>
                      <span className={`${item.color} rounded-xl p-3`}>
                        {item.symbol}
                      </span>
                    </div>
                    <h2 className="mt-5 text-3xl font-bold">
                      {item.value.toLocaleString("en-IN")}
                    </h2>
                  </div>
                ))}
              </section>

              {/* Staff performance */}
              <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
                <div className="border-b border-gray-100 p-6">
                  <h2 className="text-xl font-bold">Staff Performance</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Calling activity and prospect responses recorded by each staff member.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Staff member</th>
                        <th className="px-6 py-4">Total calls</th>
                        <th className="px-6 py-4">Interested</th>
                        <th className="px-6 py-4">Not interested</th>
                        <th className="px-6 py-4">Callbacks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {staffPerformance.map((staff) => (
                        <tr key={staff.name}>
                          <td className="px-6 py-5 font-semibold">
                            {staff.name}
                          </td>
                          <td className="px-6 py-5">{staff.total}</td>
                          <td className="px-6 py-5 text-emerald-700">
                            {staff.interested}
                          </td>
                          <td className="px-6 py-5 text-red-600">
                            {staff.notInterested}
                          </td>
                          <td className="px-6 py-5 text-orange-600">
                            {staff.callbacks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {staffPerformance.length === 0 && (
                    <p className="p-10 text-center text-sm text-gray-500">
                      No call activity has been recorded yet.
                    </p>
                  )}
                </div>
              </section>

              {/* Upcoming follow-ups */}
              <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
                <div className="border-b border-gray-100 p-6">
                  <h2 className="text-xl font-bold">Upcoming Follow-ups</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    Prospects who need to be contacted again.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[650px] text-left text-sm">
                    <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Prospect</th>
                        <th className="px-6 py-4">Phone</th>
                        <th className="px-6 py-4">Assigned staff</th>
                        <th className="px-6 py-4">Response</th>
                        <th className="px-6 py-4">Follow-up date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {upcomingFollowUps.map((activity) => (
                        <tr key={activity._id}>
                          <td className="px-6 py-5 font-semibold">
                            {activity.lead?.name || "Unknown prospect"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.lead?.phone || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.staffName || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.customerResponse || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {formatDate(activity.followUpDate)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {upcomingFollowUps.length === 0 && (
                    <p className="p-10 text-center text-sm text-gray-500">
                      No upcoming follow-ups.
                    </p>
                  )}
                </div>
              </section>

              {/* Complete call history */}
              <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
                <div className="border-b border-gray-100 p-6">
                  <h2 className="text-xl font-bold">Complete Call History</h2>
                  <p className="mt-1 text-sm text-gray-500">
                    All Call Centre activities across staff members.
                  </p>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full min-w-[950px] text-left text-sm">
                    <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Prospect</th>
                        <th className="px-6 py-4">Phone</th>
                        <th className="px-6 py-4">Staff</th>
                        <th className="px-6 py-4">Call outcome</th>
                        <th className="px-6 py-4">Response</th>
                        <th className="px-6 py-4">Notes</th>
                        <th className="px-6 py-4">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {activities.map((activity) => (
                        <tr key={activity._id}>
                          <td className="px-6 py-5 font-semibold">
                            {activity.lead?.name || "Unknown prospect"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.lead?.phone || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.staffName || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {activity.callOutcome || "—"}
                          </td>
                          <td className="px-6 py-5">
                            <span
                              className={`rounded-full px-3 py-2 text-xs font-semibold ${
                                statusStyles[activity.customerResponse] ||
                                "bg-gray-100 text-gray-700"
                              }`}
                            >
                              {activity.customerResponse || "—"}
                            </span>
                          </td>
                          <td className="max-w-[220px] px-6 py-5 text-gray-600">
                            {activity.notes || "—"}
                          </td>
                          <td className="px-6 py-5">
                            {formatDate(activity.createdAt)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  {activities.length === 0 && (
                    <p className="p-10 text-center text-sm text-gray-500">
                      No call history available.
                    </p>
                  )}
                </div>
              </section>
            </div>
          )}
          {/* AI Monitoring */}
{activeTab === "ai-monitoring" && (
  <AIUsageMonitoring />
)}
          {/* Customers, Website Enquiries and Excel Leads */}
          {["customers", "website", "leads"].includes(activeTab) && (
            <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 p-6">
                <div>
                  <h2 className="text-xl font-bold">
                    {tabs.find((tab) => tab.id === activeTab)?.label}
                  </h2>

                  <p className="mt-1 text-sm text-gray-500">
                    {activeTab === "customers"
                      ? "Official SRK Solar customers from all sources."
                      : activeTab === "website"
                        ? "People who requested a quotation through the website."
                        : "Imported prospects. These are not automatically customers."}
                  </p>
                </div>

                <span className="rounded-full bg-[#e8f2e9] px-4 py-2 text-xs font-semibold text-[#286344]">
                  {filteredRecords.length.toLocaleString("en-IN")} records
                </span>
              </div>

              {/* Search and filters */}
              <div className="flex flex-col gap-3 p-6 sm:flex-row">
                <div className="relative min-w-0 flex-1">
                  <input
                    type="search"
                    placeholder="Search name, phone, email or location..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                  />

                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch("")}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-lg text-gray-400 hover:text-gray-700"
                      aria-label="Clear search"
                    >
                      ×
                    </button>
                  )}
                </div>

                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value)}
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                >
                  {[
                    "All",
                    "New",
                    "Contacted",
                    "Interested",
                    "Converted",
                    "Rejected",
                    "Not Interested",
                    "Callback Requested",
                  ].map((status) => (
                    <option key={status} value={status}>
                      {status === "All" ? "All statuses" : status}
                    </option>
                  ))}
                </select>
              </div>

              {loading && (
                <div className="p-12 text-center text-gray-500">
                  Loading records...
                </div>
              )}

              {!loading && error && (
                <div className="m-6 rounded-xl bg-red-50 p-5 text-sm text-red-700">
                  {error}
                </div>
              )}

              {!loading && !error && (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[1100px] text-left text-sm">
                    <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-500">
                      <tr>
                        <th className="px-6 py-4">Name</th>
                        <th className="px-6 py-4">Phone</th>
                        <th className="px-6 py-4">Property</th>
                        <th className="px-6 py-4">Monthly bill</th>
                        <th className="px-6 py-4">Location</th>

                        {activeTab === "customers" && (
                          <>
                            <th className="px-6 py-4">Source</th>
                            <th className="px-6 py-4">Profile</th>
                          </>
                        )}

                        <th className="px-6 py-4">Status</th>

                        {activeTab !== "customers" && (
                          <th className="px-6 py-4">Action</th>
                        )}
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-gray-100">
                      {filteredRecords.map((record) => {
                        const alreadyConverted =
                          activeTab === "website"
                            ? record.status === "Converted"
                            : Boolean(record.convertedCustomer);

                        return (
                          <tr
                            key={record._id}
                            className="transition hover:bg-[#fafcf9]"
                          >
                            <td className="px-6 py-5">
                              <p className="font-semibold text-gray-800">
                                {record.name || "Name unavailable"}
                              </p>
                              <p className="mt-1 text-xs text-gray-400">
                                {record.email || "No email provided"}
                              </p>
                            </td>

                            <td className="px-6 py-5 text-gray-600">
                              {record.phone || "—"}
                            </td>

                            <td className="px-6 py-5 text-gray-600">
                              {record.propertyType || "—"}
                            </td>

                            <td className="px-6 py-5 font-medium">
                              {formatCurrency(record.monthlyBill)}
                            </td>

                            <td className="px-6 py-5 text-gray-600">
                              {record.location || "—"}
                            </td>

                            {activeTab === "customers" && (
                              <>
                                <td className="px-6 py-5">
                                  <span className="rounded-full bg-[#edf3ed] px-3 py-2 text-xs font-semibold capitalize text-[#286344]">
                                    {record.source || "Other"}
                                  </span>
                                </td>

                                <td className="px-6 py-5">
                                  <button
                                    onClick={() =>
                                      setSelectedCustomerId(record._id)
                                    }
                                    className="whitespace-nowrap rounded-lg border border-[#174b35] px-4 py-2 text-xs font-semibold text-[#174b35] transition hover:bg-[#174b35] hover:text-white"
                                  >
                                    View Profile →
                                  </button>
                                </td>
                              </>
                            )}

                            <td className="px-6 py-5">
                              <span
                                className={`rounded-full px-3 py-2 text-xs font-semibold ${
                                  statusStyles[record.status] ||
                                  "bg-gray-100 text-gray-700"
                                }`}
                              >
                                {record.status || "New"}
                              </span>
                            </td>

                            {activeTab !== "customers" && (
                              <td className="px-6 py-5">
                                {alreadyConverted ? (
                                  <span className="text-xs font-semibold text-emerald-700">
                                    ✓ Registered
                                  </span>
                                ) : (
                                  <button
                                    onClick={() =>
                                      registerCustomer(
                                        activeTab === "website"
                                          ? "website"
                                          : "leads",
                                        record._id
                                      )
                                    }
                                    disabled={actionId === record._id}
                                    className="whitespace-nowrap rounded-lg bg-[#174b35] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#236747] disabled:opacity-50"
                                  >
                                    {actionId === record._id
                                      ? "Registering..."
                                      : "Register as Customer"}
                                  </button>
                                )}
                              </td>
                            )}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>

                  {filteredRecords.length === 0 && (
                    <div className="p-12 text-center">
                      <p className="font-semibold text-gray-600">
                        No records found
                      </p>
                      <p className="mt-2 text-sm text-gray-400">
                        Try changing your search or status filter.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </section>
          )}

          <footer className="mt-8 text-center text-xs text-gray-400">
            SRK Solar Management Portal · Smart Energy. Better Tomorrow.
          </footer>
        </main>
      </div>

      {/* Add Customer Modal */}
      {showAddForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white p-7 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-[#18352b]">
                  Add New Customer
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                  Register an official SRK Solar customer.
                </p>
              </div>

              <button
                onClick={() => setShowAddForm(false)}
                className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={addCustomer} className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  required
                  placeholder="Customer name *"
                  value={form.name}
                  onChange={(e) =>
                    setForm({ ...form, name: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />

                <input
                  required
                  placeholder="Phone number *"
                  value={form.phone}
                  onChange={(e) =>
                    setForm({ ...form, phone: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />

                <input
                  type="email"
                  placeholder="Email address"
                  value={form.email}
                  onChange={(e) =>
                    setForm({ ...form, email: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />

                <select
                  value={form.propertyType}
                  onChange={(e) =>
                    setForm({ ...form, propertyType: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                >
                  <option value="">Select property type</option>
                  <option value="Residential">Residential</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="number"
                  min="0"
                  placeholder="Monthly electricity bill (₹)"
                  value={form.monthlyBill}
                  onChange={(e) =>
                    setForm({ ...form, monthlyBill: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />

                <input
                  placeholder="Location"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                  className="rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-600">
                  How did this customer reach SRK Solar?
                </label>

                <select
                  value={form.source}
                  onChange={(e) =>
                    setForm({ ...form, source: e.target.value })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                >
                  <option value="direct">Direct Visit</option>
                  <option value="website">Website</option>
                  <option value="excel">Excel Lead</option>
                  <option value="referral">Referral</option>
                  <option value="other">Other</option>
                </select>
              </div>

              <div className="flex flex-wrap justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowAddForm(false)}
                  className="rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-xl bg-[#174b35] px-6 py-3 text-sm font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Register Customer"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Customer Profile Modal */}
      {selectedCustomerId && (
        <CustomerProfile
          customerId={selectedCustomerId}
          token={token}
          onClose={() => setSelectedCustomerId(null)}
          onUpdated={fetchRecords}
        />
      )}
    </div>
  );
}

export default ManagementDashboard;