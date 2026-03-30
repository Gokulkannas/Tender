import React, { useState, useEffect } from "react";
import "./CreateBid.css"; // reuse same css
import { useNavigate } from "react-router-dom";
import { useParams } from "react-router-dom";
import config from "../constants/config";

const EditBid = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // bid id from URL

  // -----------------------------
  // 1. INITIAL EMPTY STATE
  // -----------------------------
  const [formData, setFormData] = useState({
    tender_id: "",
    category: "",
    item_description: "",
    published_date: "",
    tender_authority: "",
    qty: "",
    state: "",
    location: "",
    estimated_value: "",
    turnover_criteria: "",
    emd_fee: "",
    emd_exemption: "",
    tender_fee: "",
    tender_fee_exemption: "",
    prebid_mandatory: "",
    prebid_datetime: null,
    submission_deadline: null,
    ra_enabled: "",
    corrigendum: "",
    corrigendum_date: null,
    edited_by: "",
    edited_datetime: null,
    doability: "",
    remarks: "",
    documents_link: "",
    status: "",
    attachments_name: "",
    attachments: "",
  });

  // const requiredFields = [
  //   "tender_id",
  //   "tender_authority",
  //   "category",
  //   "item_description",
  //   "published_date",
  //   "qty",
  //   "state",
  //   "location",
  //   "turnover_criteria",
  //   "emd_exemption",
  //   "emd_fee",
  //   "tender_fee_exemption",
  //   "tender_fee",
  //   "prebid_mandatory",
  //   "submission_deadline",
  //   "corrigendum",
  //   "remarks",
  //   "documents_link",
  // ];


  // const [errors, setErrors] = useState([]);
  const normalizeYesNo = (value) => {
    if (!value) return "";
    return value.toString().toLowerCase() === "yes" ? "Yes" : "No";
  };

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

        const formatDate = (value) =>
          value ? value.split("T")[0] : null;

        const formatDateTime = (value) =>
          value ? value.slice(0, 16) : null;

        setFormData({
          ...data,
          prebid_mandatory: normalizeYesNo(data.prebid_mandatory),
          published_date: formatDate(data.published_date),
          edited_by: data.edited_by || localStorage.getItem("full_name") || "",
          corrigendum_date: formatDate(data.corrigendum_date),
          prebid_datetime: formatDateTime(data.prebid_datetime),
          submission_deadline: formatDateTime(data.submission_deadline),
          edited_datetime: formatDateTime(data.edited_datetime),
        });
      } catch (err) {
        console.log(err);
      }
    };

    fetchBid();
  }, [id]);



  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };
  // const validate = () => {
  //   let temp = {};

  //   requiredFields.forEach((field) => {
  //     if (!formData[field] || formData[field].toString().trim() === "") {
  //       temp[field] = "Required";
  //     }
  //   });

  //   setErrors(temp);
  //   return Object.keys(temp).length === 0;
  // };




  const handleSubmit = async (e) => {
    e.preventDefault();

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
          <h3 className="section-title">Tender Basics</h3>

          <div className="grid">
            <div className="input-group">
              <label>Tender id<span className="required"></span></label>
              <input
                name="tender_id"
                value={formData.tender_id}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.tender_id}</span> */}
            </div>
            <div className="input-group">
              <label>Tender Authority<span className="required"></span></label>
              <input
                name="tender_authority"
                value={formData.tender_authority}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.tender_authority}</span> */}
            </div>

            <div className="input-group">
              <label>Category<span className="required"></span></label>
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
              {/* <span className="err">{errors.category}</span> */}
            </div>

            <div className="input-group">
              <label>Item Description<span className="required"></span></label>
              <textarea
                name="item_description"
                value={formData.item_description}
                onChange={handleChange}
              ></textarea>
              {/* <span className="err">{errors.item_description}</span> */}
            </div>

            <div className="input-group">
              <label>Published Date<span className="required"></span></label>
              <input
                type="date"
                name="published_date"
                value={formData.published_date}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.publishedDate}</span> */}
            </div>

            <div className="input-group">
              <label>Qty<span className="required"></span></label>
              <input name="qty" value={formData.qty} onChange={handleChange} />
              {/* <span className="err">{errors.qty}</span> */}
            </div>

            <div className="input-group">
              <label>State<span className="required"></span></label>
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

              {/* <span className="err">{errors.state}</span>   */}
            </div>

            <div className="input-group">
              <label>Location<span className="required"></span></label>
              <input
                name="location"
                value={formData.location}
                onChange={handleChange}
              />

              {/* <span className="err">{errors.location}</span> */}
            </div>
            <div className="input-group">
              <label>Submission deadline date & time<span className="required"></span></label>
              <input
                type="datetime-local"
                name="submission_deadline"
                value={formData.submission_deadline}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.submission_deadline}</span> */}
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
              {/* <span className="err">{errors.estimated_value}</span> */}
            </div>

            <div className="input-group">
              <label>Turnover criteria<span className="required"></span></label>
              <input
                name="turnover_criteria"
                value={formData.turnover_criteria}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.turnover_criteria}</span> */}
            </div>

            <div className="input-group">
              <label>EMD Exemption<span className="required"></span></label>
              <select
                name="emd_exemption"
                value={formData.emd_exemption}
                onChange={handleChange}
              >
                <option value="select">-Select-</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>

              {/* <span className="err">{errors.emd_exemption}</span> */}
            </div>
            <div className="input-group">
              <label>EMD fee<span className="required"></span></label>
              <input
                name="emd_fee"
                value={formData.emd_fee}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.emd_fee}</span> */}
            </div>

            <div className="input-group">
              <label>Tender Fee Exemption<span className="required"></span></label>
              <select
                name="tender_fee_exemption"
                value={formData.tender_fee_exemption}
                onChange={handleChange}
              >
                <option value="select">-Select-</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {/* <span className="err">{errors.tender_fee_exemption}</span> */}
            </div>

            <div className="input-group">
              <label>Tender fee<span className="required">*</span></label>
              <input
                name="tender_fee"
                value={formData.tender_fee}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.tender_fee}</span> */}
            </div>
          </div>
        </div>

        {/* SECTION 3 */}
        <div className="card">
          <h3 className="section-title">Prebid basics</h3>

          <div className="grid">
            <div className="input-group">
              <label>Prebid mandatory (Yes/No)<span className="required"></span></label>
              <select
                name="prebid_mandatory"
                value={formData.prebid_mandatory || ""}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>

              {/* <span className="err">{errors.prebid_mandatory}</span> */}
            </div>

            <div className="input-group">
              <label>Prebid Meeting date & time</label>
              <input
                type="datetime-local"
                name="prebid_datetime"
                value={formData.prebid_datetime}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.prebid_datetime}</span> */}
            </div>



            <div className="input-group">
              <label>RA enabled</label>
              <select
                name="ra_enabled"
                value={formData.ra_enabled}
                onChange={handleChange}
              >
                <option value="select">-Select-</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {/* <span className="err">{errors.ra_enabled}</span> */}
            </div>
          </div>
        </div>

        {/* SECTION 4 */}
        <div className="card">
          <h3 className="section-title">Corrigendum & Documents</h3>

          <div className="grid">
            <div className="input-group">
              <label>Corrigendum<span className="required"></span></label>
              <select
                name="corrigendum"
                value={formData.corrigendum}
                onChange={handleChange}
              >
                <option value="">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              {/* <span className="err">{errors.corrigendum}</span> */}
            </div>

            <div className="input-group">
              <label>Corrigendum Date</label>
              <input
                type="date"
                name="corrigendum_date"
                value={formData.corrigendum_date}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.corrigendum_date}</span> */}
            </div>

            {/* <div className="input-group">
              <label>Doability</label>
              <select
                name="doability"
                value={formData.doability}
                onChange={handleChange}
              >
                <option value="select">Select</option>
                <option value="Yes">Yes</option>
                <option value="No">No</option>
              </select>
              <span className="err">{errors.doability}</span>
            </div> */}

            <div className="input-group">
              <label>Remarks<span className="required"></span></label>
              <textarea
                name="remarks"
                value={formData.remarks}
                onChange={handleChange}
              ></textarea>
              {/* <span className="err">{errors.remarks}</span> */}
            </div>

            {/* <div className="input-group">
              <label>Status</label>
              <select
                name="status"
                value={formData.status}
                onChange={handleChange}
              >
              <option value="">Select</option>
              <option value="submitted">submitted</option>
              <option value="notsubmitted">notsubmitted</option>
              </select>
              <span className="err">{errors.status}</span>
            </div> */}

            <div className="input-group">
              <label>Attach Link<span className="required"></span></label>
              <input
                name="documents_link"
                value={formData.documents_link}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.documents_link}</span> */}
            </div>

            <div className="input-group">
              <label>Attach name</label>
              <input
                name="attachments_name"
                value={formData.attachments_name}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.attachments_name}</span> */}
            </div>

            {/* <div className="input-group">
              <label>Upload Document</label>
              <input
                type="file"
                name="attachments"
                onChange={(e) => {
                  const file = e.target.files[0];
                  setFormData({ ...formData, attachments: file });
                }}
              />
              <span className="err">{errors.attachments}</span>
            </div> */}
            <div className="input-group">
              <label>Edited By</label>
              <input
                type="text"
                name="edited_by"
                value={
                  formData.edited_by !== ""
                    ? formData.edited_by
                    : localStorage.getItem("full_name") || ""
                }
                onChange={handleChange}
              />
              {/* <span className="err">{errors.edited_by || ""}</span> */}
            </div>

            <div className="input-group">
              <label>Edited Date&Time</label>
              <input
                type="datetime-local"
                name="edited_datetime"
                value={formData.edited_datetime}
                onChange={handleChange}
              />
              {/* <span className="err">{errors.edited_datetime}</span> */}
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

export default EditBid;
