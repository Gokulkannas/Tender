import React, { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import Topbar from "../components/Topbar";
import config from "../constants/config";
import { FaTrash } from "react-icons/fa";
import "./Repository.css";

const Repository = () => {
    const [folders, setFolders] = useState([]);
    const [documents, setDocuments] = useState([]);
    const [selectedFolder, setSelectedFolder] = useState(null);

    const [search, setSearch] = useState("");
    const [showPopup, setShowPopup] = useState(false);
    const [folderName, setFolderName] = useState("");
    const [showUploadPopup, setShowUploadPopup] = useState(false);
    const [docName, setDocName] = useState("");
    const [docFile, setDocFile] = useState(null);


    const creatorName = localStorage.getItem("full_name");

    /* -----------------------------
       FETCH FOLDERS
    ----------------------------- */
    const fetchFolders = async () => {
        const token = localStorage.getItem("token");
        const res = await fetch(`${config.apiBaseURL}/api/folders/`, {
            headers: { Authorization: `Token ${token}` },
        });
        const data = await res.json();
        setFolders(data);
    };

    /* -----------------------------
       FETCH DOCUMENTS BY FOLDER
    ----------------------------- */
    const fetchDocuments = async (folderId) => {
        const token = localStorage.getItem("token");
        const res = await fetch(
            `${config.apiBaseURL}/api/doc/folder/${folderId}/`,
            {
                headers: { Authorization: `Token ${token}` },
            }
        );
        const data = await res.json();
        setDocuments(data);
    };

    useEffect(() => {
        fetchFolders();
    }, []);

    /* -----------------------------
       CREATE FOLDER
    ----------------------------- */
    const handleCreateFolder = async () => {
        if (!folderName) return alert("Folder name required");

        const token = localStorage.getItem("token");
        await fetch(`${config.apiBaseURL}/api/folders/create/`, {
            method: "POST",
            headers: {
                Authorization: `Token ${token}`,
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                folder_name: folderName,
                created_by: creatorName,
            }),
        });

        setFolderName("");
        setShowPopup(false);
        fetchFolders();
    };

    /* -----------------------------
       UPLOAD DOCUMENT
    ----------------------------- */
    const handleUploadDocument = async () => {
        if (!docName || !docFile) {
            alert("Document name and file required");
            return;
        }

        const token = localStorage.getItem("token");
        const formData = new FormData();

        formData.append("name", docName);
        formData.append("file", docFile);
        formData.append("uploaded_by", creatorName);
        formData.append("folder_id", selectedFolder.id); //  KEY

        await fetch(`${config.apiBaseURL}/api/doc/upload/`, {
            method: "POST",
            headers: {
                Authorization: `Token ${token}`,
            },
            body: formData,
        });

        setShowUploadPopup(false);
        setDocName("");
        setDocFile(null);

        fetchDocuments(selectedFolder.id); // refresh docs
    };


    /*----------------------------
    DELETE DOCUMENT
    ------------------------------*/
    const handleDeleteDocument = async (Id) => {
        if (!window.confirm("Are you sure you want to delete this document?")) return;

        try {
            const token = localStorage.getItem("token");

            await fetch(
                `${config.apiBaseURL}/api/doc/delete/${Id}/`,
                {
                    method: "DELETE",
                    headers: {
                        Authorization: `Token ${token}`,
                    },
                }
            );

            // reload documents
            fetchDocuments(selectedFolder.id);
            fetchFolders(); // refresh updated_by in folder list
        } catch (err) {
            console.error("Delete error", err);
        }
    };



    /* -----------------------------
       FILTER
    ----------------------------- */
    const globalFilter = (list, query) => {
        if (!query) return list;

        const tokens = query.toLowerCase().split(/[, ]+/).filter(Boolean);

        return list.filter((item) => {
            const values = Object.values(item).map((v) => {
                if (!v) return "";

                // handle dates
                if (typeof v === "string" && v.includes("T")) {
                    return new Date(v).toLocaleDateString().toLowerCase();
                }

                return String(v).toLowerCase();
            });

            return tokens.every((token) =>
                values.some((val) => val.includes(token))
            );
        });
    };

    const filteredFolders = globalFilter(folders, search);
    const filteredDocs = globalFilter(documents, search);


    return (
        <div className="repo-layout">
            <Topbar />

            <div className="repo-right">
                <Sidebar />

                <div className="repo-container">
                    {/* HEADER */}
                    <div className="repo-header">
                        <h2>
                            {selectedFolder ? selectedFolder.folder_name : "Documents Repository"}
                        </h2>

                        <div className="repo-controls">
                            <input
                                className="search-input"
                                placeholder="Search anything"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />

                            {!selectedFolder && (
                                <button
                                    className="create-btn"
                                    onClick={() => setShowPopup(true)}
                                >
                                    Create Folder
                                </button>
                            )}
                            {selectedFolder && (
                                <button
                                    className="upload-btn"
                                    onClick={() => setShowUploadPopup(true)}
                                >
                                    Upload Document
                                </button>
                            )}

                        </div>
                    </div>

                    {/* BACK BUTTON */}
                    {selectedFolder && (
                        <button
                            className="viewback-btn"
                            onClick={() => {
                                setSelectedFolder(null);
                                setDocuments([]);
                            }}
                        >
                            &lt; Back to Folders
                        </button>
                    )}

                    {/* FOLDER LIST */}
                    {!selectedFolder && (
                        <table className="repo-table">
                            <thead>
                                <tr>
                                    <th>S.no</th>
                                    <th>Folder Name</th>
                                    <th>Created By</th>
                                    <th>Created Date</th>
                                    <th>Last Updated By</th>
                                    <th>Last Updated Date</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredFolders.map((folder, index) => (
                                    <tr
                                        key={folder.id}
                                        className="clickable-row"
                                        onClick={() => {
                                            setSelectedFolder(folder);
                                            fetchDocuments(folder.id);
                                        }}
                                    >
                                        <td>{index + 1}</td>
                                        <td>{folder.folder_name}</td>
                                        <td>{folder.created_by}</td>
                                        <td>{new Date(folder.created_at).toLocaleDateString()}</td>
                                        <td>{folder.updated_by || "-"}</td>
                                        <td>
                                            {folder.updated_at
                                                ? new Date(folder.updated_at).toLocaleDateString()
                                                : "-"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}

                    {/* DOCUMENT LIST */}

                    {selectedFolder && (


                        <table className="repo-table">
                            <thead>
                                <tr>
                                    <th>S.no</th>
                                    <th>Document Name</th>
                                    <th>File Type</th>
                                    <th>Upload Date</th>
                                    <th>Uploaded By</th>
                                    <th>Action</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredDocs.map((doc, index) => (
                                    <tr key={doc.id}>
                                        <td>{index + 1}</td>
                                        <td>
                                            <a
                                                href={`${config.apiBaseURL}${doc.file}`}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="doc-link"
                                            >
                                                {doc.name}
                                            </a>
                                        </td>
                                        <td>{doc.file_type}</td>
                                        <td>
                                            {doc.upload_date &&
                                                new Date(doc.upload_date).toLocaleDateString()}
                                        </td>
                                        <td>{doc.uploaded_by}</td>
                                        <td className="action-col">
                                            <span style={{ justifyContent: "center" }}
                                                className="delete-icon"
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    handleDeleteDocument(doc.id);
                                                }}
                                            >
                                                <FaTrash />
                                            </span>
                                        </td>

                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* CREATE FOLDER POPUP */}
                {showPopup && (
                    <div className="repo-popup-overlay" onClick={() => setShowPopup(false)}>
                        <div className="repo-popup" onClick={(e) => e.stopPropagation()}>
                            <h3>Create Folder</h3>

                            <label>Folder Name</label>
                            <input
                                type="text"
                                value={folderName}
                                onChange={(e) => setFolderName(e.target.value)}
                            />

                            <label>Creator</label>
                            <input type="text" value={creatorName} disabled />

                            <div className="repo-popup-buttons">
                                <button className="cancel-btn" onClick={() => setShowPopup(false)}>
                                    Cancel
                                </button>
                                <button className="submit-btn" onClick={handleCreateFolder}>
                                    Submit
                                </button>
                            </div>
                        </div>
                    </div>
                )}
                {showUploadPopup && (
                    <div
                        className="repo-popup-overlay"
                        onClick={() => setShowUploadPopup(false)}
                    >
                        <div className="repo-popup" onClick={(e) => e.stopPropagation()}>
                            <h3>Upload Document</h3>

                            <label>Document Name</label>
                            <input
                                type="text"
                                value={docName}
                                onChange={(e) => setDocName(e.target.value)}
                            />

                            <label>Select File</label>
                            <input
                                type="file"
                                onChange={(e) => setDocFile(e.target.files[0])}
                            />

                            <label>Folder</label>
                            <input type="text" value={selectedFolder.folder_name} disabled />

                            <label>Uploader Name</label>
                            <input type="text" value={creatorName} disabled />


                            <div className="repo-popup-buttons">
                                <button
                                    className="cancel-btn"
                                    onClick={() => setShowUploadPopup(false)}
                                >
                                    Cancel
                                </button>
                                <button
                                    className="submit-btn"
                                    onClick={handleUploadDocument}
                                >
                                    Upload
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </div>
        </div>
    );
};

export default Repository;
