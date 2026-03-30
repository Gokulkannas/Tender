import React, { useEffect, useState } from "react";
import "./BidHistory.css";
import { FaEye } from "react-icons/fa";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import config from "../constants/config";
import { useNavigate } from "react-router-dom";
import SearchBar from "../components/SearchBar";

const BidHistory = () => {
  const navigate = useNavigate();
  const [tableData, setTableData] = useState([]);
  const [selectedBid, setSelectedBid] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: "", direction: "" });
  const [searchQuery, setSearchQuery] = useState("");



  // ---------------------------
  // FETCH MAIN BID LIST
  // ---------------------------
  useEffect(() => {
    fetchBids();
  }, []);

  const fetchBids = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(`${config.apiBaseURL}/api/reportbid/`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();
      setTableData(data);
    } catch (err) {
      console.error(err);
    }
  };

  // ---------------------------
  // FETCH BID EVENT LOG
  // ---------------------------
  const fetchBidHistory = async (Id) => {
    try {
      const token = localStorage.getItem("token");

      const res = await fetch(
        `${config.apiBaseURL}/api/event-log/${Id}/`,
        {
          headers: {
            Authorization: `Token ${token}`,
          },
        }
      );

      if (!res.ok) return;

      const data = await res.json();
      setHistoryData(data);
    } catch (err) {
      console.error(err);
    }
  };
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


  const handleRowClick = (bid) => {
    setSelectedBid(bid);
    fetchBidHistory(bid.id);
  };

  const filteredData = React.useMemo(() => {
    if (!searchQuery) return tableData;

    const tokens = searchQuery
      .toLowerCase()
      .split(/[, ]+/)
      .filter(Boolean);

    return tableData.filter((row) => {
      const values = Object.values(row).map((v) => {
        if (!v) return "";

        // normalize dates
        if (typeof v === "string" && v.includes("T")) {
          return new Date(v).toLocaleDateString().toLowerCase();
        }

        return String(v).toLowerCase();
      });

      // every token must match SOME field
      return tokens.every((token) =>
        values.some((val) => val.includes(token))
      );
    });
  }, [tableData, searchQuery]);

  return (
    <div className="allbid-layout">
      <Topbar />

      <div className="allbid-right">
        <Sidebar />

        <div className="allbid-container">
          {/* HEADER */}
          <div className="bid-history-header">
            <h2>Bid History</h2>
            <div style={{ width: "40%" }}>
              <SearchBar
                placeholder="Search anything..."
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>


          {/* TABLE */}
          <div className="table-wrapper">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>S.no</th>
                  <th onClick={() => handleSort("tender_id")}
                    style={{ border: "none", cursor: "pointer" }} >Tender Id</th>
                  <th onClick={() => handleSort("status")}
                    style={{ border: "none", cursor: "pointer" }} >Status</th>
                  <th onClick={() => handleSort("doability")}
                    style={{ border: "none", cursor: "pointer" }} >Doability</th>
                  <th onClick={() => handleSort("user_name")}
                    style={{ border: "none", cursor: "pointer" }} >Created By</th>
                  <th>Last Updated</th>
                  <th>View</th>
                </tr>
              </thead>

              <tbody>
                {filteredData.map((bid, i) => (
                  <tr
                    key={bid.id}
                    className="clickable-row"
                    onClick={() => handleRowClick(bid)}
                  >
                    <td>{i + 1}</td>
                    <td>{bid.tender_id}</td>
                    <td>
                      <span
                        className={`status-badge ${bid.status === "submitted" || bid.status === "active"
                          ? "status-green"
                          : "status-red"
                          }`}
                      >
                        {bid.status}
                      </span>
                    </td>
                    <td>{bid.doability ? "Yes" : "No"}</td>
                    <td>{bid.user_name}</td>
                    <td>
                      {bid.updated_at &&
                        new Date(bid.updated_at).toLocaleDateString()}
                    </td>
                    <td>
                      <FaEye
                        className="action-icon"
                        onClick={() => navigate(`/view-bid/${bid.id}`)}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* POPUP */}
          {selectedBid && (
            <div
              className="popup-overlay"
              onClick={() => {
                setSelectedBid(null);
                setHistoryData([]);
              }}
            >
              <div
                className="popup-box large"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="popup-header">
                  <h3>{selectedBid.tender_id}</h3>
                  <span
                    className="his-close-btn"
                    onClick={() => setSelectedBid(null)}
                  >
                    ✕
                  </span>
                </div>

                <table className="history-table">
                  <thead>
                    <tr>
                      <th>Action</th>
                      <th>Changes</th>
                      <th>User</th>
                      <th>Date & Time</th>
                    </tr>
                  </thead>
                  <tbody>
                    {historyData.length ? (
                      historyData.map((h, idx) => (
                        <tr key={idx}>
                          <td>{h.event_type}</td>
                          <td>{h.description}</td>
                          <td>{h.performed_by}</td>
                          <td>
                            {new Date(h.performed_at).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" style={{ textAlign: "center" }}>
                          No history found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BidHistory;
