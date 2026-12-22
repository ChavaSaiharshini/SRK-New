import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "./pages/Home";
import SolarEstimate from "./pages/SolarEstimate";
import BackendTest from "./pages/BackendTest";
import ManagementDashboard from "./pages/ManagementDashboard";
import ManagementLogin from "./pages/ManagementLogin";
import ProtectedRoute from "./components/ProtectedRoute";
import CallCentreLogin from "./pages/CallCentreLogin";
import CallCentreDashboard from "./pages/CallCentreDashboard";
import ExcelImport from "./pages/ExcelImport";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Pages */}
        <Route path="/" element={<Home />} />
        <Route path="/solar-estimate" element={<SolarEstimate />} />
        <Route path="/backend-test" element={<BackendTest />} />

        {/* Management Login */}
        <Route
          path="/management/login"
          element={<ManagementLogin />}
        />

        {/* Management Dashboard */}
        <Route
          path="/management"
          element={
            <ProtectedRoute allowedRoles={["management"]}>
              <ManagementDashboard />
            </ProtectedRoute>
          }
        />

        {/* Management Excel Import */}
        <Route
          path="/management/import"
          element={
            <ProtectedRoute allowedRoles={["management"]}>
              <ExcelImport />
            </ProtectedRoute>
          }
        />

        {/* Call Centre Login */}
        <Route
          path="/call-center/login"
          element={<CallCentreLogin />}
        />

        {/* Call Centre Dashboard */}
        <Route
          path="/call-center"
          element={
            <ProtectedRoute
              allowedRoles={["call_center"]}
              loginPath="/call-center/login"
            >
              <CallCentreDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;