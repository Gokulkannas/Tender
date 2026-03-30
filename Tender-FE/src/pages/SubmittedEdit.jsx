import React, { useState, useEffect } from "react";
import "./CreateBid.css"; // reuse same css
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import config from "../constants/config";

const SubmittedEdit = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // bid id from URL
  // -----------------------------
  // 1. INITIAL EMPTY STATE
  // -----------------------------
  const [formData, setFormData] = useState({
    ra_no: "",
    date_of_submission: "",
    tender_budget: "",
    clarification: "",
    l1_qualifier: "",
    l1_quoted_price: "",
    quoted_price: "",
    edited_by: localStorage.getItem("full_name"),
  });

  const [errors, setErrors] = useState([]);

  useEffect(() => {
    const fetchBid = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${config.apiBaseURL}/api/edit/${id}/`,
          {
            headers: {
              Authorization: `Token ${token}`,
            },
          }
        );

        const data = await response.json();
        setFormData(data); // auto-fill form
      } catch (err) {
        console.log(err);
      }
    };

    fetchBid();
  }, [id]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  const validate = () => {
    let temp = {};
    Object.keys(formData).forEach((field) => {
      if (formData[field] === "") temp[field] = "Required";
    });
    setErrors(temp);
    return Object.keys(temp).length === 0;
  };
  const handleSubmit = async (e) => {
    e.preventDefault();

    // auto-fill edited_by if empty
    const finalData = {
      ...formData,
      edited_by: formData.edited_by || localStorage.getItem("full_name"),
    };

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${config.apiBaseURL}/api/edit/${id}/update/`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(finalData),
        }
      );

      if (!response.ok) {
        alert("Update failed");
        return;
      }

      alert("Bid Updated Successfully!");
      navigate(-1);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  return (
    <div className="form-container">
      <div className="back-label" onClick={() => navigate(-1)}>
        {"<"}back
      </div>
      <h2 className="title">Edit Bid</h2>

      {/* SAME UI AS CREATE BID */}
      <form className="form-wrapper" onSubmit={handleSubmit}>
        {/* SECTION 1 */}
        <div className="card">
          <h3 className="section-title">Tender Budget</h3>

          <div className="grid">
            <div className="input-group">
              <label>RA No</label>
              <input
                name="ra_no"
                value={formData.ra_no}
                onChange={handleChange}
              />
              <span className="err">{errors.ra_no}</span>
            </div>
            <div className="input-group">
              <label>Date of Submission</label>
              <input
                type="date"
                name="date_of_submission"
                value={formData.date_of_submission}
                onChange={handleChange}
              />
              <span className="err">{errors.date_of_submission}</span>
            </div>

            <div className="input-group">
              <label>Tender Budget</label>
              <input
                name="tender_budget"
                value={formData.tender_budget}
                onChange={handleChange}
              />
              <span className="err">{errors.tender_budget}</span>
            </div>

            <div className="input-group">
              <label>Clarification</label>
              <textarea
                name="clarification"
                value={formData.clarification}
                onChange={handleChange}
              ></textarea>
              <span className="err">{errors.clarification}</span>
            </div>

            <div className="input-group">
              <label>L1 Qualifier</label>
              <input
                type="text"
                name="l1_qualifier"
                value={formData.l1_qualifier}
                onChange={handleChange}
              />
              <span className="err">{errors.l1_qualifier}</span>
            </div>

            <div className="input-group">
              <label>L1 Quoted Price</label>
              <input
                type="text"
                name="l1_quoted_price"
                value={formData.l1_quoted_price}
                onChange={handleChange}
              />
              <span className="err">{errors.l1_quoted_price}</span>
            </div>

            <div className="input-group">
              <label>Quoted Price</label>
              <input
                name="quoted_price"
                value={formData.quoted_price}
                onChange={handleChange}
              />
              <span className="err">{errors.quoted_price}</span>
            </div>
            <div className="input-group">
              <label>Edited By</label>
              <input
                type="text"
                name="edited_by"
                value={
                  formData.edited_by !== ""
                    ? formData.edited_by
                    : localStorage.getItem("full_name") 
                }
                onChange={handleChange}
              />
              <span className="err">{errors.edited_by || ""}</span>
            </div>

            <div className="input-group">
              <label>Edited Date&Time</label>
              <input
                type="datetime-local"
                name="edited_datetime"
                value={formData.edited_datetime}
                onChange={handleChange}
              />
              <span className="err">{errors.edited_datetime}</span>
            </div>
          </div>
        </div>

        <div className="button-row">
          <button
            onClick={() => navigate(-1)}
            type="button"
            className="cancel-btn"
          >
            Cancel
          </button>
          <button type="submit" className="save-btn">
            Update
          </button>
        </div>
      </form>
    </div>
  );
};

export default SubmittedEdit;
