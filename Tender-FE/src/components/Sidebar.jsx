import React, { useState } from "react";
import "../components/Sidebar.css";
import { Link } from "react-router-dom";
import {
  Home,
  Archive,
  Inbox,
  LogOut,
  CheckSquare,
  FileX,
  FileDown,
  Building2,
  FilePen,
  FolderArchive,
  FileText,
  FileClockIcon
} from "lucide-react";

const Sidebar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const role = localStorage.getItem("role"); // ex: "admin", "user"


  const menuItems = [
    { name: "Home", icon: <Home size={24} className="home-icon" />, path: "/dashboard", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "All Bid", icon: <Inbox size={24} className="inbox-icon" />, path: "/allbid", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "Active", icon: <CheckSquare size={24} className="active-icon" />, path: "/activebid", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "Submitted", icon: <FileDown size={24} className="submitted-icon" />, path: "/submitted", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "Not submitted", icon: <FileX size={24} className="not-submitted-icon" />, path: "/notsubmitted", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "Draft", icon: <FilePen size={24} className="draft-icon" />, path: "/draft", roles: ["SUPERADMIN", "ADMIN"] },
    { name: "Archive", icon: <Archive size={24} className="archive-icon" />, path: "/archive", roles: ["SUPERADMIN", "ADMIN", "USER"] },
    { name: "Company", icon: <Building2 size={24} className="company-icon" />, path: "/company", roles: ["SUPERADMIN", "ADMIN"] },
    { name: "Repository", icon: <FolderArchive size={24} className="repository-icon" />, path: "/repository", roles: ["SUPERADMIN", "ADMIN"] },
    { name: "Report", icon: <FileText size={24} className="report-icon" />, path: "/report-bids", roles: ["SUPERADMIN", "ADMIN"] },
    { name: "Bid History", icon: <FileClockIcon size={24} className="bid-history-icon" />, path: "/bid-history", roles: ["SUPERADMIN", "ADMIN"] },
  ];


  const handleLogout = async () => {
    const logOut = await fetch(`${config.apiBaseURL}/api/auth/logout/`, {
      method: "POST",
      headers: {},
    });
    localStorage.clear();
  };
  return (
    <div
      className={`sidebar ${isOpen ? "expanded" : ""}`}
    // onMouseEnter={() => setIsOpen(true)}
    // onMouseLeave={() => setIsOpen(false)}
    >
      <div className="menu-top">
        {menuItems
          .filter(item => item.roles.includes(role))
          .map((item, index) => (
            <Link to={item.path} key={index} className="menu-item"   title={item.name} >
              <div className="icon">{item.icon}</div>
              {isOpen && <span className="label">{item.name}</span>}
              {!isOpen && <div className="tooltip">{item.name}</div>}
            </Link>
          ))}

      </div>

      <div className="menu-bottom">
        <Link
          to="/"
          className="menu-item logout"
            title="Logout"  
          onClick={() => {
            localStorage.removeItem("token");
            localStorage.removeItem("email");
            localStorage.removeItem("full_name");
            localStorage.removeItem("role");
            handleLogout();
          }}
        >
          <div className="icon">
            <LogOut size={24} />
          </div>
          {isOpen && <span className="label">Logout</span>}

          {!isOpen && <div className="tooltip">Logout</div>}
        </Link>
      </div>
    </div>
  );
};

export default Sidebar;
