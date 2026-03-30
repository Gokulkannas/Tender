import React, { useState, useEffect } from "react";
import "./CreateBid.css";
import { Navigate, useNavigate } from "react-router-dom";
import config from "../constants/config";

const CreateBid = () => {
  const navigate = useNavigate();
  const [draftId, setDraftId] = useState(null);
  const [existingTenderIds, setExistingTenderIds] = useState([]);
  

  const [formData, setFormData] = useState({
    tender_id: "",
    category: "",
    item_description: "",
    published_date: null,
    tender_authority: "",
    qty: "0",
    state: "",
    location: "",
    estimated_value: "0.00",
    turnover_criteria: "",
    emd_fee: "0.0",
    emd_exemption: false,
    tender_fee: "0.0",
    tender_fee_exemption: false,
    prebid_mandatory: false,
    prebid_datetime: null,
    submission_deadline: null,
    ra_enabled: "",
    corrigendum: "",
    corrigendum_date: null,
    remarks: "",
    documents_link: "",
    attachments_name: "",
    attachments: "df",
    user_name: localStorage.getItem("full_name"),

  });

  const mandatoryFields = [
    "tender_id",
    "tender_authority",
    "category",
    "item_description",
    "published_date",
    // "qty",
    "state",
    "location",
    "turnover_criteria",
    "emd_exemption",
    // "emd_fee",
    "tender_fee_exemption",
    // "tender_fee",
    "prebid_mandatory",
    "submission_deadline",
    "corrigendum",
    "remarks",
    "documents_link",
  ];

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const fetchExistingBids = async () => {
      try {
        const token = localStorage.getItem("token");

        const res = await fetch(`${config.apiBaseURL}/api/bids/`, {
          headers: {
            Authorization: `Token ${token}`,
          },
        });

        if (!res.ok) return;

        const data = await res.json();

        // Extract only tender_id
        const ids = data
          .map((item) => item.tender_id)
          .filter(Boolean);

        setExistingTenderIds(ids);
      } catch (err) {
        console.error("Failed to load tender ids", err);
      }
    };

    fetchExistingBids();
  }, []);

  const getLast7Digits = (value) => {
    if (!value) return "";
    return value.toString().slice(-7);
  };


  const handleChange = (e) => {
    const { name, value } = e.target;

    const newData = { ...formData, [name]: value };
    setFormData(newData);

    // AUTO SAVE ONLY AFTER FIRST VALID INPUT
    autoSave({ ...newData, is_draft: true });

    // Special rule for prebid_mandatory
    if (name === "prebid_mandatory") {
      setFormData((prev) => ({
        ...prev,
        prebid_mandatory: value,
        prebid_datetime: value === "True" ? prev.prebid_datetime : null, // clear if NO
      }));
      return;
    }
    if (name === "corrigendum") {
      setFormData((prev) => ({
        ...prev,
        corrigendum: value,
        corrigendum_date: value === "True" ? prev.corrigendum_date : null, // clear if NO
      }));
      return;
    }
    if (name === "emd_exemption") {
      setFormData((prev) => ({
        ...prev,
        emd_exemption: value,
        emd_fee: value === "True" ? prev.emd_fee : "0.0", // clear if NO
      }));
      return;
    }

    if (name === "tender_fee_exemption") {
      setFormData((prev) => ({
        ...prev,
        tender_fee_exemption: value,
        tender_fee: value === "True" ? prev.tender_fee : "0.0", // clear if NO
      }));
      return;
    }

    // Tender ID duplicate validation
    if (name === "tender_id") {
      const enteredLast7 = getLast7Digits(value);

      const isDuplicate = existingTenderIds.some(
        (id) => getLast7Digits(id) === enteredLast7
      );

      if (isDuplicate) {
        alert("Tender ID already exists (last 7 digits match)");
        return; // stop update
      }
    }
    
    setFormData({ ...formData, [name]: value });
  };

  const validate = () => {
    let temp = {};

    mandatoryFields.forEach((field) => {
      if (!formData[field] || formData[field].toString().trim() === "") {
        temp[field] = "Required";
      }
    });

    setErrors(temp);
    return Object.keys(temp).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validate()) {
      alert("Please fill all required fields");
      return;
    }

    try {
      const token = localStorage.getItem("token");

      // Change is_draft → false on final save
      const finalPayload = {
        ...formData,
        is_draft: false,
      };

      let url = "";
      let method = "";

      if (draftId) {
        // Convert existing draft → bid
        url = `${config.apiBaseURL}/api/draft/${draftId}/`;
        method = "PUT";
      } else {
        // Normal fresh creation
        url = `${config.apiBaseURL}/api/create/`;
        method = "POST";
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(finalPayload),
      });

      if (!response.ok) {
        alert("Failed to create bid");
        return;
      }

      alert("Bid Saved Successfully!");
      navigate("/allbid");

    } catch (error) {
      console.error(error);
    }

    const enteredLast7 = getLast7Digits(formData.tender_id);

    const isDuplicate = existingTenderIds.some(
      (id) => getLast7Digits(id) === enteredLast7
    );

    if (isDuplicate) {
      alert("Tender ID already exists. Cannot save.");
      return;
    }

  };




  // Add near other functions in CreateBid component
  // const saveDraft = async () => {
  //   try {
  //     const token = localStorage.getItem("token");
  //     if (!token) {
  //       alert("Not authenticated");
  //       return;
  //     }

  //     // Prepare payload — for draft we usually allow empty required fields.
  //     // Avoid attaching real File objects (attachments) here unless you send via FormData.
  //     // We'll send JSON with is_draft: true
  //     const draftPayload = {
  //       ...formData,
  //       is_draft: true,
  //     };

  //     const res = await fetch(`${config.apiBaseURL}/api/bids/save-draft/`, {
  //       method: "POST",
  //       headers: {
  //         "Content-Type": "application/json",
  //         Authorization: `Token ${token}`,
  //       },
  //       body: JSON.stringify(draftPayload),
  //     });

  //     if (!res.ok) {
  //       const err = await res.text().catch(() => null);
  //       console.error("Draft save failed", res.status, err);
  //       alert("Failed to save draft. See console/network.");
  //       return;
  //     }

  //     const data = await res.json();
  //     // data should include id for the created draft
  //     alert("Draft saved");
  //     // Optionally navigate to drafts list or edit page
  //     navigate("/draft"); // make sure you created a route for drafts
  //   } catch (error) {
  //     console.error("Error saving draft:", error);
  //     alert("Server error saving draft");
  //   }
  // };

  const saveDraft = async () => {
    try {
      const token = localStorage.getItem("token");

      // Prepare payload
      const draftPayload = {
        ...formData,
        is_draft: true,
      };

      // If draft exists → UPDATE
      const url = draftId
        ? `${config.apiBaseURL}/api/draft/${draftId}/`
        : `${config.apiBaseURL}/api/save-draft/`;

      const method = draftId ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(draftPayload),
      });

      const data = await res.json();

      // on first save, store the draft ID
      if (!draftId) setDraftId(data.id);
      navigate("/draft");
      console.log("Auto-saved draft", data.id);
    } catch (error) {
      console.error("Auto-save draft error:", error);
    }
  };

  const autoSave = async (updatedData) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return;

      let url = "";
      let method = "";

      if (draftId === null) {
        // FIRST TIME → CREATE DRAFT
        url = `${config.apiBaseURL}/api/save-draft/`;
        method = "POST";
      } else {
        // NEXT TIMES → UPDATE SAME DRAFT
        url = `${config.apiBaseURL}/api/draft/${draftId}/`;
        method = "PUT";
      }

      const res = await fetch(url, {
        method: method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify(updatedData),
      });

      const data = await res.json();

      if (!res.ok) return;

      // When draft created → store ID
      if (draftId === null) {
        setDraftId(data.id); // important
      }
    } catch (e) {
      console.log("Autosave error", e);
    }
  };

  //  const handleSubmit = (e) => {
  //    e.preventDefault();
  //   if (!validate()) return;
  //   alert("Form submitted successfully ✔️");
  //  };

  return (
    <div className="form-container">
      <div className="back-label" onClick={() => navigate("/allbid")}>
        {"<"}back
      </div>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          gap: "20px",
        }}
      >
        <h2 className="title">Create Bid</h2>

        {/* Draft Button at TOP */}
        <div className="top-actions">
          <button
            type="button"
            className="draft-btn"
            onClick={async () => await saveDraft()}
          >
            Save as Draft
          </button>
        </div>
      </div>

      <form className="form-wrapper" onSubmit={handleSubmit}>
        {/* SECTION 1 */}
        <div className="card">
          <h3 className="section-title">Tender Basics</h3>

          <div className="grid">
            <div className="input-group">
              <label>
                Tender id<span className="required">*</span>
              </label>
              <input
                name="tender_id"
                value={formData.tender_id}
                onChange={handleChange}
              />
              <span className="err">{errors.tender_id}</span>
            </div>

            <div className="input-group">
              <label>
                Tender Authority<span className="required">*</span>
              </label>
              <input
                name="tender_authority"
                value={formData.tender_authority}
                onChange={handleChange}
              // 
              />
              <span className="err">{errors.tender_authority}</span>
            </div>

            <div className="input-group">
              <label>
                Category<span className="required">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Product">Product</option>
                <option value="Service">Service</option>
                <option value="BOQ">BOQ</option>
                <option value="Empanelment">Empanelment</option>
              </select>
              <span className="err">{errors.category}</span>
            </div>

            <div className="input-group">
              <label>
                Item Description<span className="required">*</span>
              </label>
              <textarea
                name="item_description"
                value={formData.item_description}
                onChange={handleChange}
              ></textarea>
              <span className="err">{errors.item_description}</span>
            </div>

            <div className="input-group">
              <label>
                Published Date<span className="required">*</span>
              </label>
              <input
                type="date"
                name="published_date"
                value={formData.published_date}
                onChange={handleChange}
              />
              <span className="err">{errors.published_date}</span>
            </div>

            <div className="input-group">
              <label>
                Qty<span className="required">*</span>
              </label>
              <input name="qty" value={formData.qty} onChange={handleChange} />
              <span className="err">{errors.qty}</span>
            </div>

            <div className="input-group">
              <label>
                State<span className="required">*</span>
              </label>
              <select
                name="state"
                value={formData.state}
                onChange={handleChange}
              >
                <option value="">Select</option>

                {/* --- Indian States --- */}
                <option value="Andhra Pradesh">Andhra Pradesh</option>
                <option value="Arunachal Pradesh">Arunachal Pradesh</option>
                <option value="Assam">Assam</option>
                <option value="Bihar">Bihar</option>
                <option value="Chhattisgarh">Chhattisgarh</option>
                <option value="Goa">Goa</option>
                <option value="Gujarat">Gujarat</option>
                <option value="Haryana">Haryana</option>
                <option value="Himachal Pradesh">Himachal Pradesh</option>
                <option value="Jharkhand">Jharkhand</option>
                <option value="Karnataka">Karnataka</option>
                <option value="Kerala">Kerala</option>
                <option value="Madhya Pradesh">Madhya Pradesh</option>
                <option value="Maharashtra">Maharashtra</option>
                <option value="Manipur">Manipur</option>
                <option value="Meghalaya">Meghalaya</option>
                <option value="Mizoram">Mizoram</option>
                <option value="Nagaland">Nagaland</option>
                <option value="Odisha">Odisha</option>
                <option value="Punjab">Punjab</option>
                <option value="Rajasthan">Rajasthan</option>
                <option value="Sikkim">Sikkim</option>
                <option value="Tamil Nadu">Tamil Nadu</option>
                <option value="Telangana">Telangana</option>
                <option value="Tripura">Tripura</option>
                <option value="Uttar Pradesh">Uttar Pradesh</option>
                <option value="Uttarakhand">Uttarakhand</option>
                <option value="West Bengal">West Bengal</option>

                {/* --- Union Territories --- */}
                <option value="Andaman and Nicobar Islands">
                  Andaman and Nicobar Islands
                </option>
                <option value="Chandigarh">Chandigarh</option>
                <option value="Dadra and Nagar Haveli and Daman and Diu">
                  Dadra and Nagar Haveli and Daman and Diu
                </option>
                <option value="Delhi">Delhi</option>
                <option value="Jammu and Kashmir">Jammu and Kashmir</option>
                <option value="Ladakh">Ladakh</option>
                <option value="Lakshadweep">Lakshadweep</option>
                <option value="Puducherry">Puducherry</option>
              </select>

              <span className="err">{errors.state}</span>
            </div>

            <div className="input-group">
              <label>
                Location<span className="required">*</span>
              </label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
              />
              <span className="err">{errors.location}</span>
            </div>
            <div className="input-group">
              <label>
                Submission deadline date & time
                <span className="required">*</span>
              </label>
              <input
                type="datetime-local"
                name="submission_deadline"
                value={formData.submission_deadline}
                onChange={handleChange}
              />
              <span className="err">{errors.submission_deadline}</span>
            </div>
          </div>
        </div>

        {/* SECTION 2 */}
        <div className="card">
          <h3 className="section-title">Financials</h3>

          <div className="grid">
            <div className="input-group">
              <label>Estimated Value</label>
              <input
                name="estimated_value"
                value={formData.estimated_value}
                onChange={handleChange}
              />
              <span className="err">{errors.estimated_value}</span>
            </div>

            <div className="input-group">
              <label>
                Turnover criteria<span className="required">*</span>
              </label>
              <input
                name="turnover_criteria"
                value={formData.turnover_criteria}
                onChange={handleChange}
              />
              <span className="err">{errors.turnover_criteria}</span>
            </div>

            <div className="input-group">
              <label>
                EMD Exemption<span className="required">*</span>
              </label>
              <select
                name="emd_exemption"
                value={formData.emd_exemption}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option>Yes</option>
                <option>No</option>
              </select>

              <span className="err">{errors.emd_exemption}</span>
            </div>

            <div className="input-group">
              <label>
                EMD fee<span className="required">*</span>
              </label>
              <input
                name="emd_fee"
                value={formData.emd_fee}
                onChange={handleChange}
              // disabled={formData.emd_exemption === "No"}
              />
              <span className="err">{errors.emd_fee}</span>
            </div>

            <div className="input-group">
              <label>
                Tender Fee Exemption<span className="required">*</span>
              </label>
              <select
                name="tender_fee_exemption"
                value={formData.tender_fee_exemption}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option>Yes</option>
                <option>No</option>
              </select>
              <span className="err">{errors.tender_fee_exemption}</span>
            </div>

            <div className="input-group">
              <label>
                Tender fee<span className="required">*</span>
              </label>
              <input
                name="tender_fee"
                value={formData.tender_fee}
                onChange={handleChange}
              // disabled={formData.tender_fee_exemption === "No"}
              />
              <span className="err">{errors.tender_fee}</span>
            </div>
          </div>
        </div>

        {/* SECTION 3 */}
        <div className="card">
          <h3 className="section-title">Prebid basics</h3>

          <div className="grid">
            <div className="input-group">
              <label>
                Prebid mandatory (Yes/No)<span className="required">*</span>
              </label>
              <select
                name="prebid_mandatory"
                value={formData.prebid_mandatory}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="True">Yes</option>
                <option value="False">No</option>
              </select>
              <span className="err">{errors.prebid_mandatory}</span>
            </div>

            <div className="input-group">
              <label>Prebid Meeting date & time</label>
              <input
                type="datetime-local"
                name="prebid_datetime"
                value={formData.prebid_datetime}
                onChange={handleChange}
                disabled={formData.prebid_mandatory !== "True"}
              />
              <span className="err">{errors.prebid_datetime}</span>
            </div>



            <div className="input-group">
              <label>RA enabled</label>
              <select
                name="ra_enabled"
                value={formData.ra_enabled}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <span className="err">{errors.ra_enabled}</span>
            </div>
          </div>
        </div>

        {/* SECTION 4 */}
        <div className="card">
          <h3 className="section-title">Corrigendum & Documents</h3>

          <div className="grid">
            <div className="input-group">
              <label>
                Corrigendum<span className="required">*</span>
              </label>
              <select
                name="corrigendum"
                value={formData.corrigendum}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="True">Yes</option>
                <option value="False">No</option>
              </select>
              <span className="err">{errors.corrigendum}</span>
            </div>

            <div className="input-group">
              <label>Corrigendum Date</label>
              <input
                type="date"
                name="corrigendum_date"
                value={formData.corrigendum_date}
                onChange={handleChange}
                disabled={formData.corrigendum !== "True"}
              />
              <span className="err">{errors.corrigendum_date}</span>
            </div>

            {/* <div className="input-group">
              <label>Doability</label>
              <select
                name="doability"
                value={formData.doability}
                onChange={handleChange}
              >
                <option value="selcect">--Select--</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <span className="err">{errors.doability}</span>
            </div> */}

            <div className="input-group">
              <label>
                Reason<span className="required">*</span>
              </label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
              ></textarea>
              <span className="err">{errors.remarks}</span>
            </div>

            <div className="input-group">
              <label>
                Attach Link<span className="required">*</span>
              </label>
              <input
                name="documents_link"
                value={formData.documents_link}
                onChange={handleChange}
              />
              <span className="err">{errors.documents_link}</span>
            </div>

            <div className="input-group">
              <label>Attach name</label>
              <input
                name="attachments_name"
                value={formData.attachments_name}
                onChange={handleChange}
              />
              <span className="err">{errors.attachments_name}</span>
            </div>

            {/* <div className="input-group">
              <label>Upload Document</label>

              <input
                type="file"
                name="attachments"
                // onChange={(e) => {
                //   const file = e.target.files[0];
                //   setFormData({ ...formData, attachments: file });
                // }}
              />

              <span className="err">{errors.attachments}</span>
            </div> */}
          </div>
        </div>

        <div className="button-row">
          <button
            onClick={() => navigate("/allbid")}
            type="button"
            className="cancel-btn"
          >
            Cancel
          </button>
          <button type="submit" className="save-btn">
            Save
          </button>
        </div>
      </form>
    </div>
  );
};

export default CreateBid;
