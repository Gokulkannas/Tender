import React, { useState, useEffect, useRef } from "react";
import "./AllBid.css";
import { FaEye, FaEdit } from "react-icons/fa";
import { FaSort, FaSortUp, FaSortDown } from "react-icons/fa";
import { FaCalendarAlt } from "react-icons/fa";
import { FaPrint } from "react-icons/fa";

import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import SearchBar from "../components/SearchBar";
import Filter from "../components/Filter";
import { Navigate, useNavigate } from "react-router-dom";
import config from "../constants/config";

const AllBid = () => {
  const navigate = useNavigate();


  const role = localStorage.getItem("role");
  console.log("Logged-in role:", role);

  const [searchQuery, setSearchQuery] = useState("");
  const [filterType, setFilterType] = useState("All filter");
  const [showRemarksPopup, setShowRemarksPopup] = useState(false);
  const [pendingDoabilityValue, setPendingDoabilityValue] = useState("");
  const [pendingBidId, setPendingBidId] = useState(null);
  const [pendingTenderId, setPendingTenderId] = useState(null);
  const [remarksInput, setRemarksInput] = useState("");
  const [remarksError, setRemarksError] = useState("");
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const popupRef = useRef(null);


  // const initialData = [
  //   {
  //     sno: 1,
  //     tenderId: "GEM/2025/B/6687212",
  //     published: "20/08/2025",
  //     authority: "Indian Army",
  //     qty: 10,
  //     state: "Haryana",
  //     doability: "",
  //     remarks:
  //       "accepted in technical evaluation, bid contract not result found.",
  //     subDate: "08/11/2025 10:00AM",
  //     editedBy: "Tharun",
  //     editedDate: "10/11/2025 10:00AM",
  //     status: "Active",
  //   },
  //   {
  //     sno: 2,
  //     tenderId: "GEM/2025/B/6687213",
  //     published: "20/08/2025",
  //     authority: "Indian Army",
  //     qty: 25,
  //     state: "Gujarat",
  //     doability: "",
  //     remarks:
  //       "accepted in technical evaluation, bid contract not result found.",
  //     subDate: "08/11/2025 10:00AM",
  //     editedBy: "Dravid",
  //     editedDate: "08/11/2025 10:00AM",
  //     status: "Archive",
  //   },
  //   {
  //     sno: 3,
  //     tenderId: "GEM/2025/B/6687214",
  //     published: "20/08/2025",
  //     authority: "Indian Army",
  //     qty: 30,
  //     state: "Maharashtra",
  //     doability: "",
  //     remarks:
  //       "accepted in technical evaluation, bid contract not result found.",
  //     subDate: "04/11/2025 10:00AM",
  //     editedBy: "Mukesh",
  //     editedDate: "08/11/2025 10:00AM",
  //     status: "Archive",
  //   },
  // ];

  const [tableData, setTableData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });

  const [bidUpdate, setBidUpdate] = useState({});

  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(`${config.apiBaseURL}/api/all-bids/`, {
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
      setTableData(data);
    } catch (error) {
      console.error("Error:", error);
    }
  };

  const patchBids = async (bidUpdate) => {
    try {
      const token = localStorage.getItem("token");

      const response = await fetch(
        `${config.apiBaseURL}/api/edit/${bidUpdate.id}/update/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(bidUpdate),
        }
      );

      if (!response.ok) {
        console.log("Failed to patch");
        return;
      }
    } catch (error) {
      console.error("Error:", error);
    }
  };

  // Filter function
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
            (v) => String(v).toLowerCase().includes(qLower) || matchesDate(v)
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
              String(val).toLowerCase().includes(qLower) || matchesDate(val);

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

  // --- SORT ---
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

  // --- DOABILITY CHANGE ---
  const handleDoability = (index, value) => {
    setTableData((prev) => {
      const next = [...prev];
      next[index] = {
        ...next[index],
        doability: value,
        doabilitySelected: true,
      };
      return next;
    });
  };

  const getPayloadFromValue = (value) => {
    switch (value) {
      case "YES":
        return { status: "", doability: true };

      case "NORLV":
        return { status: "not relevant", doability: false };

      case "NOTCH":
        return { status: "technically not possible", doability: false };

      default:
        return null;
    }
  };

  // check here
  const handleStatusChange = async (bidId, selectedValue) => {
    const token = localStorage.getItem("token");

    const payload = getPayloadFromValue(selectedValue);
    payload.remarks1 = remarksInput; //doability remarks

    if (!payload) {
      console.error("Invalid value");
      return;
    }

    try {
      const response = await fetch(
        `${config.apiBaseURL}/api/edit/${bidId}/update/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        console.log("Update failed");
        return;
      }

      const data = await response.json();
      console.log("Updated:", data);
      fetchBids();
    } catch (error) {
      console.error("Error:", error);
    }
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
    link.setAttribute("download", "AllBids_Report.csv");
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



  // const handlePatchBid = (id, value) => {
  //   setBidUpdate((prev) => {
  //     const next = { prev };
  //     // next[index] = {
  //     //   ...next[index],
  //     //   doability: value,
  //     //   doabilitySelected: true,
  //     // };
  //     next.id = id;
  //     next.status = value === "NORLV" ? "not_relevant" : "not_tech_possible";
  //     next.doability = value === "YES" ? true : false;
  //     return next;
  //     // console.log("")
  //   });
  //   // await async patchBids(bidUpdate);
  // };

  return (
    <div className="allbid-layout">
      {/* TOPBAR */}
      <Topbar />

      {/* RIGHT SIDE */}
      <div className="allbid-right">
        {/* SIDEBAR */}
        <Sidebar />
        {/* PAGE CONTENT */}
        <div className="allbid-container">
          <div className="allbid-header">
            <h2>All bid</h2>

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
               {(role === "ADMIN" || role === "SUPERADMIN") && (
              <button
                onClick={() => navigate("/create-bid")}
                className="create-btn"
              >
                Create Bid
              </button>
            )}
            </div>
          </div>

          {/* TABLE */}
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

                  {/* <th onClick={() => handleSort("editedBy")}>
                    Edited by
                    
                  </th> */}

                  {/* <th onClick={() => handleSort("editedatetime")}>
                    Edited Date & Time
                    
                  </th> */}

                  {/* <th
                    onClick={() => handleSort("status")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Status
                  </th> */}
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

                    {/* <td>{item.edited_by}</td>
                    <td>{item.edited_datetime}</td> */}
                    {/* <td>
                      <span
                        className={`status-badge ${
                          item.doability === false
                            ? "status-archive"
                            : item.doability === true
                            ? "status-active"
                            : "status-pending"
                        }`}
                      >
                        {item.doability === false
                          ? "Archive"
                          : item.doability === true
                          ? "Active"
                          : ""}
                      </span>
                    </td> */}

                    {/* DOABILITY */}
                    <td className="doability-cell">
                      {item.doabilitySelected ? (
                        <button
                          type="button"
                          onClick={() =>
                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].doabilitySelected = false; // show dropdown again
                              return next;
                            })
                          }
                          className={`doability-badge ${item.doability === true ? "green" : "red"
                            }`}
                          style={{ border: "none", cursor: "pointer" }}
                        >
                          {item.doability ? "YES" : "NO"}
                        </button>
                      ) : (
                        <select
                          value={
                            item.doability === true
                              ? "YES"
                              : item.status === "not relevant"
                                ? "NORLV"
                                : item.status === "technically not possible"
                                  ? "NOTCH"
                                  : ""
                          }
                          onChange={async (e) => {
                            const value = e.target.value;

                            // Instead of calling backend directly → open popup
                            setPendingDoabilityValue(value);
                            setPendingBidId(item.id);
                            setPendingTenderId(item.tender_id);
                            setShowRemarksPopup(true);

                            // backend patch call
                            // await handleStatusChange(item.id, value);

                            // update UI instantly
                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].doabilitySelected = true; // HIDE DROPDOWN

                              next[index].doability = value === "YES"; // YES = true, others = false

                              next[index].status =
                                value === "YES"
                                  ? "active"
                                  : value === "NORLV"
                                    ? "not relevant"
                                    : "technically not possible";

                              return next;
                            });
                          }}
                          className="doability-select"
                        >
                          <option value="">--Select--</option>
                          <option value="YES">YES</option>
                          <option value="NORLV">No - Not relevant</option>
                          <option value="NOTCH">
                            No - Technically not possible
                          </option>
                        </select>
                      )}
                    </td>

                    <td className="remarks-col" title={item.remarks}>
                      <span className="remarks-text">{item.remarks}</span>
                    </td>

                    <td className="action-col">
                      {(role === "ADMIN" || role === "SUPERADMIN") && (
                        <FaEdit
                          onClick={() => navigate(`/edit-bid/${item.id}`)}
                          className="action-icon"
                        />
                      )}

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
                Don't stop searching, keep searching, you will find it.
              </p>
            )}
            {showDateFilter && (
              <div className="popup-overlay">
                <div className="popup-box" ref={popupRef}>
                  <div style={{ display: "flex", justifyContent: "space-between" }}>
                    <h3>Filter by Published Date</h3>
                    <span
                      className="keyword-close-icon"
                      onClick={() => setShowDateFilter(false)}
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

            {showRemarksPopup && (
              <div className="popup-overlay">
                <div className="popup-box">
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "row",
                      justifyContent: "space-between",
                    }}
                  >
                    <h3>Add Remarks (Required)</h3>
                    <span
                      className="keyword-close-icon"
                      onClick={() => setShowRemarksPopup(false)}
                      style={{ cursor: "pointer" }}
                    >
                      ✕
                    </span>
                  </div>
                  <div>
                    <h6>{pendingTenderId}</h6>
                  </div>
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
                    <p style={{ color: "red", marginTop: "4px" }}>
                      {remarksError}
                    </p>
                  )}

                  <div className="popup-actions">
                    <button
                      className="save-btn"
                      onClick={async () => {
                        if (!remarksInput.trim()) {
                          setRemarksError("Remarks are mandatory.");
                          return;
                        }

                        // Build patch payload
                        let payload = getPayloadFromValue(
                          pendingDoabilityValue
                        );
                        payload.remarks1 = remarksInput; //doability remarks

                        // API call
                        await handleStatusChange(
                          pendingBidId,
                          pendingDoabilityValue
                        );

                        // refresh table
                        fetchBids();

                        // close popup
                        setShowRemarksPopup(false);
                        setRemarksInput("");
                        setPendingBidId(null);
                        setPendingTenderId(null);
                        setPendingDoabilityValue("");
                      }}
                    >
                      Save
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllBid;
