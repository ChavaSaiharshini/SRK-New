import { useCallback, useEffect, useState } from "react";
import { getAIUsageReport } from "../services/api";

const formatNumber = (value) =>
  Number(value || 0).toLocaleString("en-IN");

const formatDuration = (value) => {
  if (value == null) return "N/A";
  return `${Math.round(value)} ms`;
};
const formatAIError = (message) => {
  if (!message) return "";

  try {
    const parsed =
      typeof message === "string" ? JSON.parse(message) : message;

    const errorMessage =
      parsed?.error?.message ||
      parsed?.message ||
      message;

    if (errorMessage.includes("free tier is not available")) {
      return "Gemini API free tier is unavailable for this project. The fallback solar recommendation was used.";
    }

    return errorMessage;
  } catch {
    if (message.includes("free tier is not available")) {
      return "Gemini API free tier is unavailable for this project. The fallback solar recommendation was used.";
    }

    return message;
  }
};

const formatDate = (value) => {
  if (!value) return "—";

  return new Date(value).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

function MetricCard({ title, value, description }) {
  return (
    <div className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-gray-500">{title}</p>
      <h3 className="mt-3 text-3xl font-bold text-[#174b35]">
        {value}
      </h3>
      <p className="mt-2 text-xs text-gray-400">{description}</p>
    </div>
  );
}

function StatisticsTable({ title, items, labelKey }) {
  return (
    <section className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm">
      <h3 className="mb-5 text-lg font-bold text-[#18352b]">{title}</h3>

      {!items?.length ? (
        <p className="text-sm text-gray-500">No statistics available.</p>
      ) : (
        <div className="space-y-4">
          {items.map((item, index) => (
            <div
              key={`${item[labelKey] || item._id || "item"}-${index}`}
              className="flex items-center justify-between gap-4 border-b border-gray-100 pb-3 last:border-0"
            >
              <span className="text-sm font-medium text-gray-700">
                {item[labelKey] || item._id || "Unknown"}
              </span>

              <div className="text-right">
                <p className="text-sm font-bold text-[#174b35]">
                  {formatNumber(
                    item.requests ?? item.totalRequests ?? item.count
                  )}
                </p>
                <p className="text-xs text-gray-400">
                  {formatNumber(item.totalTokens)} tokens
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}

function AIUsageMonitoring() {
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchReport = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const result = await getAIUsageReport();
      setReport(result.data || result);
    } catch (err) {
      setError(err.message || "Unable to load AI monitoring report.");
    } finally {
      setLoading(false);
    }
  }, []);

    useEffect(() => {
    const timer = window.setTimeout(() => {
      fetchReport();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [fetchReport]);

  if (loading && !report) {
    return (
      <div className="rounded-2xl bg-white p-12 text-center shadow-sm">
        <p className="text-sm text-gray-500">
          Loading AI monitoring data...
        </p>
      </div>
    );
  }

  if (error && !report) {
    return (
      <div className="rounded-2xl border border-red-200 bg-white p-8">
        <h3 className="font-bold text-red-700">
          Unable to load AI monitoring
        </h3>
        <p className="mt-2 text-sm text-gray-600">{error}</p>
        <button
          onClick={fetchReport}
          className="mt-5 rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  const summary = report?.summary || {};
  const providers = report?.providerStats || [];
  const operations = report?.operationStats || [];
  const recentActivity = report?.recentActivity || [];
  const dailyStats = report?.dailyStats || [];

  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-[#18352b]">
            AI Usage Overview
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Monitor AI provider performance, token consumption and failures.
          </p>
        </div>

        <button
          onClick={fetchReport}
          disabled={loading}
          className="rounded-xl bg-[#174b35] px-5 py-3 text-sm font-semibold text-white hover:bg-[#236747] disabled:opacity-50"
        >
          {loading ? "Refreshing..." : "Refresh AI Data"}
        </button>
      </div>

      {error && (
        <p className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          {error}
        </p>
      )}

      {/* Main metrics */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total AI Requests"
          value={formatNumber(summary.totalRequests)}
          description="Total recorded AI operations"
        />

        <MetricCard
          title="Successful Requests"
          value={formatNumber(summary.successfulRequests)}
          description="Successfully completed operations"
        />

        <MetricCard
          title="Failed Requests"
          value={formatNumber(summary.failedRequests)}
          description="Operations requiring attention"
        />

        <MetricCard
          title="Success Rate"
          value={`${Number(summary.successRate || 0).toFixed(1)}%`}
          description="Successful requests / total requests"
        />

        <MetricCard
          title="Total Tokens"
          value={formatNumber(summary.totalTokens)}
          description="Combined prompt and completion tokens"
        />

        <MetricCard
          title="Average Duration"
          value={formatDuration(summary.averageDurationMs)}
          description="Average AI operation time"
        />
      </section>

      {/* Provider and operation statistics */}
      <section className="grid gap-6 lg:grid-cols-2">
        <StatisticsTable
          title="AI Provider Performance"
          items={providers}
          labelKey="provider"
        />

        <StatisticsTable
          title="AI Operation Statistics"
          items={operations}
          labelKey="operation"
        />
      </section>

      {/* Daily usage */}
      <section className="rounded-2xl border border-[#e8ede6] bg-white p-6 shadow-sm">
        <h3 className="mb-5 text-lg font-bold text-[#18352b]">
          Daily AI Usage
        </h3>

        {dailyStats.length === 0 ? (
          <p className="text-sm text-gray-500">
            No daily usage data available.
          </p>
        ) : (
          <div className="space-y-4">
            {dailyStats.map((item, index) => (
              <div
                key={item._id || item.date || index}
                className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3"
              >
                <span className="text-sm text-gray-600">
                  {item._id || item.date || "Unknown date"}
                </span>

                <div className="flex gap-5 text-sm">
                  <span className="font-semibold text-[#174b35]">
                    {formatNumber(item.requests ?? item.totalRequests)} requests
                  </span>
                  <span className="text-gray-500">
                    {formatNumber(item.totalTokens)} tokens
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Recent AI activity */}
      <section className="overflow-hidden rounded-2xl border border-[#e8ede6] bg-white shadow-sm">
        <div className="border-b border-gray-100 p-6">
          <h3 className="text-lg font-bold text-[#18352b]">
            Recent AI Activity
          </h3>
          <p className="mt-1 text-sm text-gray-500">
            Latest recorded AI extraction and recommendation operations.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#f5f7f3] text-xs uppercase text-gray-500">
              <tr>
                <th className="px-5 py-4">Provider</th>
                <th className="px-5 py-4">Operation</th>
                <th className="px-5 py-4">Model</th>
                <th className="px-5 py-4">Tokens</th>
                <th className="px-5 py-4">Duration</th>
                <th className="px-5 py-4">Status</th>
                <th className="px-5 py-4">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {recentActivity.map((item) => (
                <tr key={item._id} className="hover:bg-gray-50">
                  <td className="px-5 py-4 font-semibold">
                    {item.provider}
                  </td>

                  <td className="px-5 py-4">
                    {item.operation}
                  </td>

                  <td className="px-5 py-4 text-gray-500">
                    {item.model}
                  </td>

                  <td className="px-5 py-4">
                    {formatNumber(item.totalTokens)}
                  </td>

                  <td className="px-5 py-4">
                    {formatDuration(item.durationMs)}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        item.status === "Success"
                          ? "bg-green-100 text-green-700"
                          : "bg-red-100 text-red-700"
                      }`}
                    >
                      {item.status}
                    </span>

                    {item.errorMessage && (
  <p
    className="mt-2 max-w-xs text-xs leading-relaxed text-red-600"
    title={item.errorMessage}
  >
    {formatAIError(item.errorMessage)}
  </p>
)}
                  </td>

                  <td className="whitespace-nowrap px-5 py-4 text-gray-500">
                    {formatDate(item.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {recentActivity.length === 0 && (
            <p className="p-10 text-center text-sm text-gray-500">
              No AI activity recorded yet.
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

export default AIUsageMonitoring;