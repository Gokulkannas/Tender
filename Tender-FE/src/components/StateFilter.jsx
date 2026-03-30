import React, { useEffect, useRef, useState } from "react";
import { AiOutlineCloseCircle } from "react-icons/ai";
import "./UserFilter.css"; // reuse same CSS

const STATES = [
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chhattisgarh",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal",
  "Delhi",
  "Jammu & Kashmir",
  "Ladakh",
  "Puducherry",
  "Chandigarh",
  "Dadra & Nagar Haveli and Daman & Diu",
  "Lakshadweep",
  "Andaman & Nicobar Islands",
];

const StateFilter = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("State");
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

  const handleSelect = (state) => {
    setSelected(state);
    onSelect(state);
    setOpen(false);
  };

  const handleClear = () => {
    setSelected("State");
    onSelect(null); // tell parent filter is cleared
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
            style={{ display: "flex", alignItems: "center", gap: "5px" }}>
            <h4>Clear</h4> <AiOutlineCloseCircle size={20} />
          </div>

          {STATES.map((state) => (
            <div
              key={state}
              className="filter-item"
              onClick={() => handleSelect(state)}
            >
              {state}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default StateFilter;
