import { useEffect, useState } from "react";
import { checkBackendHealth } from "../services/api";

function BackendTest() {
  const [status, setStatus] = useState("Checking connection...");
  const [backendData, setBackendData] = useState(null);

  useEffect(() => {
    async function testConnection() {
      try {
        const data = await checkBackendHealth();
        setBackendData(data);
        setStatus("Connected successfully");
      } catch {
        setStatus("Connection failed");
      }
    }

    testConnection();
  }, []);

  return (
    <div className="min-h-screen bg-[#F7F6F0] flex items-center justify-center p-6">
      <div className="bg-white rounded-2xl shadow-lg p-10 max-w-lg w-full">
        <p className="text-sm uppercase tracking-widest text-[#EBAF45] font-semibold mb-3">
          SRK Solar System Check
        </p>

        <h1 className="text-3xl font-bold text-[#123D32] mb-6">
          Backend Connection
        </h1>

        <div className="flex items-center gap-3 mb-6">
          <span
            className={`h-3 w-3 rounded-full ${
              backendData ? "bg-green-500" : "bg-red-500"
            }`}
          ></span>

          <p className="font-medium text-gray-700">{status}</p>
        </div>

        {backendData && (
          <div className="bg-[#F7F6F0] rounded-xl p-5">
            <p className="text-[#123D32] font-semibold mb-2">
              {backendData.message}
            </p>

            <p className="text-sm text-gray-600">
              Application: {backendData.data.application}
            </p>

            <p className="text-sm text-gray-600">
              Version: {backendData.data.version}
            </p>

            <p className="text-sm text-gray-600">
              Status: {backendData.data.status}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}

export default BackendTest;