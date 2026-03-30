// Dashboard.jsx (replace your existing file content with this)
/* assumes import React, Topbar, Sidebar, config already present */
import React, { useEffect, useState } from "react";
import "./Dashboard.css";
import {
  FaFileAlt,
  FaBolt,
  FaArchive,
  FaPaperPlane,
  FaTimesCircle,
  FaFile,
  FaFolder
} from "react-icons/fa";
import Topbar from "../components/Topbar";
import Sidebar from "../components/Sidebar";
import { useNavigate } from "react-router-dom";
import config from "../constants/config";


const Card = ({ title, count, icon: Icon, accent, onClick, className }) => (
  <div
    className={`dash-card ${accent} ${className || ""}`}
    onClick={onClick}
    style={onClick ? { cursor: "pointer" } : {}}
  >
    <div className="dash-card-left">
      <Icon className="dash-icon" />
      <div className="dash-title">{title}</div>
    </div>
    <div className="dash-count">{count}</div>
  </div>
);
const role = localStorage.getItem("role");
const canManageKeywords = role === "ADMIN" || role === "SUPERADMIN";


const Dashboard = () => {
  const [stats, setStats] = useState({
    total_bids: 0,
    active_bids: 0,
    archive_bids: 0,
    submitted_bids: 0,
    not_submitted_bids: 0,
    beyond_deadline_bids: 0,
    submission_constraints_bids: 0,
    technically_not_feasible_bids: 0,
    technically_not_doable_bids: 0,
    list_drafts: 0,
    documents: 0,
  });
  const [loading, setLoading] = useState(true);

  // keywords states unchanged ...
  const [keywordList, setKeywordList] = useState([]);
  const [keywordInput, setKeywordInput] = useState("");
  const [keywordError, setKeywordError] = useState("");
  const [showAddPopup, setShowAddPopup] = useState(false);
  const [showEditPopup, setShowEditPopup] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [keywordInputEdit, setKeywordInputEdit] = useState("");

  // --- NEW: archive breakdown ---
  const [allBids, setAllBids] = useState([]); // used only to compute breakdown
  const [archiveExpanded, setArchiveExpanded] = useState(false);
  const [notRelevantCount, setNotRelevantCount] = useState(0);
  const [techNotPossibleCount, setTechNotPossibleCount] = useState(0);
  const [activeExpanded, setActiveExpanded] = useState(false);

  const navigate = useNavigate();
  const username = localStorage.getItem("full_name");
  const fullName = username ? username.trim() : "";

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${config.apiBaseURL}/api/dashboard/`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
        });
        if (!res.ok) {
          console.error("Failed to fetch dashboard stats");
          setLoading(false);
          return;
        }
        const data = await res.json();
        setStats({
          total_bids: data.total_bids ?? 0,
          active_bids: data.active_bids ?? 0,
          archive_bids: data.archive_bids ?? 0,
          submitted_bids: data.submitted_bids ?? 0,
          not_submitted_bids: data.not_submitted_bids ?? 0,
          not_relevant_bids: data.not_relevant_bids ?? 0,
          beyond_deadline_bids: data.beyond_deadline_bids ?? 0,
          submission_constraints_bids: data.submission_constraints_bids ?? 0,
          technically_not_feasible_bids: data.technically_not_feasible_bids ?? 0,
          technically_not_possible_bids: data.technically_not_possible_bids ?? 0,
          technically_not_doable_bids: data.technically_not_doable_bids ?? 0,
          list_drafts: data.list_drafts ?? 0,
          documents: data.documents ?? 0,
        });
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  // fetch keywords (unchanged)
  const fetchKeywords = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${config.apiBaseURL}/api/keywords/`, {
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
      });
      const data = await res.json();
      setKeywordList(data);
    } catch (err) {
      console.error("Error loading keywords", err);
    }
  };

  useEffect(() => {
    fetchKeywords();
  }, []);

  // NEW: fetch all bids once to compute breakdown counts
  useEffect(() => {
    const fetchAllBids = async () => {
      try {
        const token = localStorage.getItem("token");
        const res = await fetch(`${config.apiBaseURL}/api/all-bids/`, {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Token ${token}`,
          },
        });
        if (!res.ok) {
          console.error("Failed to fetch all bids for breakdown");
          return;
        }
        const data = await res.json();
        setAllBids(data);

        // compute counts
        let notRel = 0;
        let techNot = 0;
        data.forEach((b) => {
          const st = (String(b.status || "").toLowerCase() || "").trim();
          // adjust depending on exact backend strings:
          if (
            st === "not relevant" ||
            st === "norlv" ||
            st.includes("not relevant")
          ) {
            notRel += 1;
          } else if (
            st === "not technically possible" ||
            st === "not tech" ||
            st.includes("technically not")
          ) {
            techNot += 1;
          }
        });
        setNotRelevantCount(notRel);
        setTechNotPossibleCount(techNot);
      } catch (err) {
        console.error("Error fetching all bids for breakdown", err);
      }
    };

    fetchAllBids();
  }, []);

  // keywords save / update / delete — keep your existing methods (small rename used below)
  const saveKeywords = async () => {
    if (!keywordInput.trim()) {
      setKeywordError("Keywords field is required");
      return;
    }
    setKeywordError("");
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${config.apiBaseURL}/api/keywords/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ keywords: keywordInput }),
      });
      if (res.ok) {
        await fetchKeywords();
        setKeywordInput("");
        setShowAddPopup(false);
        alert("Keywords Saved");
      }
    } catch (err) {
      console.error("Error saving keywords", err);
    }
  };

  const updateKeyword = async () => {
    const token = localStorage.getItem("token");
    const res = await fetch(
      `${config.apiBaseURL}/api/keywords/${editingId}/`,
      {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Token ${token}`,
        },
        body: JSON.stringify({ keywords: keywordInputEdit }),
      }
    );
    if (res.ok) {
      await fetchKeywords();
      setShowEditPopup(false);
    }
  };

  const deleteKeyword = async (id) => {
    const token = localStorage.getItem("token");
    await fetch(`${config.apiBaseURL}/api/keywords/${id}/`, {
      method: "DELETE",
      headers: {
        Authorization: `Token ${token}`,
      },
    });
    await fetchKeywords();
    setShowEditPopup(false);
  };

  // toggle archive expand
  const onToggleArchive = () => setArchiveExpanded((s) => !s);
  const onToggleActive = () => setActiveExpanded((s) => !s);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        !event.target.closest(".archive-breakdown-panel") &&
        !event.target.closest(".active-breakdown-panel") &&
        !event.target.closest(".clickable-card")
      ) {
        setArchiveExpanded(false);
        setActiveExpanded(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);


  return (
    <div className="dashboard-layout">
      <Topbar />
      <div className="dashboard-right">
        <Sidebar />
        <main className="dashboard-content">
          <div
            className="dashboard-pad"
            style={{ display: "flex", flexDirection: "column" }}
          >
            <div
              style={{
                width: "100%",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
              }}
            >
              <div>
                <h1 className="dashboard-heading">{`Welcome ${fullName || "User"
                  }`}</h1>
                <p className="dashboard-sub">
                  Every tender is an opportunity waiting to be unlocked.
                </p>
              </div>

              {canManageKeywords && (
                <button
                  className="keyword-btn"
                  onClick={() => setShowAddPopup(true)}
                >
                  Key Words
                </button>
              )}

            </div>

            <div className="keyword-list">
              {keywordList.map((kw) => (
                <span
                  key={kw.id}
                  className="keyword-badge clickable"
                  onClick={() => {
                    setEditingId(kw.id);
                    setKeywordInputEdit(kw.keywords);
                    setShowEditPopup(true);
                  }}
                >
                  {kw.keywords}
                </span>
              ))}
            </div>
          </div>

          <div className="dashboard-grid">
            <Card
              title="Total Bids"
              count={loading ? "..." : stats.total_bids}
              icon={FaFileAlt}
              accent="accent-1"
            />
            <div style={{ position: "relative" }}>
              <Card
                title="Active Bids"
                count={loading ? "..." : stats.active_bids}
                icon={FaBolt}
                accent="accent-2"
                onClick={onToggleActive}
                className={activeExpanded ? "active-card-expanded" : ""}
              />

              {activeExpanded && (
                <div className="archive-breakdown-panel">
                  <div className="break-row" onClick={() => navigate("/submitted")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Submitted</div>
                    <div className="break-count">{stats.submitted_bids}</div>
                  </div>

                  <div className="break-row" onClick={() => navigate("/notsubmitted")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Not Submitted</div>
                    <div className="break-count">{stats.not_submitted_bids}</div>
                  </div>
                </div>

              )}
            </div>

            {/* Archive card is clickable — toggles breakdown */}
            <div style={{ position: "relative" }}>
              <Card
                title="Archive Bids"
                count={loading ? "..." : stats.archive_bids}
                icon={FaArchive}
                accent="accent-3"
                onClick={onToggleArchive}
                className={archiveExpanded ? "archive-card-expanded" : ""}
              />

              {/* Expand panel positioned below the Archive card */}
              {archiveExpanded && (
                <div className="archive-breakdown-panel">
                  <div className="break-row" onClick={() => navigate("/archive")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Not relevant</div>
                    <div className="break-count">{stats.not_relevant_bids}</div>
                  </div>
                  <div className="break-row" onClick={() => navigate("/archive")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Technically not possible</div>
                    <div className="break-count">
                      {stats.technically_not_possible_bids}
                    </div>
                  </div>
                  <div className="break-row" onClick={() => navigate("/archive")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Beyond Deadline</div>
                    <div className="break-count">{stats.beyond_deadline_bids}</div>
                  </div>
                  <div className="break-row" onClick={() => navigate("/archive")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Submission Constraints</div>
                    <div className="break-count">{stats.submission_constraints_bids}</div>
                  </div>
                  <div className="break-row" onClick={() => navigate("/archive")} style={{ cursor: "pointer" }}>
                    <div className="break-title">Technically not feasible</div>
                    <div className="break-count">{stats.technically_not_feasible_bids}</div>
                  </div>
                  {/* <div className="break-row">
                    <div className="break-title">Technically not doable</div>
                    <div className="break-count">{stats.technically_not_doable_bids}</div>
                  </div> */}
                </div>
              )}
            </div>

            {/* <Card
              title="Submitted Bids"
              count={loading ? "..." : stats.submitted_bids}
              icon={FaPaperPlane}
              accent="accent-4"
            />
            <Card
              title="Not Submitted Bids"
              count={loading ? "..." : stats.not_submitted_bids}
              icon={FaTimesCircle}
              accent="accent-5 span-two"
            /> */}
            <Card
              title="Total Drafts"
              count={loading ? "..." : stats.list_drafts}
              icon={FaFile}
              accent="accent-6 span-two"
              onClick={() => navigate("/draft")}
            />
            <Card
              title="Total Documents"
              count={loading ? "..." : stats.documents}
              icon={FaFolder}
              accent="accent-6 span-two"
              onClick={() => navigate("/repository")}
            />
          </div>


          {/* Popups for keywords (unchanged from earlier) */}
          {showAddPopup && (
            <div className="popup-overlay">
              <div className="popup-box">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h3>Enter Keywords</h3>
                  <span
                    onClick={() => setShowAddPopup(false)}
                    style={{ fontSize: 22, cursor: "pointer" }}
                  >
                    ×
                  </span>
                </div>

                <textarea
                  value={keywordInput}
                  onChange={(e) => {
                    setKeywordInput(e.target.value);
                    setKeywordError("");
                  }}
                  className={`keyword-textarea ${keywordError ? "error-border" : ""
                    }`}
                  placeholder="Type keywords..."
                />

                {keywordError && <p className="error-text">{keywordError}</p>}

                <div className="popup-actions">
                  <button className="save-btn" onClick={saveKeywords}>
                    Save
                  </button>
                </div>
              </div>
            </div>
          )}

          {canManageKeywords && showEditPopup && (
            <div className="popup-overlay">
              <div className="popup-box">
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                  }}
                >
                  <h3>Edit Keyword</h3>
                  <span
                    onClick={() => setShowEditPopup(false)}
                    style={{ fontSize: 22, cursor: "pointer" }}
                  >
                    ×
                  </span>
                </div>

                <textarea
                  value={keywordInputEdit}
                  onChange={(e) => setKeywordInputEdit(e.target.value)}
                  className="keyword-textarea"
                />

                <div className="popup-actions">
                  <button className="save-btn" onClick={updateKeyword}>
                    Update
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => deleteKeyword(editingId)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
