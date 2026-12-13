import React, { useState } from "react";
import axios from "axios";
import { FileText, MessageCircle, User } from "lucide-react";
import { useLanguage } from "../context/LanguageContext";

const disputeTypes = [
  "dispute.family",
  "dispute.property",
  "dispute.business",
  "dispute.contract",
  "dispute.neighbor",
  "dispute.other",
];

interface SomjhotaFormProps {
  onSubmitted: (application: any) => void;
}

const SomjhotaForm: React.FC<SomjhotaFormProps> = ({ onSubmitted }) => {
  const { t } = useLanguage();
  const [formData, setFormData] = useState(() => {
    const userInfo = JSON.parse(localStorage.getItem("userInfo") || "{}");
    return {
      party1Name: userInfo.name || "",
      party1Email: userInfo.email || "",
      party1Phone: userInfo.phone || "",
      party2Name: "",
      party2Email: "",
      party2Phone: "",
      disputeType: "dispute.family",
      description: "",
      preferredTime: "",
    };
  });
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    const { token } = JSON.parse(localStorage.getItem("userInfo") || "{}");
    if (!token) {
      setError(t("somjhota.loginRequired"));
      return;
    }

    setIsSubmitting(true);
    try {
      const { data } = await axios.post(
        "http://localhost:5000/api/somjhota",
        formData,
        { headers: { Authorization: `Bearer ${token}` } },
      );
      onSubmitted(data);
    } catch (err: any) {
      setError(err.response?.data?.message || t("somjhota.submitFailed"));
      setIsSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-8">

      {/* Party 1 Information */}

      <div className="bg-blue-50 p-6 rounded-lg">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          {t("somjhota.party1Info")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.name")} *
            </label>
            <input
              type="text"
              name="party1Name"
              value={formData.party1Name}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder={t("somjhota.party1NamePlaceholder")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.email")} *
            </label>
            <input
              type="email"
              name="party1Email"
              value={formData.party1Email}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.phone")} *
            </label>
            <input
              type="tel"
              name="party1Phone"
              value={formData.party1Phone}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder={t("somjhota.phonePlaceholder")}
            />
          </div>
        </div>
      </div>

      {/* Party 2 Information */}

      <div className="bg-green-50 p-6 rounded-lg">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <User className="h-5 w-5 mr-2" />
          {t("somjhota.party2Info")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.name")} *
            </label>
            <input
              type="text"
              name="party2Name"
              value={formData.party2Name}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder={t("somjhota.party2NamePlaceholder")}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.email")} *
            </label>
            <input
              type="email"
              name="party2Email"
              value={formData.party2Email}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder="example@email.com"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.phone")} *
            </label>
            <input
              type="tel"
              name="party2Phone"
              value={formData.party2Phone}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder={t("somjhota.phonePlaceholder")}
            />
          </div>
        </div>
      </div>

      {/* Dispute Information */}

      <div className="bg-purple-50 p-6 rounded-lg">
        <h3 className="text-xl font-bold text-gray-900 mb-4 flex items-center">
          <FileText className="h-5 w-5 mr-2" />
          {t("somjhota.disputeInfo")}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.disputeType")} *
            </label>
            <select
              name="disputeType"
              value={formData.disputeType}
              onChange={handleInputChange}
              required
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
            >
              {disputeTypes.map((type) => (
                <option key={type} value={type}>
                  {t(type)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t("somjhota.preferredTime")}
            </label>
            <input
              type="text"
              name="preferredTime"
              value={formData.preferredTime}
              onChange={handleInputChange}
              className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
              placeholder={t("somjhota.preferredTimePlaceholder")}
            />
          </div>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            {t("somjhota.disputeDescription")} *
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            required
            rows={6}
            className="w-full border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:border-blue-500"
            placeholder={t("somjhota.disputeDescPlaceholder")}
          />
        </div>
      </div>

      {/* Terms and Submit */}

      <div className="border-t pt-6">
        <div className="flex items-center mb-6">
          <input
            type="checkbox"
            id="terms"
            required
            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
          />
          <label htmlFor="terms" className="ml-2 text-sm text-gray-700">
            {t("somjhota.termsAgree")}{" "}
            <a href="#" className="text-blue-600 hover:underline">
              {t("somjhota.termsConditions")}
            </a>{" "}
            {t("somjhota.and")}
            <a href="#" className="text-blue-600 hover:underline ml-1">
              {t("somjhota.privacyPolicy")}
            </a>{" "}
            {t("somjhota.agreeText")}
          </label>
        </div>

        {error && (
          <p className="mb-4 p-3 bg-red-50 text-red-700 rounded border border-red-200">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-4 px-6 rounded-lg font-bold text-lg hover:bg-blue-700 disabled:bg-gray-400 transition-colors flex items-center justify-center"
        >
          <MessageCircle className="h-5 w-5 mr-2" />
          {t("somjhota.submitBtn")}
        </button>
      </div>
    </form>
  );
};

export default SomjhotaForm;
