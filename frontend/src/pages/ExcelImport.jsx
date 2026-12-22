import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ExcelImport() {
  const navigate = useNavigate();

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState(null);

  const handleFileChange = (event) => {
    const selectedFile = event.target.files[0];

    setError("");
    setResult(null);

    if (!selectedFile) return;

    const extension = selectedFile.name.split(".").pop().toLowerCase();

    if (!["xlsx", "xls"].includes(extension)) {
      setError("Please select an Excel file (.xlsx or .xls).");
      setFile(null);
      return;
    }

    if (selectedFile.size > 5 * 1024 * 1024) {
      setError("File size must be less than 5 MB.");
      setFile(null);
      return;
    }

    setFile(selectedFile);
  };

  const downloadTemplate = () => {
    const csvContent =
      "name,phone,email,propertyType,monthlyBill,location\n" +
      "Rahul Kumar,9876543210,rahul@example.com,Residential,3500,Anantapur\n" +
      "Priya Sharma,9876543211,priya@example.com,Commercial,5000,Bengaluru";

    const blob = new Blob([csvContent], {
      type: "text/csv;charset=utf-8;",
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = "SRK_Solar_Customer_Template.csv";
    link.click();

    URL.revokeObjectURL(url);
  };

  const handleUpload = async (event) => {
    event.preventDefault();

    if (!file) {
      setError("Please select an Excel file first.");
      return;
    }

    const token = localStorage.getItem("srkToken");

    if (!token) {
      setError("Your session has expired. Please log in again.");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setError("");
      setResult(null);

      const response = await fetch(
        "http://localhost:5000/api/customer-imports",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Excel import failed.");
      }

      setResult(data);
      setFile(null);

      event.target.reset();
    } catch (err) {
      setError(err.message || "Unable to upload Excel file.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f4f7f4] px-6 py-10 text-[#173b2b]">
      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate("/management")}
          className="mb-8 text-sm font-semibold text-[#47765b] hover:text-[#173b2b]"
        >
          ← Back to Management Dashboard
        </button>

        <div className="mb-10">
          <p className="mb-3 text-xs font-bold uppercase tracking-[0.25em] text-[#8a9d8d]">
            SRK Solar · Management
          </p>

          <h1 className="text-4xl font-semibold tracking-tight">
            Import Customer Leads
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-[#718276]">
            Upload your customer database to add new leads to the SRK Solar
            management system. Imported leads will also become available to
            the Call Centre team.
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">

          <div className="rounded-2xl border border-[#e1e9e2] bg-white p-7 shadow-sm">
            <h2 className="text-lg font-semibold">
              01. Prepare your file
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#718276]">
              Use the SRK Solar template to prepare your customer records.
              Keep the column names unchanged.
            </p>

            <button
              onClick={downloadTemplate}
              className="mt-6 rounded-xl border border-[#cbd9ce] px-5 py-3 text-sm font-semibold text-[#28563b] transition hover:bg-[#edf4ee]"
            >
              ↓ Download CSV Template
            </button>

            <div className="mt-7 rounded-xl bg-[#f4f8f4] p-4">
              <p className="mb-3 text-xs font-bold uppercase tracking-wider text-[#66806c]">
                Required columns
              </p>

              <div className="flex flex-wrap gap-2">
                {[
                  "name",
                  "phone",
                  "propertyType",
                  "monthlyBill",
                  "location",
                ].map((column) => (
                  <span
                    key={column}
                    className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-[#365a41]"
                  >
                    {column}
                  </span>
                ))}
                <span className="rounded-lg bg-white px-3 py-2 text-xs text-[#829087]">
                  email (optional)
                </span>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-[#e1e9e2] bg-white p-7 shadow-sm">
            <h2 className="text-lg font-semibold">
              02. Upload customer data
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#718276]">
              Select your completed Excel workbook to import customer leads.
            </p>

            <form onSubmit={handleUpload}>
              <label className="mt-6 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-[#cbd9ce] bg-[#f8faf8] px-5 text-center transition hover:border-[#548064]">
                <span className="text-3xl">↑</span>

                <span className="mt-3 text-sm font-semibold">
                  {file ? file.name : "Choose an Excel file"}
                </span>

                <span className="mt-2 text-xs text-[#829087]">
                  .xlsx or .xls · Maximum 5 MB
                </span>

                <input
                  type="file"
                  accept=".xlsx,.xls"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>

              {error && (
                <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={!file || loading}
                className="mt-6 w-full rounded-xl bg-[#24583a] px-5 py-4 text-sm font-semibold text-white transition hover:bg-[#19452d] disabled:cursor-not-allowed disabled:opacity-50"
              >
                {loading ? "Importing customers..." : "Import Customer Leads →"}
              </button>
            </form>
          </div>
        </div>

        {result && (
          <div className="mt-8 rounded-2xl border border-[#cfe3d2] bg-white p-7 shadow-sm">
            <h2 className="text-lg font-semibold text-[#24583a]">
              Import completed
            </h2>

            <p className="mt-2 text-sm text-[#718276]">
              {result.message}
            </p>

            <div className="mt-6 grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-[#eff7ef] p-5">
                <p className="text-sm text-[#718276]">Imported records</p>
                <p className="mt-2 text-3xl font-semibold text-[#24583a]">
                  {result.importedCount}
                </p>
              </div>

              <div className="rounded-xl bg-[#fff7ed] p-5">
                <p className="text-sm text-[#718276]">Skipped records</p>
                <p className="mt-2 text-3xl font-semibold text-[#b66b24]">
                  {result.skippedCount}
                </p>
              </div>
            </div>

            {result.skippedRows?.length > 0 && (
              <div className="mt-6">
                <h3 className="mb-3 font-semibold">Skipped rows</h3>

                {result.skippedRows.map((row, index) => (
                  <p key={index} className="mb-2 text-sm text-[#8b5b35]">
                    Row {row.row}: {row.reason}
                  </p>
                ))}
              </div>
            )}

            <button
              onClick={() => navigate("/management")}
              className="mt-6 rounded-xl bg-[#24583a] px-5 py-3 text-sm font-semibold text-white"
            >
              View Management Dashboard →
            </button>
          </div>
        )}

        <p className="mt-10 text-center text-xs text-[#91a096]">
          SRK Solar · Customer Data Management
        </p>
      </div>
    </div>
  );
}

export default ExcelImport;