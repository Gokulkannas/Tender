import React, { useState, useRef, useEffect } from "react";
import "./ReportFilter.css";
import { FaFilter } from "react-icons/fa";

const ReportFilter = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Filter"); // ✅ NEW
  const ref = useRef();

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const options = ["User", "State", "Tender Authority", "Status"];

  const handleSelect = (opt) => {
    setSelected(opt);     // ✅ update button text
    onSelect(opt);        // ✅ send to ReportBids
    setOpen(false);
  };

  return (
    <div className="refilter-wrapper" ref={ref}>
      <button className="refilter-btn" onClick={() => setOpen(!open)}>
        {selected} <FaFilter />
      </button>

      {open && (
        <div className="refilter-dropdown">
          {options.map((opt) => (
            <div
              key={opt}
              className="refilter-item"
              onClick={() => handleSelect(opt)}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ReportFilter;
