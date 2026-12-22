import { useState } from "react";
import { useNavigate } from "react-router-dom";

function ManagementLogin() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleLogin = async (event) => {
    event.preventDefault();

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        "http://localhost:5000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(formData),
        }
      );

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      if (result.user.role !== "management") {
        throw new Error("Management access only.");
      }

      localStorage.setItem("srkToken", result.token);
      localStorage.setItem("srkUser", JSON.stringify(result.user));

      navigate("/management");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f3f6f0] px-5">

      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        <div className="hidden flex-col justify-between bg-[#123d2d] p-12 text-white md:flex">
          <div>
            <h1 className="text-3xl font-bold">
              SRK<span className="text-[#b9df8a]">.</span>SOLAR
            </h1>

            <p className="mt-3 text-sm tracking-[0.25em] text-green-200">
              MANAGEMENT PORTAL
            </p>
          </div>

          <div>
            <h2 className="text-4xl font-semibold leading-tight">
              Powering a brighter, sustainable future.
            </h2>

            <p className="mt-5 text-sm leading-7 text-green-100">
              Manage customer relationships, solar enquiries and business
              operations through one intelligent platform.
            </p>
          </div>

          <p className="text-xs text-green-200">
            SRK Solar · Smart Energy. Better Tomorrow.
          </p>
        </div>

        <div className="flex flex-col justify-center p-8 sm:p-12">
          <p className="text-sm font-semibold tracking-widest text-[#63816e]">
            WELCOME BACK
          </p>

          <h2 className="mt-3 text-3xl font-bold text-[#18352b]">
            Management Login
          </h2>

          <p className="mt-3 text-sm text-gray-500">
            Sign in to access your management workspace.
          </p>

          <form onSubmit={handleLogin} className="mt-9 space-y-5">

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Email address
              </label>

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="management@srksolar.com"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#387b54]"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-gray-700">
                Password
              </label>

              <input
                type="password"
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                required
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#387b54]"
              />
            </div>

            {error && (
              <div className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full rounded-xl bg-[#174b35] py-3.5 font-semibold text-white transition hover:bg-[#236747] disabled:opacity-60"
            >
              {loading ? "Signing in..." : "Sign in to Dashboard →"}
            </button>

          </form>

          <p className="mt-8 text-center text-xs text-gray-400">
            Authorized SRK Solar management personnel only.
          </p>
        </div>

      </div>
    </div>
  );
}

export default ManagementLogin;