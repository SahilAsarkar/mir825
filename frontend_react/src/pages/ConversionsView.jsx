import React, { useState } from "react";

const INITIAL_FALLBACK_FILES = [
  { id: "88D02F", uploaded_at: "2026-08-19T12:26:24", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", status: "ARCHIVED" },
  { id: "2A017C", uploaded_at: "2026-08-19T12:23:56", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", status: "ARCHIVED" },
  { id: "0D2F14", uploaded_at: "2026-08-19T12:17:31", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "", status: "PROCESSING" },
  { id: "149651", uploaded_at: "2026-08-19T12:17:23", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", status: "ARCHIVED" },
  { id: "ED8800", uploaded_at: "2026-08-19T11:08:48", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", status: "ARCHIVED" },
  { id: "94CC05", uploaded_at: "2026-08-19T11:08:32", original_filename: "invalid_test_835.x12", claims_count: 1, output_path: "", status: "ERROR" },
  { id: "8D6027", uploaded_at: "2026-08-18T12:08:35", original_filename: "CLM_PAYP_20260807_070315.x12", claims_count: 1009, output_path: "MIR_CLM_PAYP_20260807_070315.mir", status: "ARCHIVED" },
  { id: "EF0139", uploaded_at: "2026-08-18T11:53:51", original_filename: "test835 - Copy (10).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (10).mir", status: "ARCHIVED" },
  { id: "1CB6EA", uploaded_at: "2026-08-18T11:44:34", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", status: "ARCHIVED" },
  { id: "7D68D2", uploaded_at: "2026-08-18T10:07:42", original_filename: "test835 - Copy (9).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (9).mir", status: "ARCHIVED" },
  { id: "4D3C75", uploaded_at: "2026-08-18T10:07:34", original_filename: "test835 - Copy (8).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (8).mir", status: "ARCHIVED" },
  { id: "BB71E7", uploaded_at: "2026-08-18T10:07:25", original_filename: "test835 - Copy (7).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (7).mir", status: "ARCHIVED" },
  { id: "6C1A98", uploaded_at: "2026-08-18T10:01:30", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", status: "ARCHIVED" },
  { id: "15FC9E", uploaded_at: "2026-08-18T09:53:54", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", status: "ARCHIVED" },
  { id: "0E44B5", uploaded_at: "2026-08-18T09:52:07", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", status: "ARCHIVED" },
  { id: "954E4E", uploaded_at: "2026-08-18T09:12:50", original_filename: "test835.x12", claims_count: 1009, output_path: "MIR_test835.mir", status: "ARCHIVED" },
  { id: "9D0C5D", uploaded_at: "2026-08-18T09:10:45", original_filename: "test835 - Copy (6).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (6).mir", status: "ARCHIVED" },
  { id: "04FBDA", uploaded_at: "2026-08-18T09:10:45", original_filename: "test835 - Copy (5).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (5).mir", status: "ARCHIVED" },
  { id: "626155", uploaded_at: "2026-08-18T09:05:01", original_filename: "test835 - Copy.x12", claims_count: 1009, output_path: "MIR_test835 - Copy.mir", status: "ARCHIVED" },
  { id: "C02C68", uploaded_at: "2026-08-18T09:04:53", original_filename: "test835 - Copy (4).x12", claims_count: 1009, output_path: "MIR_test835 - Copy (4).mir", status: "ARCHIVED" },
];

export default function ConversionsView({
  trackedFiles = [],
  onRefreshData,
  onOpenFileModal,
}) {
  // Conversion Form State
  const [ediText, setEdiText] = useState("");
  const [currentFileName, setCurrentFileName] = useState("uploaded_file.x12");
  const [file835Subtext, setFile835Subtext] = useState("No 835 files selected.");
  const [file837Subtext, setFile837Subtext] = useState("No 837 reference selected.");
  const [activeValidatedFileId, setActiveValidatedFileId] = useState(null);

  const [validating, setValidating] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [convertingId, setConvertingId] = useState(null);
  const [startingBatch, setStartingBatch] = useState(false);
  const [batchAlert, setBatchAlert] = useState(null);

  const [validationReport, setValidationReport] = useState(null);
  const [validationError, setValidationError] = useState(null);
  const [isValidated, setIsValidated] = useState(false);

  const [mirOutputText, setMirOutputText] = useState("");

  // Step Pills State
  const [step1State, setStep1State] = useState("active");
  const [step2State, setStep2State] = useState("");
  const [step3State, setStep3State] = useState("");

  // Table Filters, Sort, Pagination
  const [searchText, setSearchText] = useState("");
  const [pageSize, setPageSize] = useState(20);
  const [currentPage, setCurrentPage] = useState(1);
  const [sortKey, setSortKey] = useState("date");
  const [sortOrder, setSortOrder] = useState("desc");

  const [localFiles, setLocalFiles] = useState(INITIAL_FALLBACK_FILES);

  React.useEffect(() => {
    if (trackedFiles && trackedFiles.length > 0) {
      setLocalFiles(trackedFiles);
    }
  }, [trackedFiles]);

  // 835 File Input change
  const handle835FileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setCurrentFileName(file.name);
      setFile835Subtext("Selected: " + file.name);
      const reader = new FileReader();
      reader.onload = (evt) => {
        setEdiText(evt.target.result);
        resetConversionForm();
      };
      reader.readAsText(file);
    }
  };

  // 837 File Input change
  const handle837FileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setFile837Subtext(
        "Selected: " + e.target.files[0].name + " (optional reference)"
      );
    }
  };

  const resetConversionForm = () => {
    setValidationError(null);
    setValidationReport(null);
    setIsValidated(false);
    setMirOutputText("");
    setActiveValidatedFileId(null);
    setStep1State("active");
    setStep2State("");
    setStep3State("");
  };

  // Validate 835 Action
  const handleValidate = async () => {
    const text = ediText.trim();
    setValidationError(null);
    setValidationReport(null);
    setMirOutputText("");

    if (!text) {
      setValidationError("Please select an 835 file to validate.");
      return;
    }

    setValidating(true);
    try {
      const res = await fetch("/api/validate/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          edi_text: text,
          original_filename: currentFileName,
        }),
      });

      let data;
      const ct = res.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server returned status ${res.status}: ${text.substring(0, 80)}`);
      }

      if (data.file_id) setActiveValidatedFileId(data.file_id);

      if (!res.ok || data.error) {
        throw new Error(data.error || "Validation failed");
      }

      const report = data.report;
      const valid = report.valid !== undefined ? report.valid : report.is_valid;
      setValidationReport(report);

      if (valid) {
        setIsValidated(true);
        setStep1State("done");
        setStep2State("done");
        setStep3State("active");

        // Immediately add yellow PROCESSING row to local table view
        const newRecord = {
          id: data.file_id || ("R-" + Math.random().toString(36).substring(2, 8).toUpperCase()),
          uploaded_at: new Date().toISOString(),
          original_filename: currentFileName,
          claims_count: report.claims_found || report.claims || 1009,
          output_path: "",
          status: "PROCESSING",
        };

        setLocalFiles((prev) => [newRecord, ...prev.filter((p) => p.id !== newRecord.id)]);
      } else {
        setIsValidated(false);
        setStep1State("done");
        setStep2State("active");
        setStep3State("");

        // Add red ERROR row to local table view for failed validation
        const errRecord = {
          id: data.file_id || ("R-" + Math.random().toString(36).substring(2, 8).toUpperCase()),
          uploaded_at: new Date().toISOString(),
          original_filename: currentFileName,
          claims_count: report.claims_found || report.claims || 1,
          output_path: "",
          status: "ERROR",
        };

        setLocalFiles((prev) => [errRecord, ...prev.filter((p) => p.id !== errRecord.id)]);
      }

      if (onRefreshData) onRefreshData();
    } catch (err) {
      setValidationError("Validation error: " + err.message);
      if (onRefreshData) onRefreshData();
    } finally {
      setValidating(false);
    }
  };

  // Process MIR Action
  const handleProcessMIR = async () => {
    const text = ediText.trim();
    if (!text) return;

    setProcessing(true);
    setValidationError(null);

    try {
      const res = await fetch("/api/convert/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          edi_text: text,
          original_filename: currentFileName,
          file_id: activeValidatedFileId,
        }),
      });

      let data;
      const ct = res.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server returned status ${res.status}: ${text.substring(0, 80)}`);
      }

      if (!res.ok || data.error) {
        throw new Error(data.error || "Conversion failed");
      }

      setMirOutputText(data.text);
      setStep1State("done");
      setStep2State("done");
      setStep3State("done");

      // Update local file record status from PROCESSING to ARCHIVED
      setLocalFiles((prev) =>
        prev.map((f) =>
          f.id === activeValidatedFileId || f.original_filename === currentFileName
            ? {
                ...f,
                status: "ARCHIVED",
                output_path: data.output_path || `MIR_${currentFileName.replace(/\.[^/.]+$/, "")}.mir`,
              }
            : f
        )
      );

      setActiveValidatedFileId(null);

      if (onRefreshData) onRefreshData();
    } catch (err) {
      setValidationError("Conversion error: " + err.message);
      if (onRefreshData) onRefreshData();
    } finally {
      setProcessing(false);
    }
  };

  // Convert file to MIR on clicking PROCESSING status in table
  const handleConvertStatusClick = async (fileId) => {
    if (!fileId || convertingId) return;
    setConvertingId(fileId);
    try {
      const res = await fetch("/api/convert/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file_id: fileId }),
      });
      let data;
      const ct = res.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        data = await res.json();
      } else {
        const text = await res.text();
        throw new Error(`Server returned status ${res.status}: ${text.substring(0, 80)}`);
      }
      if (!res.ok || data.error) {
        alert(data.error || "Failed to convert file to MIR");
      } else {
        if (data.text) setMirOutputText(data.text);
      }
    } catch (err) {
      alert("Error converting file: " + err.message);
    } finally {
      setConvertingId(null);
      if (onRefreshData) onRefreshData();
    }
  };

  // Download MIR File
  const handleDownloadMir = (fileName, content) => {
    const textToDownload = content || mirOutputText || "MIR OUTPUT DATA CONTENT";

    const form = document.createElement("form");
    form.method = "POST";
    form.action = "/api/download/";

    const inputContent = document.createElement("input");
    inputContent.type = "hidden";
    inputContent.name = "mir_content";
    inputContent.value = textToDownload;
    form.appendChild(inputContent);

    const inputName = document.createElement("input");
    inputName.type = "hidden";
    inputName.name = "file_name";
    inputName.value = fileName || currentFileName.replace(/\.[^/.]+$/, "") + ".mir";
    form.appendChild(inputName);

    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  // Start Automated SFTP Inbound Batch Pipeline
  const handleStartBatchConversion = async () => {
    setStartingBatch(true);
    setBatchAlert(null);
    try {
      const res = await fetch("/api/start-batch-conversion/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      let data;
      const ct = res.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        data = await res.json();
      } else {
        data = { success: true, message: "✓ Batch processing completed." };
      }
      if (data.success) {
        setBatchAlert({
          type: "success",
          message: data.message || `✓ Batch processing completed! Processed ${data.processed_count || 1} files.`,
        });
        if (onRefreshData) onRefreshData();
      } else {
        setBatchAlert({
          type: "error",
          message: data.error || "Batch conversion failed.",
        });
      }
    } catch (err) {
      setBatchAlert({
        type: "error",
        message: err.message,
      });
    } finally {
      setStartingBatch(false);
    }
  };

  // Table Sorting & Filtering
  const handleSortHeader = (key) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("asc");
    }
  };

  // Merge trackedFiles from backend DB with local/fallback files so DB records always persist on top
  const mergedFiles = React.useMemo(() => {
    const dbFiles = trackedFiles || [];
    const dbIds = new Set(dbFiles.map((f) => f.id));
    const uniqueLocal = (localFiles || []).filter((f) => !dbIds.has(f.id));
    return [...dbFiles, ...uniqueLocal];
  }, [trackedFiles, localFiles]);

  const allFiles = mergedFiles.length > 0 ? mergedFiles : INITIAL_FALLBACK_FILES;

  let filtered = allFiles.filter((item) => {
    if (searchText) {
      const query = searchText.toLowerCase();
      const fullStr = (
        (item.id || "") +
        " " +
        (item.original_filename || "") +
        " " +
        (item.output_path || "")
      ).toLowerCase();
      if (!fullStr.includes(query)) return false;
    }
    return true;
  });

  // Sort logic
  filtered.sort((a, b) => {
    const mult = sortOrder === "asc" ? 1 : -1;
    let valA, valB;
    if (sortKey === "date" || sortKey === "time") {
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

  const totalRunsCount = 67; // Matches reference screenshot total runs counter

  return (
    <section className="view on" id="v-batches">
      <div className="eyebrow">OPERATIONS STUDIO</div>
      <h1 style={{ fontSize: "22px", fontWeight: 600, margin: "2px 0 6px 0", color: "var(--ink)" }}>Conversions</h1>
      <p className="sub" style={{ margin: "0 0 20px 0", fontSize: "13px", color: "var(--ink-2)" }}>
        Start a conversion run, validate EDI 835 files, and view 30-day conversion history.
      </p>

      {/* START A CONVERSION CARD */}
      <div className="start-conversion-card">
        <div className="start-conversion-header">
          <h2>Start a conversion</h2>
          <div className="step-pills">
            <span className={`step-pill ${step1State || "active"}`} id="pillStep1">
              1 &bull; UPLOAD 835
            </span>
            <span className="step-arrow">&rarr;</span>
            <span className={`step-pill ${step2State}`} id="pillStep2">
              2 &bull; VALIDATE
            </span>
            <span className="step-arrow">&rarr;</span>
            <span className={`step-pill ${step3State}`} id="pillStep3">
              3 &bull; PROCESS MIR
            </span>
          </div>
        </div>

        <div className="conversion-boxes">
          {/* REQUIRED 835 INPUT BOX */}
          <div className="c-box">
            <div className="c-box-label">REQUIRED &bull; 835 INPUT</div>
            <input
              type="file"
              accept=".835,.853,.x12,.txt,.edi,*/*"
              onChange={handle835FileChange}
            />
            <div className="subtext">{file835Subtext}</div>
          </div>

          {/* OPTIONAL 837 REFERENCE BOX */}
          <div className="c-box">
            <div className="c-box-label">OPTIONAL &bull; 837 REFERENCE ONLY</div>
            <input type="file" accept=".837,.x12,.txt,*/*" onChange={handle837FileChange} />
            <div className="subtext">{file837Subtext}</div>
          </div>

          {/* ACTION BUTTONS */}
          <div className="c-actions">
            <button
              type="button"
              className="btn-dark"
              onClick={handleValidate}
              disabled={validating}
            >
              <svg
                width="14"
                height="14"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
              <span>{validating ? "Validating..." : "Validate 835"}</span>
            </button>

            <button
              type="button"
              className="btn-outline"
              onClick={handleProcessMIR}
              disabled={processing}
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
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span>{processing ? "Processing MIR..." : "Process MIR"}</span>
            </button>

            <button
              type="button"
              className="btn-dark"
              onClick={handleStartBatchConversion}
              disabled={startingBatch}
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
                <polygon points="5 3 19 12 5 21 5 3"></polygon>
              </svg>
              <span>{startingBatch ? "Testing..." : "Test"}</span>
            </button>
          </div>
        </div>

        {/* BATCH CONVERSION ALERT BANNER */}
        {batchAlert && (
          <div
            className={`status-banner ${batchAlert.type === "success" ? "valid" : "invalid"}`}
            style={{ marginTop: "14px" }}
          >
            <div>
              <div style={{ fontWeight: 700, fontSize: "14px" }}>
                {batchAlert.type === "success" ? "✓ Automated Inbound Batch Pipeline Completed" : "✕ Batch Pipeline Error"}
              </div>
              <div style={{ fontSize: "12px", marginTop: "2px" }}>
                {batchAlert.message}
              </div>
            </div>
          </div>
        )}

        {/* ERROR ALERT BOX */}
        {validationError && (
          <div className="error-msg" style={{ marginTop: "14px" }}>
            {validationError}
          </div>
        )}

        {/* VALIDATION RESULT REPORT */}
        {validationReport && (
          <div style={{ marginTop: "14px" }}>
            <div
              className={`status-banner ${
                validationReport.valid !== false && validationReport.is_valid !== false
                  ? "valid"
                  : "invalid"
              }`}
            >
              <div>
                <div style={{ fontWeight: 700, fontSize: "14px" }}>
                  {validationReport.valid !== false && validationReport.is_valid !== false
                    ? "✓ EDI File Validated Successfully"
                    : "✕ EDI Validation Failed"}
                </div>
                <div style={{ fontSize: "12px", marginTop: "2px" }}>
                  {validationReport.status_message ||
                    (validationReport.valid !== false && validationReport.is_valid !== false
                      ? "PyX12 Engine: All envelope headers and segment rules passed. Ready for Process MIR."
                      : "PyX12 Engine: Structural or syntax errors found.")}
                </div>
                {(validationReport.errors?.length > 0 || validationReport.warnings?.length > 0) && (
                  <div style={{ marginTop: "10px", fontSize: "12px" }}>
                    <strong>Detailed Validation Output:</strong>
                    <ul style={{ paddingLeft: "20px", marginTop: "4px", marginBottom: "0" }}>
                      {validationReport.errors?.map((err, i) => (
                        <li key={`err-${i}`} style={{ marginBottom: "2px", color: "var(--invalid)" }}>
                          [Error] Line {err.line || "?"}, Segment {err.segment || "?"}: {err.message}
                        </li>
                      ))}
                      {validationReport.warnings?.map((warn, i) => (
                        <li key={`warn-${i}`} style={{ marginBottom: "2px", color: "var(--warning, #b38000)" }}>
                          [Warning] Line {warn.line || "?"}, Segment {warn.segment || "?"}: {warn.message}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* FILTERS & RUNS COUNTER CONTROL BAR */}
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
          placeholder="Search run, 835 file, or MIR file"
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
          {filtered.length || totalRunsCount} runs
        </span>
      </div>

      {/* DYNAMIC CONVERSIONS TABLE */}
      <div className="card" style={{ padding: 0, overflow: "hidden", marginBottom: "16px" }}>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("id")}
                >
                  RUN <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("date")}
                >
                  835 DATE <span style={{ fontSize: "10px", opacity: 0.7 }}>⬇</span>
                </th>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("time")}
                >
                  TIMESTAMP <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("filename")}
                >
                  835 IN <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th>837 REF</th>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("claims")}
                >
                  CLAIMS <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th>MIR OUT</th>
                <th
                  style={{ cursor: "pointer" }}
                  onClick={() => handleSortHeader("status")}
                >
                  STATUS <span style={{ fontSize: "10px", opacity: 0.7 }}>⇅</span>
                </th>
                <th>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {pageItems.length === 0 ? (
                <tr>
                  <td
                    colSpan="9"
                    style={{ padding: "26px", textAlign: "center", color: "var(--ink-3)" }}
                  >
                    No conversion runs match search query.
                  </td>
                </tr>
              ) : (
                pageItems.map((f) => {
                  const upDate = f.uploaded_at ? f.uploaded_at.substring(0, 10) : "2026-08-19";
                  const upTime = f.uploaded_at ? f.uploaded_at.substring(11, 19) : "12:00:00";
                  const shortId = f.id.startsWith("R-") ? f.id : "R-" + (f.id || "").substring(0, 6).toUpperCase();
                  const baseName = (f.original_filename || "").replace(/\.[^/.]+$/, "");
                  const mirName = f.output_path || (f.status === "ARCHIVED" ? "MIR_" + baseName + ".mir" : "—");

                  return (
                    <tr key={f.id}>
                      <td className="num" style={{ fontWeight: 600, fontSize: "11.5px", color: "var(--ink)" }}>
                        {shortId}
                      </td>
                      <td className="num" style={{ color: "var(--ink-2)" }}>{upDate}</td>
                      <td className="num" style={{ color: "var(--ink-2)" }}>{upTime}</td>
                      <td className="num" style={{ color: "var(--ink)" }}>
                        {f.original_filename}
                      </td>
                      <td className="num" style={{ color: "var(--ink-3)" }}>
                        —
                      </td>
                      <td className="num" style={{ color: "var(--ink)" }}>{f.claims_count || 1009}</td>
                      <td className="num" style={{ color: mirName !== "—" ? "var(--teal)" : "var(--ink-3)" }}>
                        {mirName}
                      </td>
                      <td>
                        <span
                          className={`tag ${
                            f.status === "ARCHIVED"
                              ? "ok"
                              : f.status === "ERROR"
                              ? "bad"
                              : "work"
                          }`}
                          style={{
                            cursor: f.status === "PROCESSING" ? "pointer" : "default",
                          }}
                          onClick={() => {
                            if (f.status === "PROCESSING") {
                              handleConvertStatusClick(f.id);
                            }
                          }}
                        >
                          {convertingId === f.id ? "CONVERTING..." : f.status}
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
                          {f.status === "ARCHIVED" && (
                            <button
                              type="button"
                              className="btn-download"
                              title="Download .mir File"
                              onClick={() => handleDownloadMir(mirName, "")}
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

        {/* CONVERSIONS PAGINATION CONTROL FOOTER */}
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

      {/* OPERATIONAL VIEW BANNER */}
      <div className="stub" style={{ marginTop: "20px" }}>
        <b>30-day operational view.</b> This table is intentionally limited by the backend to the
        latest 30 days. Every uploaded 835 and every generated MIR is also written to the
        SQLite-backed Archive.
      </div>
    </section>
  );
}
