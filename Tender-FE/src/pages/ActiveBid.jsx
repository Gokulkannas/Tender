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

const ActiveBid = () => {
  const navigate = useNavigate();

  const role = localStorage.getItem("role");
  console.log("Logged-in role:", role);


  const [searchQuery, setSearchQuery] = useState("");
  // STATUS POPUP STATES
  const [remarks, setRemarks] = useState("");
  const [showpopup, setShowpopup] = useState(false);
  const [filterType, setFilterType] = useState("All filter");
  const [tableData, setTableData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const popupRef = useRef(null);
  const [pendingStatus, setPendingStatus] = useState("");
  // TECHNICAL DOABILITY POPUP STATES
  const [showTechPopup, setShowTechPopup] = useState(null); // index of row
  const [techRemarks, setTechRemarks] = useState("");
  const [pendingTechValue, setPendingTechValue] = useState(""); // store YES/NO/Beyond etc

  // FETCH ACTIVE BIDS
  useEffect(() => {
    const fetchActiveBids = async () => {
      try {
        const token = localStorage.getItem("token");

        const response = await fetch(`${config.apiBaseURL}/api/active-bid/`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
        });

        if (!response.ok) return;

        const data = await response.json();

        const activeOnly = data.filter(
          (bid) => bid.status !== "submitted" && bid.status !== "notsubmitted"
        );

        setTableData(
          activeOnly.map((item) => ({
            ...item,
            techSelected: item.technically_doable !== null,
            doabilitySelected: item.doability !== null,
            statusSelected:
              item.status === "submitted" || item.status === "notsubmitted",
          }))
        );
      } catch (error) {
        console.error("Error:", error);
      }
    };

    fetchActiveBids();
  }, []);

  const handleStatusUpdate = async (id, value, remarks) => {
    try {
      const token = localStorage.getItem("token");

      const payload = {
        status: value === "submitted" ? "submitted" : "notsubmitted",
        remarks3: remarks,
      };

      const response = await fetch(
        `${config.apiBaseURL}/api/edit/${id}/update/`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      const result = await response.json();
      console.log("Updated:", result);

      if (!response.ok) {
        console.log("PATCH failed");
      }
    } catch (err) {
      console.error("Error:", err);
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
            Remarks: "remarks1",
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
      Remarks: row.remarks1,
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
    link.setAttribute("download", "Active-bids.csv");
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

  const getTechPayloadFromValue = (value) => {
    switch (value) {
      case "YES":
        return {
          technically_doable: true,
          doability: true,
          status: "",
        };

      // case "NO":
      //   return {
      //     technically_doable: false,
      //     doability: false,
      //     status: "Technically not doable",
      //   };

      case "BEYOND":
        return {
          // technically_doable: false,
          doability: false,
          status: "Beyond Deadline",
        };

      case "SUBMISSION":
        return {
          // technically_doable: false,
          doability: false,
          status: "Submission Constraints",
        };

      case "NOREL":
        return {
          // technically_doable: false,
          doability: false,
          status: "Not Relevant",
        };

      case "TECH":
        return {
          technically_doable: false,
          doability: false,
          status: "Technically not Feasible",
        };

      default:
        return null;
    }
  };

  return (
    <div className="allbid-layout">
      <Topbar />

      <div className="allbid-right">
        <Sidebar />

        <div className="allbid-container">
          <div className="allbid-header">
            <h2>Active Bids</h2>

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

                  {/* DOABILITY REMOVED */}

                  <th
                    onClick={() => handleSort("submission_deadline")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Submission Deadline
                  </th>
                  {/* <th onClick={() => handleSort("edited_by")}>Edited by</th>
                  <th onClick={() => handleSort("edited_datetime")}>
                    Edited Date
                  </th> */}

                  <th>Technically Doable</th>

                  {/* <th>Doability</th> */}

                  <th
                    onClick={() => handleSort("status")}
                    style={{ border: "none", cursor: "default" }}
                  >
                    Status
                  </th>
                  {/* <th>Doability</th> */}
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
                    {/* removed table head */}
                    {/* <td>{item.edited_by}</td>
                    <td>{item.edited_datetime}</td> */}

                    {/* Technically Doable */}

                    <td className="tech-cell">
                      {item.techSelected ? (
                        // ===== BADGE VIEW =====
                        <button
                          type="button"
                          className={`tech-badge ${item.technically_doable ? "green" : "red"
                            }`}
                          onClick={() =>
                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].techSelected = false; // reopen dropdown
                              return next;
                            })
                          }
                        >
                          {item.technically_doable ? "YES" : "NO"}
                        </button>
                      ) : (
                        // ===== DROPDOWN VIEW =====
                        <select
                          className={`doability-select ${item.technically_doable === true ? "tech-yes" : ""
                            }`}
                          value={
                            item.technically_doable === true
                              ? "YES"
                              : item.technically_doable === false
                                ? "NO"
                                : ""
                          }
                          onChange={(e) => {
                            const value = e.target.value; // YES / NO / BEYOND / ...
                            setPendingTechValue(value); // store selected value
                            setShowTechPopup(index); // open remarks popup
                          }}
                        >
                          <option value="" disabled>
                            --SELECT--
                          </option>
                          <option value="YES">YES</option>
                          {/* <option value="NO">NO</option> */}
                          <option value="BEYOND">Beyond Deadline</option>
                          <option value="SUBMISSION">
                            Submission Constraints
                          </option>
                          {/* <option value="NOREL">Not Relevant</option> */}
                          <option value="TECH">Technically not Feasible</option>
                        </select>
                      )}

                      {/* TECHNICAL REMARKS POPUP */}
                      {showTechPopup === index && (
                        <div className="remarks-popup">
                          <div className="remarks-box">
                            <h4>Enter Technical Remarks</h4>
                            <h5 style={{color:"#6d0000ff"}}>You have selected {pendingTechValue}</h5>
                            <textarea
                              value={techRemarks}
                              onChange={(e) => setTechRemarks(e.target.value)}
                              placeholder="Type remarks..."
                            />
                            <div className="popup-actions">
                              <button
                                onClick={async () => {
                                  // Prepare payload for PATCH
                                  const payload =
                                    getTechPayloadFromValue(pendingTechValue);
                                  if (!payload) return;

                                  payload.remarks2 = techRemarks; // save in remarks2

                                  const token = localStorage.getItem("token");
                                  await fetch(
                                    `${config.apiBaseURL}/api/edit/${item.id}/update/`,
                                    {
                                      method: "PATCH",
                                      headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Token ${token}`,
                                      },
                                      body: JSON.stringify(payload),
                                    }
                                  );

                                  setTableData((prev) => {
                                    const next = [...prev];
                                    next[index] = {
                                      ...next[index],
                                      ...payload,
                                      techSelected: true,
                                      doabilitySelected: true,
                                    };
                                    return next;
                                  });

                                  // Close popup and clear remarks
                                  setShowTechPopup(null);
                                  setTechRemarks("");

                                  // Remove row if technically not doable
                                  if (payload.technically_doable === false) {
                                    setTableData((prev) =>
                                      prev.filter((row) => row.id !== item.id)
                                    );
                                  }
                                }}
                                className="save-btn"
                              >
                                Save
                              </button>
                              <button
                                onClick={() => {
                                  setShowTechPopup(null);
                                  setTechRemarks("");
                                }}
                                className="cancel-btn"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </td>

                    {/* Doability  */}

                    {/* <td className="doability-cell">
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
                          className={`doability-badge ${
                            item.doability === true ? "green" : "red"
                          }`}
                          style={{ border: "none", cursor: "pointer" }}
                        >
                          {item.doability ? "YES" : "NO"}
                        </button>
                      ) : (
                        <select
                          className="doability-select"
                          value={
                            item.doability === true
                              ? "YES"
                              : item.doability === false
                              ? "NO"
                              : ""
                          }
                          onChange={async (e) => {
                            const value = e.target.value === "YES";
                            const token = localStorage.getItem("token");

                            const payload = {
                              doability: value,
                              status: value ? item.status : "Not Doable",
                            };

                            await fetch(
                              `${config.apiBaseURL}/api/edit/${item.id}/update/`,
                              {
                                method: "PATCH",
                                headers: {
                                  "Content-Type": "application/json",
                                  Authorization: `Token ${token}`,
                                },
                                body: JSON.stringify(payload),
                              }
                            );

                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].doability = value;
                              next[index].status = payload.status;
                              next[index].doabilitySelected = true;
                              return next;
                            });

                            if (!value) {
                              setTableData((prev) =>
                                prev.filter((row) => row.id !== item.id)
                              );
                            }
                          }}
                        >
                          <option value="">--Select--</option>
                          <option value="YES">YES</option>
                          <option value="NO">NO</option>
                        </select>
                      )}
                    </td> */}

                    {/* // --- STATUS + REMARKS POPUP CELL --- */}
                    <td className="status-cell">
                      {item.statusSelected ? (
                        // ------ BADGE AFTER SELECTION ------
                        <button
                          type="button"
                          onClick={() =>
                            setTableData((prev) => {
                              const next = [...prev];
                              next[index].statusSelected = false; // show dropdown again
                              return next;
                            })
                          }
                          className={`status-badge ${item.status === "submitted" ? "green" : "red"
                            }`}
                        >
                          {item.status === "submitted"
                            ? "Submitted"
                            : item.status === "notsubmitted"
                              ? "Not Submitted"
                              : "None"}
                        </button>
                      ) : (
                        // ------ DROPDOWN BEFORE SELECTION ------
                        <select
                          value={item.status || ""}
                          onChange={(e) => {
                            setPendingStatus(e.target.value); //  capture value
                            setShowpopup(index); // open popup
                          }}
                          className="doability-select"
                        >
                          <option value="">-- Select --</option>
                          <option value="submitted">Submitted</option>
                          <option value="notsubmitted">Not Submitted</option>
                        </select>
                      )}

                      {/* Doability Popup */}
                      {/* {showDoabilityPopup && (
                        <div className="remarks-popup">
                          <div className="remarks-box">
                            <h4>Provide Reason</h4>

                            <textarea
                              value={doabilityRemarks}
                              onChange={(e) =>
                                setDoabilityRemarks(e.target.value)
                              }
                              placeholder="Enter reason..."
                            />

                            <div className="popup-actions">
                              <button
                                className="save-btn"
                                onClick={async () => {
                                  const payload = getPayloadFromValue(
                                    pendingDoabilityValue
                                  );

                                  if (!payload) return;

                                  const token = localStorage.getItem("token");

                                  await fetch(
                                    `${config.apiBaseURL}/api/bids/doability-update/${pendingBidId}/`,
                                    {
                                      method: "PATCH",
                                      headers: {
                                        "Content-Type": "application/json",
                                        Authorization: `Token ${token}`,
                                      },
                                      body: JSON.stringify({
                                        ...payload,
                                        remarks: remarks,
                                      }),
                                    }
                                  );

                                  // Remove row from Active Bids when NO selected
                                  if (payload.doability === false) {
                                    setTableData((prev) =>
                                      prev.filter(
                                        (row) => row.id !== pendingBidId
                                      )
                                    );
                                  }

                                  setShowDoabilityPopup(false);
                                  setDoabilityRemarks("");
                                }}
                              >
                                Save
                              </button>

                              <button
                                className="cancel-btn"
                                onClick={() => {
                                  setShowDoabilityPopup(false);
                                  setDoabilityRemarks("");
                                }}
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )} */}

                      {/* ------- POPUP FOR REMARKS -------- */}
                      {showpopup === index && (
                        <div className="remarks-popup">
                          <div className="remarks-box">
                            <h4>Enter Remarks</h4>

                            <textarea
                              value={remarks}
                              onChange={(e) => setRemarks(e.target.value)}
                              placeholder="Type remarks..."
                            />

                            <div className="popup-actions">
                              <button
                                onClick={async () => {
                                  // const newValue = item.status
                                  //   ? "notsubmitted"
                                  //   : "submitted";

                                  await handleStatusUpdate(
                                    item.id,
                                    pendingStatus,
                                    remarks
                                  );

                                  // REMOVE ROW AFTER UPDATE
                                  setTableData((prev) =>
                                    prev.filter((_, i) => i !== index)
                                  );

                                  setShowpopup(null);
                                }}
                                className="save-btn"
                              >
                                Save
                              </button>

                              <button
                                onClick={() => {
                                  setShowpopup(null);
                                  setRemarks("");
                                }}
                                className="cancel-btn"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </td>

                    {/* DOABILITY REMOVED */}
                    {/* <td className="doability-badge.green">
                      {item.doability ? "Yes" : ""}
                    </td> */}

                    <td className="remarks-col" title={item.remarks1}>
                      <span className="remarks-text">{item.remarks1}</span>
                    </td>

                    <td className="action-col">
                      {((role === "ADMIN" || role === "SUPERADMIN")) && (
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
                No Active bids.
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
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveBid;
