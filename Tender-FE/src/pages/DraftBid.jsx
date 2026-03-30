import React, { useState, useEffect } from "react";
import "./AllBid.css"; // same styling reused
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import SearchBar from "../components/SearchBar";
import Filter from "../components/Filter";
import { useNavigate } from "react-router-dom";
import config from "../constants/config";

const DraftBid = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All filter");
  const [tableData, setTableData] = useState([]);

  useEffect(() => {
    fetchDrafts();
  }, []);

  const fetchDrafts = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${config.apiBaseURL}/api/draft/list/`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      });

      if (!response.ok) {
        console.log("Failed to fetch drafts");
        return;
      }

      const data = await response.json();
      setTableData(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // DELETE DRAFT
  const deleteDraft = async (id) => {
    const confirmed = window.confirm("Delete this draft?");
    if (!confirmed) return;

    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${config.apiBaseURL}/api/draft/${id}/delete/`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (response.ok) {
        fetchDrafts();
      } else {
        console.log("Delete failed");
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // SEARCH + FILTER
  const filteredData = tableData.filter((item) => {
    const q = searchQuery.toLowerCase();
    if (!q) return true;

    const keys = {
      State: "state",
      "Tender Id": "tender_id",
      "Published Date": "published_date",
      Category: "category",
      "Tendering Authority": "tender_authority",
      Qty: "qty",
      "Submission Deadline": "submission_deadline",
      Remarks: "remarks",
    };

    if (filterType === "All filter") {
      return Object.values(item).some((v) =>
        String(v).toLowerCase().includes(q)
      );
    }

    return String(item[keys[filterType]]).toLowerCase().includes(q);
  });

  return (
    <div className="allbid-layout">
      <Topbar />

      <div className="allbid-right">
        <Sidebar />

        <div className="allbid-container">
          <div className="allbid-header">
            <h2>Draft Bids</h2>

            <div className="allbid-actions">
              <SearchBar
                placeholder="Search draft bids"
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <Filter onSelect={(val) => setFilterType(val)} />

              {/* <button
                onClick={() => navigate("/create-bid")}
                className="create-btn"
              >
                Create New
              </button> */}
            </div>
          </div>

          {/* TABLE */}
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>S.no</th>
                  <th>Tender Id</th>
                  <th>Category</th>
                  <th>Published Date</th>
                  <th>Tender Authority</th>
                  <th>Qty</th>
                  <th>State</th>
                  {/* <th>Submission Deadline</th> */}
                  {/* <th>Remarks</th> */}
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.map((item, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>

                    <td>{item.tender_id }</td>

                    <td>{item.category}</td>

                    <td>
                      {item.published_date
                        ? new Date(item.published_date).toLocaleDateString()
                        : ""}
                    </td>

                    <td>{item.tender_authority}</td>

                    <td>{item.qty}</td>

                    <td>{item.state}</td>
                   {/* 
                    <td>
                      {item.submission_deadline
                        ? new Date(item.submission_deadline).toLocaleString()
                        : ""}
                    </td> */}

                    {/* <td>{item.remarks || ""}</td> */}

                    {/* ACTION */}
                    <td className="action-col">
                      <FaEdit
                        onClick={() => navigate(`/draft-edit/${item.id}`)}
                        className="action-icon"
                      />

                      <FaEye
                        onClick={() => navigate(`/view-bid/${item.id}`)}
                        className="action-icon"
                      />

                      <FaTrash
                        onClick={() => deleteDraft(item.id)}
                        className="action-icon delete-icon"
                        style={{ color: "#790000ff" }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredData.length === 0 && (
              <p style={{ textAlign: "center", padding: 20 }}>
                No drafts available.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DraftBid;
