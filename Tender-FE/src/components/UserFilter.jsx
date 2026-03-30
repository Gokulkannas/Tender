import React, { useEffect, useRef, useState } from "react";
import "./UserFilter.css";
import { AiOutlineCloseCircle } from "react-icons/ai";
import config from "../constants/config";

const UserFilter = ({ onSelect }) => {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState("User");
  const [users, setUsers] = useState([]);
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

  const fetchUsers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await fetch(`${config.apiBaseURL}/api/users`, {
        headers: {
          Authorization: `Token ${token}`,
        },
      });

      if (!res.ok) return;

      const data = await res.json();

      const allowedUsers = data.filter(
        (user) => user.role === "ADMIN" || user.role === "SUPERADMIN"
      );

      setUsers(allowedUsers);
    } catch (err) {
      console.error("User fetch error", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSelect = (user) => {
    setSelected(user.full_name);
    onSelect(user.full_name);
    setOpen(false);
  };

  const handleClear = () => {
    setSelected("User");
    onSelect(null); // tell parent filter is cleared
    fetchUsers();   // refresh dropdown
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

          {users.length === 0 && (
            <div className="filter-item">No users</div>
          )}

          {users.map((user) => (
            <div
              key={user.id}
              className="filter-item"
              onClick={() => handleSelect(user)}
            >
              {user.full_name}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default UserFilter;
