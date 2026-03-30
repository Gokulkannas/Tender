import React, { useState, useEffect, useRef } from "react";
import "./AllBid.css";
import { FaEye, FaEdit } from "react-icons/fa";
import { FaCalendarAlt } from "react-icons/fa";
import { FaPrint } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import SearchBar from "../components/SearchBar";
import Filter from "../components/Filter";
import { useNavigate } from "react-router-dom";
import config from "../constants/config";

const ArchiveBid = () => {
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All filter");
  const [tableData, setTableData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [showRemarksPopup, setShowRemarksPopup] = useState(false);
  const [remarksInput, setRemarksInput] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [pendingBidId, setPendingBidId] = useState(null);
  const [pendingTenderId, setPendingTenderId] = useState(null);

  const popupRef = useRef(null);


  // FETCH ARCHIVE BIDS
  useEffect(() => {
    const fetchArchiveBids = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(
          `${config.apiBaseURL}/api/archive-bid/`,
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Token ${token}`,
            },
          }
        );

        if (!response.ok) {
          console.log("Failed to fetch");
          return;
        }

        const data = await response.json();
        setTableData(data);
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchArchiveBids();
  }, []);

  const handleMoveToActive = async () => {
    if (!remarksInput.trim()) {
      setRemarksError("Remarks are mandatory.");
      return;
    }

    const bidId = pendingBidId;

    //  INSTANT UI UPDATE (remove row)
    setTableData((prev) => prev.filter((b) => b.id !== bidId));

    // close popup immediately
    setShowRemarksPopup(false);
    setRemarksInput("");
    setRemarksError("");
    setPendingBidId(null);
    setPendingTenderId(null);

    // 🔁 BACKEND SYNC (no UI wait)
    try {
      const token = localStorage.getItem("token");

      await fetch(
        `${config.apiBaseURL}/api/edit/${bidId}/update/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify({
            doability: true,
            status: "active",
            remarks1: remarksInput,
          }),
        }
      );
    } catch (error) {
      console.error("Update failed:", error);
      // (optional) rollback logic here
    }
  };


  // FILTER LOGIC
  const filteredData = React.useMemo(() => {
    const qLower = searchQuery.toLowerCase();
    const qParts = qLower.split(/[-/]/).filter(Boolean);

    const matchesDate = (value) => {
      if (!value) return false;

      const val = String(value).toLowerCase();

      // Normal match
      if (val.includes(qLower)) return true;

      // Partial date match
      const valParts = val.split(/[-/]/).filter(Boolean);

      return qParts.every((p) => valParts.some((vp) => vp.includes(p)));
    };

    return tableData.filter((item) => {
      // -------------------------
      // 1) SEARCH QUERY FILTER
      // -------------------------
      if (searchQuery) {
        if (filterType === "All filter") {
          const ok = Object.values(item).some(
            (v) =>
              String(v).toLowerCase().includes(qLower) || matchesDate(v)
          );
          if (!ok) return false;
        } else {
          const filterKeyMap = {
            State: "state",
            "Tender Id": "tender_id",
            "Published Date": "published_date",
            Category: "category",
            "Tendering Authority": "tender_authority",
            Status: "status",
            Remarks: "remarks",
            Qty: "qty",
            "Submission Deadline": "submission_deadline",
          };

          const key = filterKeyMap[filterType];

          if (key) {
            const val = item[key];
            const ok =
              String(val).toLowerCase().includes(qLower) ||
              matchesDate(val);

            if (!ok) return false;
          }
        }
      }

      // -------------------------
      // 2) DATE RANGE FILTER
      // -------------------------
      if (fromDate && toDate) {
        const pub = new Date(item.published_date);
        const from = new Date(fromDate);
        const to = new Date(toDate);

        if (pub < from || pub > to) return false;
      }

      return true;
    });
  }, [tableData, searchQuery, fromDate, toDate]);

  // SORT
  const handleSort = (key) => {
    let direction = "asc";

    if (sortConfig.key === key && sortConfig.direction === "asc") {
      direction = "desc";
    }

    const sorted = [...tableData].sort((a, b) => {
      if (a[key] < b[key]) return direction === "asc" ? -1 : 1;
      if (a[key] > b[key]) return direction === "asc" ? 1 : -1;
      return 0;
    });

    setTableData(sorted);
    setSortConfig({ key, direction });
  };

  const handleExportExcel = () => {
    if (!filteredData.length) {
      alert("No data available to export!");
      return;
    }

    const rows = filteredData.map((row) => ({
      "Tender ID": row.tender_id,
      Category: row.category,
      "Published Date": row.published_date,
      "Tendering Authority": row.tender_authority,
      Qty: row.qty,
      State: row.state,
      "Submission Deadline": row.submission_deadline,
      Status: row.status,
      Remarks: row.remarks,
    }));

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [
        Object.keys(rows[0]).join(","), // headers
        ...rows.map((row) => Object.values(row).join(",")), // data rows
      ].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "Archive-bids-Report.csv");
    document.body.appendChild(link);
    link.click();
  };

  useEffect(() => {
    const handleOutsideClick = (e) => {
      if (popupRef.current && !popupRef.current.contains(e.target)) {
        setShowDateFilter(false);
      }
    };

    if (showDateFilter) {
      document.addEventListener("mousedown", handleOutsideClick);
    }

    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, [showDateFilter]);

  useEffect(() => {
    setTableData((prev) =>
      prev.map((item) => ({
        ...item,
        doabilitySelected: true,
        doability: false,
      }))
    );
  }, []);


  return (
    <div className="allbid-layout">
      <Topbar />

      <div className="allbid-right">
        <Sidebar />

        <div className="allbid-container">
          <div className="allbid-header">
            <h2>Archive Bids</h2>

            <div className="allbid-actions">
              <SearchBar
                placeholder="Search anything"
                onChange={(e) => setSearchQuery(e.target.value)}
              />

              <Filter onSelect={(val) => setFilterType(val)} />

              {/* --- CALENDAR FILTER BUTTON --- */}
              <button
                className="calendar-btn"
                onClick={() => setShowDateFilter(true)}
              >
                <FaCalendarAlt size={18} />
              </button>

              {/* --- PRINT BUTTON --- */}
              <button className="print-btn" onClick={handleExportExcel}>
                <FaPrint size={18} />
              </button>
            </div>
          </div>

          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th
                    onClick={() => handleSort("sno")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    S.no
                  </th>
                  <th
                    onClick={() => handleSort("tender_id")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Tender Id
                  </th>
                  <th
                    onClick={() => handleSort("category")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Category
                  </th>
                  <th
                    onClick={() => handleSort("published_date")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Published Date
                  </th>
                  <th
                    onClick={() => handleSort("tender_authority")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Tendering Authority
                  </th>
                  <th
                    onClick={() => handleSort("qty")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Qty
                  </th>
                  <th
                    onClick={() => handleSort("state")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    State
                  </th>
                  <th
                    onClick={() => handleSort("submission_deadline")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Submission Deadline
                  </th>
                  <th
                    onClick={() => handleSort("status")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Status
                  </th>
                  <th>Doability</th>
                  <th>Remarks</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.map((item, index) => (
                  <tr key={index}>
                    <td>{item.sno}</td>
                    <td>{item.tender_id}</td>
                    <td>{item.category}</td>
                    <td>
                      {item.published_date
                        ? new Date(item.published_date).toLocaleDateString()
                        : ""}
                    </td>
                    <td>{item.tender_authority}</td>
                    <td>{item.qty}</td>
                    <td>{item.state}</td>
                    <td>
                      {item.submission_deadline
                        ? new Date(item.submission_deadline).toLocaleString()
                        : ""}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${item.status === "Active"
                          ? "status-active"
                          : "status-archive"
                          }`}
                      >
                        {item.status}
                      </span>
                    </td>

                    <td className="doability-cell">
                      {item.doabilitySelected ? (
                        <button
                          className={`doability-badge ${item.doability ? "green" : "red"}`}
                          disabled
                        >
                          {item.doability ? "YES" : "NO"}
                        </button>
                      ) : (
                        <select
                          className="doability-select"
                          defaultValue=""
                          onChange={(e) => {
                            if (e.target.value !== "YES") return;

                            // 1️⃣ show GREEN badge instantly
                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].doability = true;        // YES
                              next[index].doabilitySelected = true;
                              return next;
                            });

                            // 2️⃣ open remarks popup
                            setPendingBidId(item.id);
                            setPendingTenderId(item.tender_id);
                            setShowRemarksPopup(true);
                          }}
                        >
                          <option value="">--Select--</option>
                          <option value="YES">Move to Active</option>
                        </select>
                      )}
                    </td>


                    <td className="remarks-col" title={item.remarks1}>
                      <span className="remarks-text">{item.remarks1}</span>
                    </td>

                    <td className="action-col">
                      <FaEdit
                        onClick={() => navigate(`/edit-bid/${item.id}`)}
                        className="action-icon"
                      />
                      <FaEye
                        className="action-icon"
                        onClick={() => navigate(`/view-bid/${item.id}`)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredData.length === 0 && (
              <p style={{ textAlign: "center", padding: 20 }}>
                If patience is the key to even a sieve of water, then it will
                endure until it freezes.{" "}
              </p>
            )}

            {/* REMARKS POPUP */}
            {showRemarksPopup && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h3>Add Remarks (Required)</h3>
                    <span
                      className="keyword-close-icon"
                      style={{ cursor: "pointer" }}
                      onClick={() => setShowRemarksPopup(false)}
                    >
                      ✕
                    </span>
                  </div>

                  <h6>{pendingTenderId}</h6>

                  <textarea
                    className="keyword-textarea"
                    value={remarksInput}
                    onChange={(e) => {
                      setRemarksInput(e.target.value);
                      if (e.target.value.trim()) setRemarksError("");
                    }}
                    placeholder="Enter remarks..."
                  />

                  {remarksError && (
                    <p style={{ color: "red", marginTop: "4px" }}>{remarksError}</p>
                  )}

                  <div className="popup-actions">
                    <button className="save-btn" onClick={handleMoveToActive}>
                      Save
                    </button>
                  </div>
                </div>
              </div>
            )}


            {/* DATE FILTER */}
            {showDateFilter && (
              <div className="popup-overlay">
                <div className="popup-box" ref={popupRef}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h3>Filter by Published Date</h3>
                    <span
                      className="keyword-close-icon"
                      onClick={() => {
                        setShowDateFilter(false)
                      }}
                    >
                      ✕
                    </span>
                  </div>

                  <div className="date-range-container">
                    <label>From</label>
                    <input
                      type="date"
                      value={fromDate}
                      onChange={(e) => setFromDate(e.target.value)}
                      className="date-input"
                    />

                    <label>To</label>
                    <input
                      type="date"
                      value={toDate}
                      onChange={(e) => setToDate(e.target.value)}
                      className="date-input"
                    />
                  </div>

                  {/* OPTIONAL clear */}
                  {/* <button
                    className="clear-btn"
                    onClick={() => {
                      setFromDate("");
                      setToDate("");
                      setShowDateFilter(false);
                    }}
                  >
                    Clear
                  </button> */}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArchiveBid;
