import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import AllBid from "./pages/AllBid";
import CreateBid from "./pages/CreateBid";
import EditBid from "./pages/EditBid";
import ViewBid from "./pages/ViewBid";
import ActiveBid from "./pages/ActiveBid";
import ArchiveBid from "./pages/ArchiveBid";
import SubmittedBid from "./pages/SubmittedBid";
import NotSubmittedBid from "./pages/NotSubmittedBid";
import SubmittedEdit from "./pages/SubmittedEdit";
import NotSubmitEdit from "./pages/NotSubmitEdit";
import SubViewBid from "./pages/SubViewBid";
import Company from "./pages/Company";
import DraftBid from "./pages/DraftBid";
import DraftEdit from "./pages/DraftEdit";
import Repository from "./pages/Repository";
import ReportBids from "./pages/ReportBids";
import BidHistory from "./pages/BidHistory";
import Error403 from "./pages/Error403";
import Error404 from "./pages/Error404";
import GlobalRefreshTracker from "./pages/GlobalRefreshTracker";
import ProtectedRoute from "./pages/ProtectedRoute";

function App() {
  return (

    <Router basename="/app3/">
      {/* <GlobalRefreshTracker /> */}
      <Routes>
        {/* PUBLIC */}
        <Route path="/" element={<Login />} />
        <Route path="/403" element={<Error403 />} />

        {/* DASHBOARD */}
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* ALL BIDS */}
        <Route
          path="/allbid"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <AllBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/activebid"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <ActiveBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/archive"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <ArchiveBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/submitted"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <SubmittedBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notsubmitted"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <NotSubmittedBid />
            </ProtectedRoute>
          }
        />

        {/* CREATE / VIEW BID */}
        <Route
          path="/create-bid"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <CreateBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/view-bid/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <ViewBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/subview-bid/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN", "USER"]}>
              <SubViewBid />
            </ProtectedRoute>
          }
        />

        {/* EDIT BID */}
        <Route
          path="/edit-bid/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <EditBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/submitedit/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <SubmittedEdit />
            </ProtectedRoute>
          }
        />
        <Route
          path="/notsubmitedit/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <NotSubmitEdit />
            </ProtectedRoute>
          }
        />

        {/* DRAFT */}
        <Route
          path="/draft"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <DraftBid />
            </ProtectedRoute>
          }
        />
        <Route
          path="/draft-edit/:id"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <DraftEdit />
            </ProtectedRoute>
          }
        />

        {/* SUPERADMIN ONLY */}
        <Route
          path="/company"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN"]}>
              <Company />
            </ProtectedRoute>
          }
        />

        {/* REPOSITORY / REPORT / HISTORY */}
        <Route
          path="/repository"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <Repository />
            </ProtectedRoute>
          }
        />
        <Route
          path="/report-bids"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <ReportBids />
            </ProtectedRoute>
          }
        />
        <Route
          path="/bid-history"
          element={
            <ProtectedRoute allowedRoles={["SUPERADMIN", "ADMIN"]}>
              <BidHistory />
            </ProtectedRoute>
          }
        />

        {/* FALLBACK */}
        <Route path="*" element={<Error404 />} />
      </Routes>
    </Router>
  );
}

export default App;
