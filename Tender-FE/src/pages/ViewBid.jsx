import React, { useState, useEffect } from "react";
import "./ViewBid.css";
import { FaPrint } from "react-icons/fa";
import { useNavigate, useParams } from "react-router-dom";
import config from "../constants/config";

const ViewBid = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // GET ID FROM URL

  const [bid, setBid] = useState([]);
  const [showPopup, setShowPopup] = useState(false);

  useEffect(() => {
    const fetchBid = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${config.apiBaseURL}/api/view/${id}/`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
        });

        if (!response.ok) {
          console.log("Failed to fetch");
          return;
        }

        const data = await response.json();
        setBid(data);
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchBid();
  }, [id]);

  if (!bid) return <p>Loading...</p>;

  return (
    <div className="viewbid-container">
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          justifyContent: "space-between",
          gap: "60px",
        }}
      >
        <button className="viewback-btn" onClick={() => navigate(-1)}>
          &lt; Back
        </button>

        {/* Print Button */}
        <button className="print-btn" onClick={() => window.print()}>
          <FaPrint size={18} />
        </button>
      </div>

      <div className="view-header">
        <h2 className="tender-id">{bid.tender_id}</h2>
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-evenly",
            gap: "20px",
          }}
        >
          <h3>
            <i>Last Modified : </i> {bid.edited_by}
          </h3>
          <h3 style={{ marginLeft: "10px" }}>
            {bid.edited_datetime
              ? new Date(bid.edited_datetime).toLocaleString()
              : ""}
          </h3>

          {/* STATUS BADGE HERE */}
          <span
            className={`status-badge ${
              bid.status === "submitted" ? "status-green" : "status-red"
            }`}
          >
            {bid.status}
          </span>
        </div>
      </div>

      {/* ITEM DESCRIPTION */}
      <section className="vb-section">
        <h3>Item Description</h3>
        <p className="vb-desc">{bid.item_description}</p>

        <table className="vb-table">
          <thead>
            <tr>
              <th>Published Date</th>
              <th>Category</th>
              <th>Tendering Authority</th>
              <th>Quantity</th>
              <th>State</th>
              <th>Location</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>
                {bid.published_date
                  ? new Date(bid.published_date).toLocaleDateString()
                  : ""}
              </td>
              <td>{bid.category}</td>
              <td>{bid.tender_authority}</td>
              <td>{bid.qty}</td>
              <td>{bid.state}</td>
              <td>{bid.location}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* FINANCIALS */}
      <section className="vb-section">
        <h3>Financials</h3>

        <table className="vb-table">
          <thead>
            <tr>
              <th>Estimated Value</th>
              <th>Turnover Criteria</th>
              <th>EMD Fee</th>
              <th>EMD Exemption</th>
              <th>Tender Fee</th>
              <th>Tender Fee Exemption</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{bid.estimated_value}</td>
              <td>{bid.turnover_criteria}</td>
              <td>{bid.emd_fee}</td>
              <td>{bid.emd_exemption}</td>
              <td>{bid.tender_fee}</td>
              <td>{bid.tender_fee_exemption}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* PREBID */}
      <section className="vb-section">
        <h3>Prebid</h3>

        <table className="vb-table">
          <thead>
            <tr>
              <th>Prebid Mandatory</th>
              <th>Submission Deadline</th>
              <th>Prebid Meeting</th>
              <th>RA Enable</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{bid.prebid_mandatory ? "Yes" : "No"}</td>
              <td>
                {bid.submission_deadline
                  ? new Date(bid.submission_deadline).toLocaleString()
                  : ""}
              </td>
              <td>
                {bid.prebid_datetime
                  ? new Date(bid.prebid_datetime).toLocaleDateString()
                  : ""}
              </td>
              <td>{bid.ra_enabled}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* CORRIGENDUM */}
      <section className="vb-section">
        <h3>Corrigendum</h3>

        <table className="vb-table">
          <thead>
            <tr>
              <th>Corrigendum</th>
              <th>Corrigendum Date</th>
              <th>Doability</th>
              <th>Reasons</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{bid.corrigendum}</td>
              <td>
                {bid.corrigendum_date
                  ? new Date(bid.corrigendum_date).toLocaleDateString()
                  : ""}
              </td>
              <td>{bid.doability ? "YES" : "NO"}</td>
              <td>{bid.remarks}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* CORRIGENDUM */}
      <section className="vb-section">
        <h3>Tender Budget </h3>

        <table className="vb-table">
          <thead>
            <tr>
              <th>RA no</th>
              <th>Date of Submission</th>
              <th>Tender Budget</th>
              <th>Clarification</th>
              <th>L1 Qualifer Name</th>
              <th>L1 Quoted Price</th>
              <th>Quoted Price</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{bid.ra_no}</td>
              <td>
                {bid.date_of_submission
                  ? new Date(bid.date_of_submission).toLocaleDateString()
                  : ""}
              </td>
              <td>{bid.tender_budget}</td>
              <td>{bid.clarification}</td>
              <td>{bid.l1_qualifier}</td>
              <td>{bid.l1_quoted_price}</td>
              <td>{bid.quoted_price}</td>
            </tr>
          </tbody>
        </table>
      </section>

       {/* Remarks */}
      <section className="vb-section">
        <h3>Remarks Tracker</h3>

        <table className="vb-table">
          <thead>
            <tr>
              <th>Doability (Yes/No)</th>
              <th>Technical Doability(YES/NO)</th>
              <th>Submitted/Not Submitted Remarks</th>
            </tr>
          </thead>

          <tbody>
            <tr>
              <td>{bid.remarks1}</td>
              <td>{bid.remarks2}</td>
              <td>{bid.remarks3}</td>
            </tr>
          </tbody>
        </table>
      </section>

      {/* DOCUMENTS */}
      <section className="vb-section">
        <h3>Documents & Links</h3>

        <button
          className="view-template-btn"
          onClick={() => setShowPopup(true)}
        >
          View Documents
        </button>
      </section>

     

      {/* POPUP */}
      {showPopup && (
        <div className="popup-overlay" onClick={() => setShowPopup(false)}>
          <div className="popup" onClick={(e) => e.stopPropagation()}>
            <h3>Attached Files</h3>
            <ul>
              {/* <li>{bid.attachments}</li> */}
              <li>
                <a
                  href={bid.documents_link}
                  target="_blank"
                  rel="noopener noreferrer"
                  style={{ textDecoration: "underline" }}
                >
                  {bid.attachments_name || "View Document"}
                </a>
              </li>
            </ul>
            <button className="close-btn" onClick={() => setShowPopup(false)}>
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ViewBid;
