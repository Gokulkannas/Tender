import React, { useEffect, useState } from "react";
import "./Company.css";
import config from "../constants/config";

const Company = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const id = 2; // Assuming company ID is 1 for demo purposes

  const [formData, setFormData] = useState({
    // company_name: "",
    // company_email: "",
    // mobile_number: "",
    // address: "",
    // no_of_employee: "",
    // date_of_establish: "",
    // website: "",
    // pan_card: "",
    // gst_number: "",
    // ifsc_code: "",
    // certification_number: "",
    // bank_account_number: "",
    // registration_type: "",
    // remarks: ""
  });
  const labelMap = {
    company_name: "Company Name",
    company_email: "Company Email",
    mobile_number: "Mobile Number",
    address: "Address",
    no_of_employees: "No. of Employees",
    date_of_establish: "Date of Establish",
    website: "Website",
    pan_card: "PAN Card",
    gst_number: "GST Number",
    ifsc_code: "IFSC Code",
    certification_number: "Certification Number",
    bank_account_number: "Bank Account Number",
    registration_type: "Registration Type",
    remarks: "Remarks",
  };

  // -----------------------------
  // FETCH COMPANY DETAILS (GET)
  // -----------------------------
  useEffect(() => {
    fetch(`${config.apiBaseURL}/api/company/${id}/`)
      .then((res) => res.json())
      .then((data) => {
        // setFormData(data);
        setFormData({
          company_name: data.company_name,
          company_email: data.company_email,
          mobile_number: data.mobile_number,
          address: data.address,
          no_of_employees: data.no_of_employees,
          date_of_establish: data.date_of_establish,
          website: data.website,
          pan_card: data.pan_card,
          gst_number: data.gst_number,
          ifsc_code: data.ifsc_code,
          certification_number: data.certification_number,
          bank_account_number: data.bank_account_number,
          registration_type: data.registration_type,
          remarks: data.remarks,
        });
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // -----------------------------
  // HANDLE INPUT CHANGE
  // -----------------------------
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  // -----------------------------
  // SAVE CHANGES (PATCH)
  // -----------------------------
  const saveChanges = () => {
    fetch(`${config.apiBaseURL}/api/company/update/${id}/`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    })
      .then(() => {
        setIsEditing(false);
        alert("Updated Successfully!");
      })
      .catch(() => alert("Update Failed"));
  };

  if (loading) return <p>Loading...</p>;

  return (
    <div className="company-container">
      {/* HEADER */}
      <div className="company-header">
        <button
          className="company-back-btn"
          onClick={() => window.history.back()}
        >
          {"<"} Back
        </button>

        <h2>Company Details</h2>

        {!isEditing ? (
          <button
            className="company-edit-btn"
            onClick={() => setIsEditing(true)}
          >
            Edit
          </button>
        ) : (
          <div className="company-edit-actions">
            <button className="company-save-btn" onClick={saveChanges}>
              Save
            </button>
            <button
              className="company-cancel-btn"
              onClick={() => setIsEditing(false)}
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* FORM / VIEW GRID */}
      <div className="company-content">
        {Object.keys(formData).map((key) => (
          <div className="company-row" key={key}>
            <div className="company-label">{labelMap[key]}</div>

            <div className="company-value">
              {isEditing ? (
                key === "remarks" ? (
                  <textarea
                    name={key}
                    value={formData[key] || ""}
                    onChange={handleChange}
                  />
                ) : (
                  <input
                    type="text"
                    name={key}
                    value={formData[key] || ""}
                    onChange={handleChange}
                  />
                )
              ) : (
                <span>{formData[key] || "-"}</span>
              )}
            </div>
          </div>
        ))}
      </div>

    </div>
  );
};

export default Company;
