import React, { useEffect, useMemo, useRef, useState } from "react";
import "./ReportBids.css";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import SearchBar from "../components/SearchBar";
import SelectBids from "../components/SelectBids";
// import ReportFilter from "../components/ReportFilter";
import UserFilter from "../components/UserFilter";
import AuthorityFilter from "../components/AuthorityFilter";
import StateFilter from "../components/stateFilter";
import { FaCalendarAlt, FaPrint } from "react-icons/fa";
import { MdFilterAltOff } from "react-icons/md";

import { FaEye } from "react-icons/fa";
import config from "../constants/config";

const ReportBids = () => {
    const [tableData, setTableData] = useState([]);
    const [searchQuery, setSearchQuery] = useState("");
    const [filterType, setFilterType] = useState("");
    const [bidType, setBidType] = useState("Report Bids");
    const [showDateFilter, setShowDateFilter] = useState(false);
    const [selectedState, setSelectedState] = useState("");
    const [selectedUser, setSelectedUser] = useState("");
    const [selectedAuthority, setSelectedAuthority] = useState("");
    const [fromDate, setFromDate] = useState("");
    const [toDate, setToDate] = useState("");
    const popupRef = useRef(null);

    const [resetFilters, setResetFilters] = useState(false);

    const clearAllFilters = () => {
  window.location.reload();
};




    const navigate = useNavigate();

    useEffect(() => {
        if (!bidType) return;
        fetchBidsByType(bidType);
    }, [bidType]);



    const fetchBidsByType = async (type) => {
        try {
            const token = localStorage.getItem("token");

            let url = `${config.apiBaseURL}/api/reportbid/`;


            if (type === "All Bids") {
                url = `${config.apiBaseURL}/api/all-bids/`;
            } else if (type === "Active Bids") {
                url = `${config.apiBaseURL}/api/active-bid/`;
            } else if (type === "Archive Bids") {
                url = `${config.apiBaseURL}/api/archive-bid/`;
            } else if (type === "Submitted Bids") {
                url = `${config.apiBaseURL}/api/submitted-bid/`;
            } else if (type === "Not Submitted") {
                url = `${config.apiBaseURL}/api/notsubmitted-bid/`;
            }

            const response = await fetch(url, {
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Token ${token}`,
                },
            });

            if (!response.ok) return;

            const data = await response.json();
            setTableData(data);
        } catch (err) {
            console.error("Fetch error:", err);
        }
    };


    // -------------------------
    // FILTER + SEARCH LOGIC
    // -------------------------
    const filteredData = useMemo(() => {
        let data = [...tableData];

        //  State filter
        if (selectedState) {
            data = data.filter(
                (item) =>
                    item.state &&
                    item.state.toLowerCase() === selectedState.toLowerCase()
            );
        }

        //  User filter
        if (selectedUser) {
            data = data.filter(
                (item) =>
                    item.user_name &&
                    item.user_name.toLowerCase() === selectedUser.toLowerCase()
            );
        }

        //  Authority filter
        if (selectedAuthority) {
            data = data.filter(
                (item) =>
                    item.tender_authority &&
                    item.tender_authority.toLowerCase() === selectedAuthority.toLowerCase()
            );
        }

        //  Date filter
        if (fromDate && toDate) {
            const from = new Date(fromDate);
            const to = new Date(toDate);

            data = data.filter((item) => {
                if (!item.published_date) return false;
                const pub = new Date(item.published_date);
                return pub >= from && pub <= to;
            });
        }

        return data;
    }, [tableData, selectedState, selectedUser, selectedAuthority, fromDate, toDate]);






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
            User: row.user_name,
        }));

        const csvContent =
            "data:text/csv;charset=utf-8," +
            [
                Object.keys(rows[0]).join(","),
                ...rows.map((row) => Object.values(row).join(",")),
            ].join("\n");

        const encodedUri = encodeURI(csvContent);
        const link = document.createElement("a");
        link.setAttribute("href", encodedUri);
        if (bidType === "All Bids") {
            link.setAttribute("download", "Bids_Report.csv");
        } else {
            link.setAttribute("download", `${bidType}_Report.csv`);
        }
        document.body.appendChild(link);
        link.click();
    };

    useEffect(() => {
        const handleOutsideClick = (e) => {
            if (popupRef.current && !popupRef.current.contains(e.target)) {
                setShowDateFilter(false);
                setFromDate("");
                setToDate("");
            }
        };

        if (showDateFilter) {
            document.addEventListener("mousedown", handleOutsideClick);
        }

        return () => {
            document.removeEventListener("mousedown", handleOutsideClick);
        };
    }, [showDateFilter]);



    return (
        <div className="allbid-layout">
            <Topbar />

            <div className="allbid-right">
                <Sidebar />

                <div className="allbid-container">
                    {/* HEADER */}
                    <div className="allbid-header">

                        <h2>Bids Report</h2>


                        <div className="allbid-actions">
                            <div style={{
                                display: "flex", flexDirection: "row",
                                alignItems: "center", justifyContent: "space-between", padding: "0px 8px",
                                gap: "8px"
                            }}>
                                {/* <SearchBar
                                placeholder="Search anything"
                                onChange={(e) => setSearchQuery(e.target.value)}
                            /> */}
                                <div style={{ display: "flex", flexDirection: "row", alignItems: "center", gap: "8px" }}>
                                    <StateFilter onSelect={setSelectedState} resetTrigger={resetFilters} />
                                    <UserFilter onSelect={setSelectedUser} resetTrigger={resetFilters} />
                                    <AuthorityFilter onSelect={setSelectedAuthority} resetTrigger={resetFilters} />
                                    <button
                                        className="calendar-btn"
                                        title="Clear all filters"
                                        onClick={clearAllFilters}
                                    >
                                        <MdFilterAltOff />
                                    </button>

                                </div>
                                <br />
                                <SelectBids onChange={setBidType} />



                                {/* <ReportFilter onSelect={setFilterType} /> */}

                            </div>
                            <button
                                className="calendar-btn"
                                onClick={() => setShowDateFilter(true)}
                            >
                                <FaCalendarAlt />
                            </button>
                            <button className="print-btn" onClick={handleExportExcel}>
                                <FaPrint />
                            </button>

                        </div>

                    </div>

                    {/* TABLE */}
                    <div className="table-wrapper">
                        <table className="custom-table">
                            <thead>
                                <tr>
                                    <th>S.no</th>
                                    <th>Tender Id</th>
                                    {/* <th>Category</th> */}
                                    <th>Published Date</th>
                                    <th>Tendering Authority</th>
                                    {/* <th>Qty</th> */}
                                    <th>State</th>
                                    {/* <th>Submission Date & Time</th> */}
                                    <th>Status</th>
                                    <th>Remarks</th>
                                    <th>User</th>
                                    <th>Duration(Days)</th>
                                    <th>Action</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredData.map((item, i) => (
                                    <tr key={item.id}>
                                        <td>{i + 1}</td>
                                        <td>{item.tender_id}</td>
                                        {/* <td>{item.category}</td> */}
                                        <td>
                                            {item.published_date &&
                                                new Date(item.published_date).toLocaleDateString()}
                                        </td>
                                        <td>{item.tender_authority}</td>
                                        {/* <td>{item.qty}</td> */}
                                        <td>{item.state}</td>
                                        {/* <td>
                                            {item.submission_deadline &&
                                                new Date(item.submission_deadline).toLocaleString()}
                                        </td> */}
                                        <td>
                                            <span
                                                className={`status-badge ${item.status === "active" || item.status === "submitted"
                                                    ? "status-green"
                                                    : "status-red"

                                                    }`}
                                            >
                                                {item.status}
                                            </span>
                                        </td>

                                        <td className="remarks-col" title={item.remarks}>
                                            {item.remarks}
                                        </td>
                                        <td>{item.user_name}</td>
                                        <td>
                                            {item.time_spent_hours
                                                ? Math.floor(item.time_spent_hours)
                                                : "-"}
                                        </td>

                                        <td>
                                            <FaEye
                                                className="action-icon"
                                                onClick={() =>
                                                    navigate(
                                                        item.status === "submitted"
                                                            ? `/subview-bid/${item.id}`
                                                            : `/view-bid/${item.id}`)}
                                            />
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {showDateFilter && (
                            <div className="popup-overlay">
                                <div className="popup-box" ref={popupRef}>
                                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                                        <h3>Filter by Published Date</h3>
                                        <span
                                            className="keyword-close-icon"
                                            onClick={() => {
                                                setShowDateFilter(false)
                                                setFromDate("");
                                                setToDate("");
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


                        {filteredData.length === 0 && (
                            <p className="no-data">Check the characters are correct</p>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReportBids;
