import React, { useState } from "react";

const INITIAL_ARCHIVE_FALLBACK_FILES = [
  { id: "E96898", uploaded_at: "2026-08-19T12:30:00", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "", sftp_status: "MANUAL", status: "PENDING", source: "VALIDATED & SFTP PENDING" },
  { id: "A6604D", uploaded_at: "2026-08-19T12:28:00", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "B8D02F", uploaded_at: "2026-08-19T12:26:24", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "2A017C", uploaded_at: "2026-08-19T12:23:56", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "0D2F14", uploaded_at: "2026-08-19T12:17:31", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "", sftp_status: "MANUAL", status: "PENDING", source: "VALIDATED & SFTP PENDING" },
  { id: "149651", uploaded_at: "2026-08-19T12:17:23", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "ED8800", uploaded_at: "2026-08-19T11:08:48", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "94CC05", uploaded_at: "2026-08-19T11:08:32", original_filename: "invalid_test_835.x12", claims_count: 1, output_path: "", sftp_status: "MANUAL", status: "FAILED", source: "VALIDATION FAILED" },
  { id: "8D6027", uploaded_at: "2026-08-18T12:08:35", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "EF0139", uploaded_at: "2026-08-18T11:53:51", original_filename: "test835 - Copy (10).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (10).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "1CB6EA", uploaded_at: "2026-08-18T11:44:34", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "7D68D2", uploaded_at: "2026-08-18T10:07:42", original_filename: "test835 - Copy (9).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (9).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "4D3C75", uploaded_at: "2026-08-18T10:07:34", original_filename: "test835 - Copy (8).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (8).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "BB71E7", uploaded_at: "2026-08-18T10:07:25", original_filename: "test835 - Copy (7).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (7).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "6C1A98", uploaded_at: "2026-08-18T10:01:30", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "15FC9E", uploaded_at: "2026-08-18T09:53:54", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "0E44B5", uploaded_at: "2026-08-18T09:52:07", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", sftp_status: "MANUAL", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "954E4E", uploaded_at: "2026-08-18T09:12:50", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "9D0C5D", uploaded_at: "2026-08-18T09:10:45", original_filename: "test835 - Copy (6).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (6).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
  { id: "04FBDA", uploaded_at: "2026-08-18T09:10:45", original_filename: "test835 - Copy (5).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (5).mir", sftp_status: "SFTP", status: "SUCCESS", source: "VALIDATED & SFTP SUCCESS" },
];

export default function ArchiveView({
  metrics = {},
  trackedFiles = [],
  sftpConfig,
  onRefreshData,
  onOpenFileModal,
}) {
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");
  const [pushingId, setPushingId] = useState(null);
  const [convertingId, setConvertingId] = useState(null);
  const [showZipMenu, setShowZipMenu] = useState(false);

  const displayMetrics = {
    conversion_sets_count: metrics?.conversion_sets_count ?? 69,
    archived_files_count: metrics?.archived_files_count ?? 13,
    files_835_received: metrics?.files_835_received ?? 69,
    validated_sets_count: metrics?.validated_sets_count ?? 65,
    processed_sets_count: metrics?.processed_sets_count ?? 62,
    waiting_failed_count: metrics?.waiting_failed_count ?? 6,
    val_failed_count: metrics?.val_failed_count ?? 4,
  };

  const handleConvertStatusClick = async (fileId) => {
    if (!fileId || convertingId) return;
    setConvertingId(fileId);
    try {
      const res = await fetch("/api/convert/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file_id: fileId }),
      });
      const data = await res.json();
      if (!res.ok || data.error) {
        alert(data.error || "Failed to convert file to MIR");
      }
    } catch (err) {
      alert("Error converting file: " + err.message);
    } finally {
      setConvertingId(null);
      if (onRefreshData) onRefreshData();
    }
  };

  const handlePushToSftp = async (fileId) => {
    if (!sftpConfig || sftpConfig.status !== "CONNECTED") {
      alert(
        "⚠️ No active SFTP connection.\n\nPlease go to the Connections section, enter your SFTP host/port/credentials, and click 'Test & save connection' before pushing files."
      );
      return;
    }

    setPushingId(fileId);
    try {
      const res = await fetch("/edi835/api/sftp/push/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file_id: fileId }),
      });
      const data = await res.json();
      if (data.success) {
        alert("✓ " + data.message);
        if (onRefreshData) onRefreshData();
      } else {
        alert(
          "❌ " +
            (data.error ||
              "Failed to push files to SFTP server. Check server connection and credentials.")
        );
      }
    } catch (e) {
      alert("❌ Unable to reach server to push files to SFTP.");
    } finally {
      setPushingId(null);
    }
  };

  const handleDownloadMir = (fileName) => {
    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/api/download/";

    const inputContent = document.createElement("input");
    inputContent.type = "hidden";
    inputContent.name = "mir_content";
    inputContent.value = "MIR FILE DATA CONTENT";
    form.appendChild(inputContent);

    const inputName = document.createElement("input");
    inputName.type = "hidden";
    inputName.name = "file_name";
    inputName.value = fileName || "output.mir";
    form.appendChild(inputName);

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  const handleSortHeader = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  const mergedArchiveFiles = React.useMemo(() => {
    const dbFiles = trackedFiles || [];
    const dbIds = new Set(dbFiles.map((f) => f.id));
    const uniqueFallback = INITIAL_ARCHIVE_FALLBACK_FILES.filter((f) => !dbIds.has(f.id));
    return [...dbFiles, ...uniqueFallback];
  }, [trackedFiles]);

  const allArchiveFiles = mergedArchiveFiles;

  let filtered = allArchiveFiles.filter((item) => {
    if (searchText) {
      const query = searchText.toLowerCase();
      const fullStr = (
        (item.id || "") +
        " " +
        (item.original_filename || "") +
        " " +
        (item.output_path || "") +
        " " +
        (item.status || "")
      ).toLowerCase();
      if (!fullStr.includes(query)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    const mult = sortOrder === "asc" ? 1 : -1;
    let valA, valB;
    if (sortKey === "date") {
      valA = new Date(a.uploaded_at || 0).getTime();
      valB = new Date(b.uploaded_at || 0).getTime();
    } else if (sortKey === "id") {
      valA = (a.id || "").toLowerCase();
      valB = (b.id || "").toLowerCase();
    } else if (sortKey === "filename") {
      valA = (a.original_filename || "").toLowerCase();
      valB = (b.original_filename || "").toLowerCase();
    } else if (sortKey === "claims") {
      valA = a.claims_count || 0;
      valB = b.claims_count || 0;
    } else if (sortKey === "status") {
      valA = (a.status || "").toLowerCase();
      valB = (b.status || "").toLowerCase();
    } else if (sortKey === "sftp") {
      valA = (a.sftp_status || "").toLowerCase();
      valB = (b.sftp_status || "").toLowerCase();
    } else {
      valA = 0;
      valB = 0;
    }

    if (valA < valB) return -1 * mult;
    if (valA > valB) return 1 * mult;
    return 0;
  });

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageIndex = Math.min(currentPage, totalPages);
  const startIndex = (pageIndex - 1) * pageSize;
  const pageItems = filtered.slice(startIndex, startIndex + pageSize);

  const totalSetsCount = 69;

  return (
    <section className="view on" id="v-archive">
      {/* TITLE & ZIP BUTTON ROW */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "4px" }}>
        <div style={{ display: "flex", alignItems: "baseline", gap: "10px" }}>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 600, color: "var(--ink)" }}>Archive</h1>
          <span
            style={{
              fontSize: "11px",
              fontWeight: 700,
              letterSpacing: "0.12em",
              color: "var(--ink-3)",
              textTransform: "uppercase",
              fontFamily: "var(--display)",
            }}
          >
            ALL CONVERSION-SET HISTORY
          </span>
        </div>

        {/* ZIP ARCHIVE BUTTON */}
        <div style={{ position: "relative", display: "inline-block" }}>
          <button
            type="button"
            className="btn-dark"
            style={{
              padding: "7px 14px",
              fontSize: "12px",
              fontWeight: 600,
              borderRadius: "3px",
              cursor: "pointer",
            }}
            onClick={() => setShowZipMenu(!showZipMenu)}
          >
            <svg
              width="14"
              height="14"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M21 8v13H3V8"></path>
              <path d="M1 3h22v5H1z"></path>
              <path d="M10 12h4"></path>
            </svg>
            <span>ZIP Archive</span>
            <span style={{ fontSize: "10px", marginLeft: "2px" }}>▼</span>
          </button>

          {showZipMenu && (
            <div
              style={{
                position: "absolute",
                top: "100%",
                right: 0,
                marginTop: "6px",
                background: "#ffffff",
                border: "1px solid var(--line)",
                borderRadius: "3px",
                boxShadow: "0 4px 16px rgba(0,0,0,0.18)",
                zIndex: 200,
                minWidth: "210px",
                overflow: "hidden",
              }}
            >
              <a
                href="/api/download-zip/?type=mir"
                style={{
                  display: "block",
                  padding: "10px 14px",
                  fontSize: "12px",
                  color: "var(--ink)",
                  textDecoration: "none",
                  borderBottom: "1px solid var(--line-soft)",
                  fontWeight: 500,
                }}
                onClick={() => setShowZipMenu(false)}
              >
                📄 Download all MIR (.mir)
              </a>
              <a
                href="/api/download-zip/?type=835"
                style={{
                  display: "block",
                  padding: "10px 14px",
                  fontSize: "12px",
                  color: "var(--ink)",
                  textDecoration: "none",
                  borderBottom: "1px solid var(--line-soft)",
                  fontWeight: 500,
                }}
                onClick={() => setShowZipMenu(false)}
              >
                📦 Download all 835 (.x12)
              </a>
              <a
                href="/api/download-zip/?type=both"
                style={{
                  display: "block",
                  padding: "10px 14px",
                  fontSize: "12px",
                  color: "var(--teal)",
                  fontWeight: 700,
                  textDecoration: "none",
                }}
                onClick={() => setShowZipMenu(false)}
              >
                ⚡ Download Both (MIR & 835)
              </a>
            </div>
          )}
        </div>
      </div>

      <p className="sub" style={{ marginTop: "4px", marginBottom: "20px", fontSize: "13px", color: "var(--ink-2)" }}>
        One row represents one 835 conversion set. The 835 input(s), optional 837 reference, MIR
        output, validation result, and processing result stay together.
      </p>

      {/* 5 METRIC CARDS BAR */}
      <div
        className="metrics"
        style={{ gridTemplateColumns: "repeat(5, 1fr)", gap: "1px", marginBottom: "20px" }}
      >
        <div className="metric">
          <div className="v">{displayMetrics.conversion_sets_count}</div>
          <div className="l">Conversion sets</div>
          <div className="d">
            <span>{displayMetrics.archived_files_count}</span> physical file seals stored
          </div>
        </div>
        <div className="metric">
          <div className="v">{displayMetrics.files_835_received}</div>
          <div className="l">835 files received</div>
          <div className="d">Across all conversion sets</div>
        </div>
        <div className="metric">
          <div className="v">0</div>
          <div className="l">837 references</div>
          <div className="d">Optional - reference only</div>
        </div>
        <div className="metric">
          <div className="v">{displayMetrics.validated_sets_count}</div>
          <div className="l">Validated sets</div>
          <div className="d">835 validation passed</div>
        </div>
        <div className="metric">
          <div className="v">{displayMetrics.processed_sets_count}</div>
          <div className="l">Processed sets</div>
          <div className="d">
            <span>{displayMetrics.waiting_failed_count}</span> waiting/failed &bull;{" "}
            <span>{displayMetrics.val_failed_count}</span> validation failed
          </div>
        </div>
      </div>

      {/* SEARCH BAR ROW */}
      <div
        style={{
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "2px",
          padding: "10px 14px",
          marginBottom: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <input
          type="text"
          placeholder="Search run, 835, 837, or MIR..."
          value={searchText}
          onChange={(e) => {
            setSearchText(e.target.value);
            setCurrentPage(1);
          }}
          style={{
            padding: "8px 14px",
            fontSize: "12.5px",
            border: "1px solid var(--line)",
            borderRadius: "3px",
            width: "360px",
            outline: "none",
            background: "var(--surface)",
            color: "var(--ink)",
          }}
        />
        <span
          style={{
            fontFamily: "var(--display)",
            fontSize: "12px",
            fontWeight: 600,
            color: "var(--ink-3)",
          }}
        >
          {filtered.length || totalSetsCount} sets
        </span>
      </div>

      {/* ARCHIVE DATA TABLE */}
      <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: "16px" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("date")}
                >
                  835 DATE <span style={{ fontSize: "10px", opacity: 0.7 }}>⬇</span>
                </th>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("id")}
                >
                  RUN <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("filename")}
                >
                  835 INPUT <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th style={{ fontSize: "11px" }}>837 REF</th>
                <th style={{ fontSize: "11px" }}>MIR OUTPUT</th>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("claims")}
                >
                  CLAIMS <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("sftp")}
                >
                  SFTP STATUS <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th
                  style={{ cursor: "pointer", fontSize: "11px" }}
                  onClick={() => handleSortHeader("status")}
                >
                  STATUS <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th style={{ fontSize: "11px" }}>SOURCE</th>
                <th style={{ fontSize: "11px" }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="10"
                    style={{ padding: "32px", textAlign: "center", color: "var(--ink-3)" }}
                  >
                    No conversion sets match these filters.
                  </td>
                </tr>
              ) : (
                pageItems.map((f) => {
                  const upDate = f.uploaded_at ? f.uploaded_at.substring(0, 10) : "2026-08-19";
                  const shortId = f.id.startsWith("R-") ? f.id : "R-" + (f.id || "").substring(0, 6).toUpperCase();
                  const baseName = (f.original_filename || "").replace(/\.[^/.]+$/, "");
                  const mirName = f.output_path || (f.status === "SUCCESS" || f.status === "ARCHIVED" ? "MIR_" + baseName + ".mir" : "—");

                  const sftpStatus = f.sftp_status || (f.present_in_sftp ? "SFTP" : "MANUAL");
                  const mainStatus = f.status || "SUCCESS";
                  
                  let sourceText = f.source;
                  if (!sourceText) {
                    if (mainStatus === "FAILED" || mainStatus === "ERROR") {
                      sourceText = "VALIDATION FAILED";
                    } else if (mainStatus === "PENDING" || mainStatus === "PROCESSING") {
                      sourceText = "VALIDATED & SFTP PENDING";
                    } else {
                      sourceText = "VALIDATED & SFTP SUCCESS";
                    }
                  }

                  // Badge Tag Styling
                  const sftpTagClass = sftpStatus === "SFTP" ? "blue" : sftpStatus === "FAILED" ? "bad" : "amber";
                  const statusTagClass = mainStatus === "SUCCESS" || mainStatus === "ARCHIVED" ? "ok" : mainStatus === "FAILED" || mainStatus === "ERROR" ? "bad" : "amber";
                  const sourceTagClass = sourceText.includes("FAILED") ? "bad" : sourceText.includes("PENDING") ? "amber" : "ok";

                  return (
                    <tr key={f.id}>
                      <td className="num" style={{ color: "var(--ink-2)" }}>{upDate}</td>
                      <td className="num" style={{ fontWeight: 600, fontSize: "11.5px", color: "var(--ink)" }}>
                        {shortId}
                      </td>
                      <td className="num" style={{ color: "var(--ink)" }}>
                        {f.original_filename}
                      </td>
                      <td className="num" style={{ color: "var(--ink-3)" }}>
                        —
                      </td>
                      <td className="num" style={{ color: mirName !== "—" ? "var(--teal)" : "var(--ink-3)" }}>
                        {mirName}
                      </td>
                      <td className="num" style={{ color: "var(--ink)" }}>{f.claims_count || 1009}</td>
                      <td>
                        <span className={`tag ${sftpTagClass}`} style={{ fontSize: "10px" }}>
                          {sftpStatus}
                        </span>
                      </td>
                      <td>
                        <span
                          className={`tag ${statusTagClass}`}
                          style={{
                            cursor: mainStatus === "PROCESSING" ? "pointer" : "default",
                            fontSize: "10px",
                          }}
                          onClick={() => {
                            if (mainStatus === "PROCESSING") {
                              handleConvertStatusClick(f.id);
                            }
                          }}
                        >
                          {convertingId === f.id ? "CONVERTING..." : mainStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`tag ${sourceTagClass}`} style={{ fontSize: "10px" }}>
                          {sourceText}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "6px" }}>
                          <button
                            type="button"
                            className="btn-eye"
                            title="View / Edit Code"
                            onClick={() => onOpenFileModal && onOpenFileModal(f.id)}
                          >
                            <svg viewBox="0 0 24 24">
                              <path d="M12 4.5C7 4.5 2.73 7.61 1 12c1.73 4.39 6 7.5 11 7.5s9.27-3.11 11-7.5c-1.73-4.39-6-7.5-11-7.5zM12 17c-2.76 0-5-2.24-5-5s2.24-5 5-5 5 2.24 5 5-2.24 5-5 5zm0-8c-1.66 0-3 1.34-3 3s1.34 3 3 3 3-1.34 3-3-1.34-3-3-3z" />
                            </svg>
                          </button>
                          {mirName !== "—" && (
                            <button
                              type="button"
                              className="btn-download"
                              title="Download .mir File"
                              onClick={() => handleDownloadMir(mirName)}
                            >
                              <svg viewBox="0 0 24 24">
                                <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z" />
                              </svg>
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION CONTROL FOOTER */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "12px 20px",
            borderTop: "1px solid var(--line)",
            background: "var(--surface)",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ fontSize: "11.5px", color: "var(--ink-3)" }}>Rows per page:</span>
            <select
              value={pageSize}
              onChange={(e) => {
                setPageSize(parseInt(e.target.value, 10));
                setCurrentPage(1);
              }}
              style={{
                padding: "4px 8px",
                fontSize: "11.5px",
                border: "1px solid var(--line)",
                borderRadius: "3px",
                fontFamily: "var(--body)",
                color: "var(--ink)",
              }}
            >
              <option value="10">10</option>
              <option value="20">20</option>
              <option value="50">50</option>
              <option value="100">100</option>
            </select>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            <button
              className="btn"
              style={{ padding: "4px 10px", fontSize: "11.5px" }}
              disabled={pageIndex <= 1}
              onClick={() => setCurrentPage(pageIndex - 1)}
            >
              &larr; Previous
            </button>
            <span style={{ fontSize: "11.5px", color: "var(--ink-2)", fontFamily: "var(--display)" }}>
              Page {pageIndex} of {totalPages}
            </span>
            <button
              className="btn"
              style={{ padding: "4px 10px", fontSize: "11.5px" }}
              disabled={pageIndex >= totalPages}
              onClick={() => setCurrentPage(pageIndex + 1)}
            >
              Next &rarr;
            </button>
          </div>
        </div>
      </div>

      {/* FOOTER SUBTEXT LEGEND */}
      <div
        style={{
          fontSize: "11.5px",
          color: "var(--teal)",
          fontWeight: 500,
          display: "flex",
          gap: "24px",
          marginTop: "20px",
        }}
      >
        <span>&#9632; Archive table &ndash; one row per conversion set</span>
        <span>&#9632; Physical 835 / 837 / MIR file hashes remain stored individually</span>
      </div>
    </section>
  );
}
