import Navbar from "../components/Navbar";
import BillUpload from "../components/BillUpload";
import { useState } from "react";
import { createCustomer } from "../services/api";

function SolarEstimate() {
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    property: "Residential",
    monthlyBill: "",
    location: "",
  });

  const [estimate, setEstimate] = useState(null);
  const [customerId, setCustomerId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submissionStatus, setSubmissionStatus] = useState("");

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });

    setSubmissionStatus("");
  };

  const calculateEstimate = async (event) => {
    event.preventDefault();

    const bill = Number(formData.monthlyBill);

    if (bill <= 0 || !Number.isFinite(bill)) {
      setSubmissionStatus(
        "Please enter a valid monthly electricity bill."
      );
      return;
    }

    const monthlyUnits = bill / 8;
    const systemSize = monthlyUnits / 120;
    const estimatedSavings = bill * 0.75;

    setEstimate({
      capacity: Math.max(1, systemSize).toFixed(1),
      savings: Math.round(estimatedSavings),
    });

    setLoading(true);
    setSubmissionStatus("");
    setCustomerId(null);

    try {
      const customerData = {
        name: formData.name,
        phone: formData.phone,
        propertyType: formData.property,
        monthlyBill: bill,
        location: formData.location,
      };

      const response = await createCustomer(customerData);

      if (response.success && response.data?.id) {
        setCustomerId(response.data.id);

        setSubmissionStatus(
          "Your enquiry has been submitted successfully! Our team will contact you soon."
        );
      } else {
        setSubmissionStatus(
          response.message ||
            "Enquiry submitted, but the enquiry ID could not be retrieved."
        );
      }
    } catch (error) {
      setSubmissionStatus(
        error.message ||
          "Unable to submit your enquiry. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#F7F6F0]">
      <Navbar />

      {/* Hero Section */}
      <section className="bg-[#123D32] text-white px-6 py-20">
        <div className="max-w-6xl mx-auto">
          <p className="text-[#EBAF45] uppercase tracking-[0.2em] text-sm mb-5">
            Your Solar Journey Starts Here
          </p>

          <h1 className="text-4xl md:text-6xl font-semibold max-w-3xl">
            Discover your home's solar potential.
          </h1>

          <p className="text-white/70 mt-6 max-w-xl leading-8">
            Share a few details about your electricity usage.
            We'll provide a preliminary estimate to help you
            understand your solar possibilities.
          </p>
        </div>
      </section>

      {/* Enquiry and Estimate Section */}
      <section className="px-6 py-16">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-12">

          {/* Enquiry Form */}
          <form
            onSubmit={calculateEstimate}
            className="bg-white rounded-2xl p-8 shadow-sm"
          >
            <h2 className="text-2xl font-semibold text-[#123D32] mb-8">
              Tell us about your property
            </h2>

            <div className="space-y-6">

              {/* Name */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Full Name
                </label>

                <input
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your name"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#123D32]"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Phone Number
                </label>

                <input
                  required
                  type="tel"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                  pattern="[0-9]{10}"
                  placeholder="10-digit mobile number"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#123D32]"
                />
              </div>

              {/* Property Type */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Property Type
                </label>

                <select
                  name="property"
                  value={formData.property}
                  onChange={handleChange}
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none"
                >
                  <option>Residential</option>
                  <option>Commercial</option>
                  <option>Industrial</option>
                </select>
              </div>

              {/* Monthly Bill */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Monthly Electricity Bill (₹)
                </label>

                <input
                  required
                  type="number"
                  min="1"
                  name="monthlyBill"
                  value={formData.monthlyBill}
                  onChange={handleChange}
                  placeholder="Example: 3000"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#123D32]"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Property Location
                </label>

                <input
                  required
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  placeholder="City / Area"
                  className="w-full border border-gray-200 rounded-lg px-4 py-3 outline-none focus:border-[#123D32]"
                />
              </div>

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-[#123D32] text-white py-4 rounded-full font-semibold hover:bg-[#092B24] transition disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {loading
                  ? "Submitting Enquiry..."
                  : "Calculate My Solar Estimate →"}
              </button>

              {/* Submission Status */}
              {submissionStatus && (
                <p
                  role="status"
                  className={`text-sm leading-6 ${
                    submissionStatus.includes("successfully")
                      ? "text-green-700"
                      : "text-red-600"
                  }`}
                >
                  {submissionStatus}
                </p>
              )}
            </div>
          </form>

          {/* Estimate Display */}
          <div className="flex flex-col justify-center">
            {estimate ? (
              <div className="bg-[#123D32] text-white rounded-2xl p-10">
                <p className="text-[#EBAF45] uppercase tracking-widest text-sm">
                  Preliminary Estimate
                </p>

                <h2 className="text-3xl font-semibold mt-5">
                  Your solar possibilities
                </h2>

                <div className="mt-10">
                  <p className="text-white/60 text-sm">
                    Indicative system capacity
                  </p>

                  <p className="text-5xl font-semibold mt-2">
                    {estimate.capacity} kW
                  </p>
                </div>

                <div className="mt-8">
                  <p className="text-white/60 text-sm">
                    Indicative monthly bill reduction
                  </p>

                  <p className="text-4xl font-semibold text-[#EBAF45] mt-2">
                    ₹{estimate.savings.toLocaleString("en-IN")}
                  </p>
                </div>

                <p className="text-white/60 text-xs leading-6 mt-8">
                  These figures are illustrative estimates, not a
                  quotation or guaranteed savings. Actual system
                  sizing and savings depend on electricity units,
                  tariff, roof conditions, local sunlight and
                  technical assessment.
                </p>
              </div>
            ) : (
              <div className="bg-[#EAECE5] rounded-2xl p-10">
                <p className="text-[#B9852E] text-sm uppercase tracking-widest">
                  Your Results
                </p>

                <h2 className="text-3xl text-[#123D32] font-semibold mt-5">
                  Your solar journey begins with a few details.
                </h2>

                <p className="text-[#68736E] leading-8 mt-5">
                  Complete the form to see an illustrative
                  estimate of your solar system requirements
                  and potential bill reduction.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Electricity Bill Upload */}
        <div className="max-w-6xl mx-auto mt-12">
          <BillUpload customerId={customerId} />
        </div>
      </section>
    </main>
  );
}

export default SolarEstimate;