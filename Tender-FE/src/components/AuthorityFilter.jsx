import React, { useEffect, useRef, useState } from "react";
import "./UserFilter.css";
import { AiOutlineCloseCircle } from "react-icons/ai";
import config from "../constants/config";

const AuthorityFilter = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Authority");
  const [authorities, setAuthorities] = useState([]);
  const ref = useRef();

  // close on outside click
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () =>
      document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchAuthorities = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${config.apiBaseURL}/api/bids/`, {
        headers: { Authorization: `Token ${token}` },
      });
      if (!res.ok) return;

      const data = await res.json();

      const uniqueAuthorities = [
        ...new Set(
          data.map((item) => item.tender_authority).filter(Boolean)
        ),
      ].sort();

      setAuthorities(uniqueAuthorities);
    } catch (err) {
      console.error("Authority fetch error", err);
    }
  };

  // initial fetch
  useEffect(() => {
    fetchAuthorities();
  }, []);

  const handleSelect = (authority) => {
    setSelected(authority);
    onSelect(authority);
    setOpen(false);
  };

  const handleClear = () => {
    setSelected("Authority");
    onSelect(null);   // clear filter in parent
    fetchAuthorities(); // refresh dropdown data
  };

  return (
    <div className="userfilter-wrapper" ref={ref}>
      <button
        className="user-filter-btn"
        onClick={() => setOpen(!open)}
      >
        {selected}
      </button>

      {open && (
        <div className="userfilter-dropdown">
          {/* Clear button */}
          <div className="filter-item clear-item" onClick={handleClear}
          style={{display: "flex", alignItems: "center", gap: "5px"}}>
            <h4>Clear</h4> <AiOutlineCloseCircle  size={20}/>
          </div>

          {authorities.length === 0 && (
            <div className="filter-item">No data</div>
          )}

          {authorities.map((authority) => (
            <div
              key={authority}
              className="filter-item"
              onClick={() => handleSelect(authority)}
            >
              {authority}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AuthorityFilter;
