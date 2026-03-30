import React, { useState, useRef, useEffect } from "react";
import "./SelectBids.css";
import { FaChevronDown } from "react-icons/fa";

const SelectBids = ({ onChange }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("Select Bids");
  const ref = useRef();

  useEffect(() => {
    const close = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const options = [
    "All Bids",
    "Active Bids",
    "Archive Bids",
    "Submitted Bids",
    "Not Submitted",
  ];

  return (
    <div className="bid-select-wrapper" ref={ref}>
      <div className="bid-select-box" onClick={() => setOpen(!open)}>
        <span>{selected}</span>
        <FaChevronDown />
      </div>

      {open && (
        <div className="bid-options">
          {options.map((opt) => (
            <div
              key={opt}
              className="bid-option"
              onClick={() => {
                setSelected(opt);
                onChange(opt);
                setOpen(false);
              }}
            >
              {opt}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SelectBids;
