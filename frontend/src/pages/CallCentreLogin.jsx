import { useState } from "react";
import { useNavigate } from "react-router-dom";

function CallCentreLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("http://localhost:5000/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Login failed.");
      }

      if (result.user.role !== "call_center") {
        throw new Error("Access denied. Call Centre account required.");
      }

      localStorage.setItem("srkToken", result.token);
      localStorage.setItem("srkUser", JSON.stringify(result.user));

      navigate("/call-center");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#f4f7f2] px-5 py-10">
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-xl md:grid-cols-2">

        <div className="flex flex-col justify-between bg-[#123d2d] p-10 text-white">
          <div>
            <h1 className="text-3xl font-bold">
              SRK<span className="text-[#b9df8a]">.</span>SOLAR
            </h1>
            <p className="mt-3 text-xs tracking-[0.25em] text-green-200">
              CUSTOMER EXPERIENCE
            </p>
          </div>

          <div className="my-12">
            <p className="text-sm text-green-200">CALL CENTRE PORTAL</p>
            <h2 className="mt-4 text-4xl font-bold leading-tight">
              Every conversation builds a brighter future.
            </h2>
            <p className="mt-5 text-sm leading-7 text-green-100">
              Manage customer enquiries, track conversations and help
              customers move towards smarter solar energy.
            </p>
          </div>

          <p className="text-xs text-green-200">
            Smart Energy. Better Tomorrow.
          </p>
        </div>

        <div className="flex items-center p-8 sm:p-12">
          <form onSubmit={handleLogin} className="w-full">
            <p className="text-sm font-semibold text-[#548065]">
              TEAM ACCESS
            </p>

            <h2 className="mt-3 text-3xl font-bold text-[#18352b]">
              Welcome back
            </h2>

            <p className="mt-3 text-sm text-gray-500">
              Sign in to access your Call Centre workspace.
            </p>

            <div className="mt-8">
              <label className="text-sm font-medium text-gray-700">
                Work email
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your work email"
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#387b54]"
              />
            </div>

            <div className="mt-5">
              <label className="text-sm font-medium text-gray-700">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="mt-2 w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-[#387b54]"
              />
            </div>

            {error && (
              <div className="mt-5 rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-7 w-full rounded-xl bg-[#174b35] px-5 py-4 font-semibold text-white transition hover:bg-[#236747] disabled:opacity-50"
            >
              {loading ? "Signing in..." : "Sign in to Call Centre"}
            </button>

            <p className="mt-8 text-center text-xs text-gray-400">
              Authorized SRK Solar team members only.
            </p>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CallCentreLogin;