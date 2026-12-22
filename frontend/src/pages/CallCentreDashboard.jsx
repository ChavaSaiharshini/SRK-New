import { useCallback, useEffect, useMemo, useState } from "react";

const API_URL = "http://localhost:5000/api/customer-management";
const CALL_API_URL = "http://localhost:5000/api/call-activities";

const initialCallForm = {
  callOutcome: "Answered",
  customerResponse: "Interested",
  notes: "",
  followUpDate: "",
};

const formatCurrency = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value || 0);

const formatDate = (date) => {
  if (!date) return "Not scheduled";

  return new Date(date).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

function CallCentreDashboard() {
  const [leads, setLeads] = useState([]);
  const [activities, setActivities] = useState([]);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [activeTab, setActiveTab] = useState("overview");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  const [selectedLead, setSelectedLead] = useState(null);
  const [callForm, setCallForm] = useState(initialCallForm);
  const [saving, setSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const token = localStorage.getItem("srkToken");

  const fetchData = useCallback(async () => {
    if (!token) {
      setError("Please log in again.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const headers = {
        Authorization: `Bearer ${token}`,
      };

      const [leadResponse, activityResponse] = await Promise.all([
        fetch(API_URL, { headers }),
        fetch(CALL_API_URL, { headers }),
      ]);

      const leadResult = await leadResponse.json();
      const activityResult = await activityResponse.json();

      if (!leadResponse.ok) {
        throw new Error(leadResult.message || "Unable to load leads.");
      }

      if (!activityResponse.ok) {
        throw new Error(
          activityResult.message || "Unable to load call history."
        );
      }

      setLeads(leadResult.data || []);
      setActivities(activityResult.data || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchData();
    }, 0);

    return () => clearTimeout(timer);
  }, [fetchData]);

  const statistics = useMemo(
    () => ({
      total: leads.length,
      new: leads.filter((lead) => lead.status === "New").length,
      contacted: leads.filter((lead) => lead.status === "Contacted").length,
      interested: leads.filter((lead) => lead.status === "Interested").length,
      callbacks: leads.filter(
        (lead) => lead.status === "Callback Requested"
      ).length,
    }),
    [leads]
  );

  const filteredLeads = useMemo(() => {
    return leads.filter((lead) => {
      const searchText = search.toLowerCase();

      const matchesSearch = [
        lead.name,
        lead.phone,
        lead.email,
        lead.location,
      ]
        .filter(Boolean)
        .some((value) =>
          String(value).toLowerCase().includes(searchText)
        );

      const matchesFilter =
        filter === "All" || lead.status === filter;

      return matchesSearch && matchesFilter;
    });
  }, [leads, search, filter]);

  const openCallForm = (lead) => {
    setSelectedLead(lead);
    setCallForm(initialCallForm);
    setSuccessMessage("");
  };

  const closeCallForm = () => {
    if (saving) return;

    setSelectedLead(null);
    setCallForm(initialCallForm);
  };

  const handleCallSubmit = async (e) => {
    e.preventDefault();

    if (!selectedLead) return;

    try {
      setSaving(true);
      setError("");
      setSuccessMessage("");

      const response = await fetch(CALL_API_URL, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          leadId: selectedLead._id,
          callOutcome: callForm.callOutcome,
          customerResponse: callForm.customerResponse,
          notes: callForm.notes,
          followUpDate: callForm.followUpDate || null,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to save call activity.");
      }

      setSuccessMessage("Call activity recorded successfully!");

      await fetchData();

      setSelectedLead(null);
      setCallForm(initialCallForm);
      setActiveTab("history");
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("srkToken");
    localStorage.removeItem("srkUser");
    window.location.href = "/call-center/login";
  };

  const getStatusStyle = (status) => {
    const styles = {
      New: "bg-blue-50 text-blue-700",
      Contacted: "bg-gray-100 text-gray-700",
      Interested: "bg-green-50 text-green-700",
      "Not Interested": "bg-red-50 text-red-700",
      "Callback Requested": "bg-amber-50 text-amber-700",
      Converted: "bg-purple-50 text-purple-700",
      Rejected: "bg-red-50 text-red-700",
    };

    return styles[status] || "bg-gray-100 text-gray-700";
  };

  return (
    <div className="min-h-screen bg-[#f5f7f3] text-[#18352b]">
      <div className="flex min-h-screen">
        {/* SIDEBAR */}
        <aside className="hidden w-64 shrink-0 flex-col bg-[#123d2d] px-6 py-8 text-white md:flex">
          <div>
            <h1 className="text-2xl font-bold">
              SRK<span className="text-[#b9df8a]">.</span>SOLAR
            </h1>

            <p className="mt-2 text-xs tracking-[0.2em] text-green-200">
              CALL CENTRE PORTAL
            </p>
          </div>

          <div className="mt-12">
            <p className="mb-4 text-xs uppercase tracking-widest text-green-300">
              Workspace
            </p>

            {[
              { id: "overview", label: "Lead Overview", icon: "◫" },
              { id: "leads", label: "Excel Leads", icon: "▤" },
              { id: "history", label: "Call History", icon: "◷" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setActiveTab(item.id);
                  setError("");
                }}
                className={`mb-2 w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
                  activeTab === item.id
                    ? "bg-white/15 text-white"
                    : "text-green-100 hover:bg-white/10"
                }`}
              >
                {item.icon} &nbsp; {item.label}
              </button>
            ))}
          </div>

          <div className="mt-auto">
            <div className="rounded-2xl border border-white/15 bg-white/10 p-4">
              <p className="text-sm font-semibold">SRK Solar Team</p>
              <p className="mt-1 text-xs text-green-200">
                Smart Energy. Better Tomorrow.
              </p>
            </div>

            <button
              onClick={handleLogout}
              className="mt-4 w-full rounded-xl border border-white/20 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/10"
            >
              ↪ &nbsp; Log out
            </button>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="min-w-0 flex-1 px-5 py-7 sm:px-8 lg:px-12">
          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[#789084]">
                SRK SOLAR / CALL CENTRE
              </p>

              <h1 className="mt-2 text-3xl font-bold sm:text-4xl">
                {activeTab === "overview"
                  ? "Lead Overview"
                  : activeTab === "leads"
                    ? "Excel Leads"
                    : "Call History"}
              </h1>

              <p className="mt-2 text-sm text-gray-500">
                Manage prospect conversations and follow-ups.
              </p>
            </div>

            <button
              onClick={fetchData}
              disabled={loading}
              className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#236747] disabled:opacity-50"
            >
              {loading ? "Refreshing..." : "↻ Refresh data"}
            </button>
          </header>

          {/* MOBILE NAVIGATION */}
          <div className="mb-8 flex gap-2 overflow-x-auto md:hidden">
            {[
              { id: "overview", label: "Overview" },
              { id: "leads", label: "Excel Leads" },
              { id: "history", label: "Call History" },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`whitespace-nowrap rounded-xl px-4 py-3 text-sm font-semibold ${
                  activeTab === item.id
                    ? "bg-[#174b35] text-white"
                    : "border border-gray-200 bg-white"
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* ERROR MESSAGE */}
          {error && (
            <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              {error}
              <button
                onClick={() => setError("")}
                className="ml-3 font-bold"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* SUCCESS MESSAGE */}
          {successMessage && (
            <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">
              {successMessage}
            </div>
          )}

          {loading ? (
            <div className="rounded-2xl bg-white p-16 text-center text-gray-500">
              Loading call centre data...
            </div>
          ) : (
            <>
              {/* OVERVIEW */}
              {activeTab === "overview" && (
                <>
                  <section className="mb-8 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                    {[
                      {
                        label: "Total Excel Leads",
                        value: statistics.total,
                        description: "Available prospects",
                      },
                      {
                        label: "New Leads",
                        value: statistics.new,
                        description: "Awaiting first contact",
                      },
                      {
                        label: "Contacted",
                        value: statistics.contacted,
                        description: "Conversation initiated",
                      },
                      {
                        label: "Interested",
                        value: statistics.interested,
                        description: "Potential solar customers",
                      },
                    ].map((item) => (
                      <div
                        key={item.label}
                        className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm"
                      >
                        <p className="text-sm text-gray-500">
                          {item.label}
                        </p>

                        <h2 className="mt-5 text-3xl font-bold">
                          {item.value.toLocaleString("en-IN")}
                        </h2>

                        <p className="mt-2 text-xs text-gray-400">
                          {item.description}
                        </p>
                      </div>
                    ))}
                  </section>

                  <section className="mb-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
                    <div className="rounded-2xl border border-[#e8ede6] bg-white p-6">
                      <p className="text-sm text-gray-500">
                        Callback requests
                      </p>

                      <h2 className="mt-3 text-3xl font-bold">
                        {statistics.callbacks}
                      </h2>

                      <p className="mt-2 text-sm text-gray-400">
                        Prospects waiting for another call.
                      </p>
                    </div>

                    <div className="rounded-2xl border border-[#e8ede6] bg-white p-6">
                      <p className="text-sm text-gray-500">
                        Calls recorded
                      </p>

                      <h2 className="mt-3 text-3xl font-bold">
                        {activities.length}
                      </h2>

                      <p className="mt-2 text-sm text-gray-400">
                        Your recorded call activities.
                      </p>
                    </div>
                  </section>

                  <section className="rounded-2xl border border-[#e8ede6] bg-white p-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h2 className="text-xl font-bold">
                          Start working on leads
                        </h2>

                        <p className="mt-1 text-sm text-gray-500">
                          Contact prospects and record their responses.
                        </p>
                      </div>

                      <button
                        onClick={() => setActiveTab("leads")}
                        className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#236747]"
                      >
                        View Excel Leads →
                      </button>
                    </div>
                  </section>
                </>
              )}

              {/* EXCEL LEADS */}
              {activeTab === "leads" && (
                <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
                  <div className="border-b border-gray-100 p-6">
                    <h2 className="text-xl font-bold">
                      Excel Prospect List
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      These records are prospects, not official SRK Solar customers.
                    </p>
                  </div>

                  <div className="flex flex-col gap-3 p-6 sm:flex-row">
                    <input
                      type="text"
                      placeholder="Search name, phone or location..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      className="min-w-0 flex-1 rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                    />

                    <select
                      value={filter}
                      onChange={(e) => setFilter(e.target.value)}
                      className="rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none"
                    >
                      {[
                        "All",
                        "New",
                        "Contacted",
                        "Interested",
                        "Not Interested",
                        "Callback Requested",
                      ].map((status) => (
                        <option key={status} value={status}>
                          {status === "All" ? "All statuses" : status}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[950px] text-left text-sm">
                      <thead className="bg-[#f8faf7] text-xs uppercase tracking-wider text-gray-500">
                        <tr>
                          <th className="px-6 py-4">Prospect</th>
                          <th className="px-6 py-4">Phone</th>
                          <th className="px-6 py-4">Monthly Bill</th>
                          <th className="px-6 py-4">Location</th>
                          <th className="px-6 py-4">Status</th>
                          <th className="px-6 py-4">Action</th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-gray-100">
                        {filteredLeads.map((lead) => (
                          <tr
                            key={lead._id}
                            className="hover:bg-[#fafcf9]"
                          >
                            <td className="px-6 py-5">
                              <p className="font-semibold text-gray-800">
                                {lead.name || "Name unavailable"}
                              </p>

                              <p className="mt-1 text-xs text-gray-400">
                                {lead.email || "No email"}
                              </p>
                            </td>

                            <td className="px-6 py-5 font-medium text-gray-700">
                              {lead.phone || "Not available"}
                            </td>

                            <td className="px-6 py-5 text-gray-600">
                              {formatCurrency(lead.monthlyBill)}
                            </td>

                            <td className="px-6 py-5 text-gray-600">
                              {lead.location || "Not available"}
                            </td>

                            <td className="px-6 py-5">
                              <span
                                className={`rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(
                                  lead.status
                                )}`}
                              >
                                {lead.status}
                              </span>
                            </td>

                            <td className="px-6 py-5">
                              {lead.convertedCustomer ? (
                                <span className="text-xs font-semibold text-purple-700">
                                  Registered
                                </span>
                              ) : (
                                <button
                                  onClick={() => openCallForm(lead)}
                                  className="rounded-lg bg-[#174b35] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#236747]"
                                >
                                  Record Call
                                </button>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>

                    {filteredLeads.length === 0 && (
                      <div className="p-12 text-center text-gray-500">
                        No leads found.
                      </div>
                    )}
                  </div>

                  <div className="border-t border-gray-100 px-6 py-4 text-xs text-gray-400">
                    Showing {filteredLeads.length.toLocaleString("en-IN")} of{" "}
                    {leads.length.toLocaleString("en-IN")} leads
                  </div>
                </section>
              )}

              {/* CALL HISTORY */}
              {activeTab === "history" && (
                <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
                  <div className="border-b border-gray-100 p-6">
                    <h2 className="text-xl font-bold">
                      Your Call History
                    </h2>

                    <p className="mt-1 text-sm text-gray-500">
                      Review your previous conversations and follow-ups.
                    </p>
                  </div>

                  {activities.length === 0 ? (
                    <div className="p-14 text-center">
                      <p className="text-lg font-semibold text-gray-700">
                        No calls recorded yet
                      </p>

                      <p className="mt-2 text-sm text-gray-400">
                        Your recorded conversations will appear here.
                      </p>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {activities.map((activity) => (
                        <div
                          key={activity._id}
                          className="p-6 transition hover:bg-[#fafcf9]"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-4">
                            <div>
                              <h3 className="font-semibold text-gray-800">
                                {activity.lead?.name || "Lead unavailable"}
                              </h3>

                              <p className="mt-1 text-sm text-gray-500">
                                {activity.lead?.phone || "Phone unavailable"}
                              </p>
                            </div>

                            <p className="text-xs text-gray-400">
                              {formatDate(activity.createdAt)}
                            </p>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-2">
                            <span className="rounded-full bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                              {activity.callOutcome}
                            </span>

                            <span
                              className={`rounded-full px-3 py-2 text-xs font-semibold ${getStatusStyle(
                                activity.customerResponse
                              )}`}
                            >
                              {activity.customerResponse}
                            </span>
                          </div>

                          {activity.notes && (
                            <p className="mt-4 text-sm text-gray-600">
                              <span className="font-semibold">Notes:</span>{" "}
                              {activity.notes}
                            </p>
                          )}

                          {activity.followUpDate && (
                            <p className="mt-3 text-xs font-semibold text-amber-700">
                              Follow-up: {formatDate(activity.followUpDate)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}

          <footer className="mt-8 text-center text-xs text-gray-400">
            SRK Solar Call Centre Portal · Smart Energy. Better Tomorrow.
          </footer>
        </main>
      </div>

      {/* RECORD CALL MODAL */}
      {selectedLead && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">
          <div className="my-auto w-full max-w-xl rounded-2xl bg-white p-6 shadow-2xl sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-widest text-[#789084]">
                  Prospect conversation
                </p>

                <h2 className="mt-2 text-2xl font-bold text-[#18352b]">
                  Record Call
                </h2>

                <p className="mt-2 text-sm text-gray-500">
                  {selectedLead.name} · {selectedLead.phone}
                </p>
              </div>

              <button
                onClick={closeCallForm}
                disabled={saving}
                className="rounded-lg px-3 py-2 text-xl text-gray-400 hover:bg-gray-100"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleCallSubmit} className="mt-7 space-y-5">
              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Call Outcome
                </label>

                <select
                  required
                  value={callForm.callOutcome}
                  onChange={(e) =>
                    setCallForm({
                      ...callForm,
                      callOutcome: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                >
                  <option>Answered</option>
                  <option>Not Answered</option>
                  <option>Busy</option>
                  <option>Switched Off</option>
                  <option>Wrong Number</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Prospect Response
                </label>

                <select
                  required
                  value={callForm.customerResponse}
                  onChange={(e) =>
                    setCallForm({
                      ...callForm,
                      customerResponse: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                >
                  <option>Interested</option>
                  <option>Not Interested</option>
                  <option>Callback Requested</option>
                  <option>No Response</option>
                </select>
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Call Notes
                </label>

                <textarea
                  rows="4"
                  value={callForm.notes}
                  onChange={(e) =>
                    setCallForm({
                      ...callForm,
                      notes: e.target.value,
                    })
                  }
                  placeholder="What did the prospect say? Add important details..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Follow-up Date (if required)
                </label>

                <input
                  type="date"
                  min={new Date().toLocaleDateString("en-CA")}
                  value={callForm.followUpDate}
                  onChange={(e) =>
                    setCallForm({
                      ...callForm,
                      followUpDate: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-[#387b54]"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={closeCallForm}
                  disabled={saving}
                  className="flex-1 rounded-xl border border-gray-200 px-5 py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
                >
                  {saving ? "Saving..." : "Save Call Activity"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default CallCentreDashboard;