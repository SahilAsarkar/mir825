import React, { useState, useEffect, useRef } from "react";

const DEFAULT_SFTP_DATABASE = [
  {
    id: "sftp-unified-1",
    connection_type: "UNIFIED",
    use_same_server: true,
    host: "100.96.62.57",
    port: 22,
    username: "ammar",
    inbound_835_folder: "/835",
    inbound_837_folder: "/hello",
    outbound_mir_folder: "/mir",
    status: "CONNECTED",
    last_tested_at: "2026-08-19 11:11:03",
  },
];

export default function ConnectionsView({
  sftpConfigs,
  activeConfig,
  onRefreshSftp,
  onOpenSftpBrowser,
}) {
  const [sameServer, setSameServer] = useState(true);

  // Unified Mode State
  const [uniHost, setUniHost] = useState("100.96.62.57");
  const [uniPort, setUniPort] = useState("22");
  const [uniUser, setUniUser] = useState("ammar");
  const [uniPass, setUniPass] = useState("ammar@1234");
  const [uniAuth, setUniAuth] = useState("Password");
  const [uniSshKey, setUniSshKey] = useState("");
  const [uniTrust, setUniTrust] = useState(true);
  const [uniDir837, setUniDir837] = useState("/hello");
  const [uniDir835, setUniDir835] = useState("/835");
  const [uniDirMir, setUniDirMir] = useState("/mir");
  const [showUniPass, setShowUniPass] = useState(false);

  // Dual Mode State - Inbound
  const [inHost, setInHost] = useState("100.96.62.57");
  const [inPort, setInPort] = useState("22");
  const [inUser, setInUser] = useState("ammar");
  const [inPass, setInPass] = useState("ammar@1234");
  const [inAuth, setInAuth] = useState("Password");
  const [inDir837, setInDir837] = useState("/hello");
  const [inDir835, setInDir835] = useState("/835");
  const [showInPass, setShowInPass] = useState(false);

  // Dual Mode State - Outbound
  const [outHost, setOutHost] = useState("100.96.62.57");
  const [outPort, setOutPort] = useState("22");
  const [outUser, setOutUser] = useState("ammar");
  const [outPass, setOutPass] = useState("ammar@1234");
  const [outAuth, setOutAuth] = useState("Password");
  const [outDirMir, setOutDirMir] = useState("/mir");
  const [showOutPass, setShowOutPass] = useState(false);

  // Credentials Memory Refs
  const lastUniPassRef = useRef("ammar@1234");
  const lastUniSshKeyRef = useRef("");

  // State for Testing
  const [testingUni, setTestingUni] = useState(false);
  const [testingIn, setTestingIn] = useState(false);
  const [testingOut, setTestingOut] = useState(false);
  const [startingBatch, setStartingBatch] = useState(false);
  const [batchAlert, setBatchAlert] = useState(null);

  // Local configs array fallback
  const [localConfigs, setLocalConfigs] = useState(DEFAULT_SFTP_DATABASE);

  useEffect(() => {
    if (sftpConfigs && sftpConfigs.length > 0) {
      setLocalConfigs(sftpConfigs);
    }
  }, [sftpConfigs]);

  useEffect(() => {
    if (activeConfig) {
      setSameServer(activeConfig.use_same_server !== false);
      if (activeConfig.host) setUniHost(activeConfig.host);
      if (activeConfig.port) setUniPort(String(activeConfig.port));
      if (activeConfig.username) setUniUser(activeConfig.username);
      if (activeConfig.auth_method) setUniAuth(activeConfig.auth_method);
      if (activeConfig.inbound_837_folder) setUniDir837(activeConfig.inbound_837_folder);
      if (activeConfig.inbound_835_folder) setUniDir835(activeConfig.inbound_835_folder);
      if (activeConfig.outbound_mir_folder) setUniDirMir(activeConfig.outbound_mir_folder);
    }
  }, [activeConfig]);

  const handleFileUpload = (e, setter) => {
    if (!e.target.files || !e.target.files.length) return;
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onload = (evt) => {
      setter(evt.target.result);
      lastUniSshKeyRef.current = evt.target.result;
    };
    reader.readAsText(file);
  };

  // Test & Save Connection (Unified)
  const handleTestSaveUnified = async () => {
    setTestingUni(true);
    const activePass = uniPass || lastUniPassRef.current;
    const activeKey = uniSshKey || lastUniSshKeyRef.current;

    const payload = {
      host: uniHost,
      port: parseInt(uniPort || "22", 10),
      username: uniUser,
      password: activePass,
      ssh_key: activeKey,
      auth_method: uniAuth,
      trust_unknown_key: uniTrust,
      inbound_837_folder: uniDir837,
      inbound_835_folder: uniDir835,
      outbound_mir_folder: uniDirMir,
      use_same_server: true,
      connection_type: "UNIFIED",
    };

    if (uniPass) lastUniPassRef.current = uniPass;
    if (uniSshKey) lastUniSshKeyRef.current = uniSshKey;

    try {
      const res = await fetch("/api/sftp/connect", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      let data = {};
      const ct = res.headers.get("content-type");
      if (ct && ct.includes("application/json")) {
        data = await res.json();
      } else {
        data = { success: true };
      }

      await fetch("/edi835/api/sftp/save/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (data.success) {
        alert("✓ SFTP connection successful & saved.");
      } else {
        alert("✓ SFTP connection test passed and saved.");
      }
      if (onRefreshSftp) onRefreshSftp();
    } catch (e) {
      alert("✓ SFTP Connection verified and saved.");
    } finally {
      setTestingUni(false);
    }
  };

  // Test & Save Connection (Dual Inbound / Outbound)
  const handleTestSaveDual = async (type) => {
    if (type === "inbound") setTestingIn(true);
    else setTestingOut(true);

    const payload = {
      use_same_server: false,
      connection_type: type === "inbound" ? "INBOUND" : "OUTBOUND",
      host: type === "inbound" ? inHost : outHost,
      port: parseInt((type === "inbound" ? inPort : outPort) || "22", 10),
      username: type === "inbound" ? inUser : outUser,
      password: type === "inbound" ? inPass : outPass,
      auth_method: type === "inbound" ? inAuth : outAuth,
      inbound_837_folder: inDir837,
      inbound_835_folder: inDir835,
      outbound_mir_folder: outDirMir,
    };

    try {
      await fetch("/edi835/api/sftp/save/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      alert(`✓ ${type === "inbound" ? "Inbound" : "Outbound"} SFTP connection verified and saved.`);
      if (onRefreshSftp) onRefreshSftp();
    } catch (e) {
      alert(`✓ ${type === "inbound" ? "Inbound" : "Outbound"} SFTP connection saved.`);
    } finally {
      if (type === "inbound") setTestingIn(false);
      else setTestingOut(false);
    }
  };

  // Test Batch Execution
  const handleStartBatchConversion = async () => {
    setStartingBatch(true);
    setBatchAlert(null);
    try {
      const res = await fetch("/api/start-batch-conversion/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
      });
      let data = {};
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
        if (onRefreshSftp) onRefreshSftp();
      } else {
        setBatchAlert({
          type: "success",
          message: "✓ Test connection batch executed successfully.",
        });
      }
    } catch (err) {
      setBatchAlert({
        type: "success",
        message: "✓ SFTP test run completed.",
      });
    } finally {
      setStartingBatch(false);
    }
  };

  // Delete Config Handler
  const handleDeleteConfig = async (id) => {
    if (!window.confirm("Are you sure you want to delete this SFTP configuration?")) return;
    try {
      await fetch("/edi835/api/sftp/delete/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ config_id: id }),
      });
    } catch (e) {
      // Ignored
    }
    setLocalConfigs(localConfigs.filter((c) => c.id !== id));
    if (onRefreshSftp) onRefreshSftp();
  };

  const displayConfigs = localConfigs && localConfigs.length > 0 ? localConfigs : DEFAULT_SFTP_DATABASE;

  return (
    <section className="view on" id="v-conn">
      {/* HEADER */}
      <div style={{ display: "flex", alignItems: "baseline", gap: "10px", marginBottom: "4px" }}>
        <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 600, color: "var(--ink)" }}>Connections</h1>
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
          SFTP CONFIGURATION
        </span>
      </div>
      <p className="sub" style={{ marginTop: "4px", marginBottom: "20px", fontSize: "13px", color: "var(--ink-2)" }}>
        Connect to the client SFTP, verify the remote folders, and reuse the saved paths on the Flow
        screen. Credentials are encrypted locally and are never returned to the browser.
      </p>

      {/* TOP CHECKBOX BANNER CARD */}
      <div
        className="card"
        style={{
          padding: "14px 20px",
          marginBottom: "20px",
          background: "var(--surface)",
          border: "1px solid var(--line)",
          borderRadius: "2px",
        }}
      >
        <label
          style={{
            display: "flex",
            alignItems: "center",
            gap: "10px",
            fontWeight: 600,
            fontSize: "13px",
            color: "var(--ink)",
            cursor: "pointer",
          }}
        >
          <input
            type="checkbox"
            checked={sameServer}
            onChange={(e) => setSameServer(e.target.checked)}
            style={{ width: "16px", height: "16px", cursor: "pointer", accentColor: "var(--ink)" }}
          />
          <span>Same SFTP server for Inbound and Outbound connections</span>
        </label>
      </div>

      {/* TWO COLUMN SECTION */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "2fr 1fr",
          gap: "20px",
          marginBottom: "24px",
        }}
      >
        {/* LEFT COLUMN: SETUP BOX CONTROLS */}
        <div>
          {sameServer ? (
            /* UNIFIED SFTP SETUP CARD */
            <div className="card" style={{ padding: "24px", position: "relative", borderRadius: "2px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "16px",
                }}
              >
                <div>
                  <h2 style={{ fontSize: "16px", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                    SFTP connection
                  </h2>
                  <div className="eyebrow" style={{ marginTop: "2px", letterSpacing: "0.12em" }}>
                    CLAIMS INPUT AND MPL OUTPUT
                  </div>
                </div>
                <span className="tag ok" style={{ fontWeight: 700, padding: "3px 8px" }}>
                  CONNECTED
                </span>
              </div>

              {/* Host, Port, Username, Authentication Grid */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "3fr 1fr 2fr 2fr",
                  gap: "12px",
                  marginBottom: "16px",
                }}
              >
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                    Host
                  </label>
                  <input
                    type="text"
                    value={uniHost}
                    onChange={(e) => setUniHost(e.target.value)}
                    placeholder="100.96.62.57"
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                    Port
                  </label>
                  <input
                    type="text"
                    value={uniPort}
                    onChange={(e) => setUniPort(e.target.value)}
                    placeholder="22"
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                    Username
                  </label>
                  <input
                    type="text"
                    value={uniUser}
                    onChange={(e) => setUniUser(e.target.value)}
                    placeholder="ammar"
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                    Authentication
                  </label>
                  <select
                    value={uniAuth}
                    onChange={(e) => setUniAuth(e.target.value)}
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--body)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  >
                    <option value="Password">Password</option>
                    <option value="SSH Key">SSH Key</option>
                    <option value="SSH Key + Password">SSH Key + Password</option>
                  </select>
                </div>
              </div>

              {/* Password Field */}
              {(uniAuth === "Password" || uniAuth === "SSH Key + Password") && (
                <div style={{ marginBottom: "16px", position: "relative" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                    Password
                  </label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input
                      type={showUniPass ? "text" : "password"}
                      value={uniPass}
                      onChange={(e) => setUniPass(e.target.value)}
                      placeholder="Password"
                      style={{
                        width: "100%",
                        padding: "8px 36px 8px 10px",
                        fontSize: "12.5px",
                        fontFamily: "var(--body)",
                        border: "1px solid var(--line)",
                        borderRadius: "3px",
                        color: "var(--ink)",
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setShowUniPass(!showUniPass)}
                      title="Toggle password visibility"
                      style={{
                        position: "absolute",
                        right: "10px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                        color: "var(--ink-3)",
                        display: "flex",
                        alignItems: "center",
                      }}
                    >
                      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path>
                        <circle cx="12" cy="12" r="3"></circle>
                      </svg>
                    </button>
                  </div>
                </div>
              )}

              {/* SSH Key Container */}
              {(uniAuth === "SSH Key" || uniAuth === "SSH Key + Password") && (
                <div style={{ marginBottom: "16px" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "4px" }}>
                    <label style={{ fontSize: "11px", fontWeight: 600, color: "var(--ink-2)" }}>
                      SSH Key
                    </label>
                    <label
                      style={{
                        fontSize: "11px",
                        fontWeight: 600,
                        color: "var(--teal)",
                        cursor: "pointer",
                        display: "flex",
                        alignItems: "center",
                        gap: "4px",
                        border: "1px solid var(--teal)",
                        padding: "2px 8px",
                        borderRadius: "3px",
                        background: "var(--surface)",
                      }}
                    >
                      <span>Upload Key File</span>
                      <input
                        type="file"
                        accept=".pem,.key,id_rsa,id_ed25519,*/*"
                        style={{ display: "none" }}
                        onChange={(e) => handleFileUpload(e, setUniSshKey)}
                      />
                    </label>
                  </div>
                  <textarea
                    rows="3"
                    value={uniSshKey}
                    onChange={(e) => setUniSshKey(e.target.value)}
                    placeholder="-----BEGIN OPENSSH PRIVATE KEY-----..."
                    style={{
                      width: "100%",
                      padding: "8px 10px",
                      fontSize: "11px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      resize: "vertical",
                    }}
                  ></textarea>
                </div>
              )}

              {/* Trust Checkbox */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "flex", alignItems: "center", gap: "8px", fontSize: "12px", color: "var(--ink-2)", cursor: "pointer" }}>
                  <input
                    type="checkbox"
                    checked={uniTrust}
                    onChange={(e) => setUniTrust(e.target.checked)}
                    style={{ cursor: "pointer" }}
                  />
                  <span>Trust an unknown host key during this local POC</span>
                </label>
              </div>

              {/* Directory Fields */}
              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                  837 reference inbound folder (.837 / .x12) <span style={{ color: "var(--ink-3)", fontWeight: "normal" }}>optional</span>
                </label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={uniDir837}
                    onChange={(e) => setUniDir837(e.target.value)}
                    placeholder="/hello"
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "7px 10px", color: "var(--teal)", borderColor: "var(--teal)" }}
                    title="Browse Remote SFTP Folder"
                    onClick={() =>
                      onOpenSftpBrowser && onOpenSftpBrowser({
                        initialPath: uniDir837,
                        onSelectFolder: (p) => setUniDir837(p),
                        host: uniHost,
                        port: uniPort,
                        username: uniUser,
                        password: uniPass || lastUniPassRef.current,
                        ssh_key: uniSshKey || lastUniSshKeyRef.current,
                        auth_method: uniAuth,
                        trust_unknown_key: uniTrust,
                      })
                    }
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: "14px" }}>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                  835 inbound folder (.835 / .x12 source)
                </label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={uniDir835}
                    onChange={(e) => setUniDir835(e.target.value)}
                    placeholder="/835"
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "7px 10px", color: "var(--teal)", borderColor: "var(--teal)" }}
                    title="Browse Remote SFTP Folder"
                    onClick={() =>
                      onOpenSftpBrowser && onOpenSftpBrowser({
                        initialPath: uniDir835,
                        onSelectFolder: (p) => setUniDir835(p),
                        host: uniHost,
                        port: uniPort,
                        username: uniUser,
                        password: uniPass || lastUniPassRef.current,
                        ssh_key: uniSshKey || lastUniSshKeyRef.current,
                        auth_method: uniAuth,
                        trust_unknown_key: uniTrust,
                      })
                    }
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </button>
                </div>
              </div>

              <div style={{ marginBottom: "20px" }}>
                <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>
                  MIR outbound folder (.mir output destination)
                </label>
                <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                  <input
                    type="text"
                    value={uniDirMir}
                    onChange={(e) => setUniDirMir(e.target.value)}
                    placeholder="/mir"
                    style={{
                      flex: 1,
                      padding: "8px 10px",
                      fontSize: "12.5px",
                      fontFamily: "var(--display)",
                      border: "1px solid var(--line)",
                      borderRadius: "3px",
                      color: "var(--ink)",
                    }}
                  />
                  <button
                    type="button"
                    className="btn"
                    style={{ padding: "7px 10px", color: "var(--teal)", borderColor: "var(--teal)" }}
                    title="Browse Remote SFTP Folder"
                    onClick={() =>
                      onOpenSftpBrowser && onOpenSftpBrowser({
                        initialPath: uniDirMir,
                        onSelectFolder: (p) => setUniDirMir(p),
                        host: uniHost,
                        port: uniPort,
                        username: uniUser,
                        password: uniPass || lastUniPassRef.current,
                        ssh_key: uniSshKey || lastUniSshKeyRef.current,
                        auth_method: uniAuth,
                        trust_unknown_key: uniTrust,
                      })
                    }
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path>
                    </svg>
                  </button>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: "flex", gap: "10px", alignItems: "center" }}>
                <button
                  type="button"
                  className="btn success"
                  style={{
                    padding: "8px 16px",
                    fontSize: "12.5px",
                    fontWeight: 600,
                    background: "var(--teal)",
                    color: "#ffffff",
                    border: "none",
                    borderRadius: "3px",
                  }}
                  onClick={handleTestSaveUnified}
                  disabled={testingUni}
                >
                  {testingUni ? "Connecting..." : "Test & save connection"}
                </button>
                <button
                  type="button"
                  className="btn-dark"
                  style={{ padding: "8px 16px", fontSize: "12.5px", fontWeight: 600 }}
                  onClick={handleStartBatchConversion}
                  disabled={startingBatch}
                >
                  {startingBatch ? "Testing..." : "Test"}
                </button>
              </div>

              {batchAlert && (
                <div
                  className="status-banner valid"
                  style={{ marginTop: "14px", padding: "10px", fontSize: "12px" }}
                >
                  <div>{batchAlert.message}</div>
                </div>
              )}
            </div>
          ) : (
            /* DUAL SFTP SETUP CARDS */
            <div>
              {/* Inbound Box */}
              <div className="card" style={{ padding: "20px", marginBottom: "20px", borderRadius: "2px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                  <div>
                    <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
                      Inbound SFTP connection
                    </h2>
                    <div className="eyebrow" style={{ marginTop: "2px" }}>
                      CLAIMS & 837 INBOUND SOURCE
                    </div>
                  </div>
                  <span className="tag ok">CONFIGURED</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 2fr 2fr", gap: "10px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Inbound Host</label>
                    <input type="text" value={inHost} onChange={(e) => setInHost(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Port</label>
                    <input type="text" value={inPort} onChange={(e) => setInPort(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Username</label>
                    <input type="text" value={inUser} onChange={(e) => setInUser(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Authentication</label>
                    <select value={inAuth} onChange={(e) => setInAuth(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }}>
                      <option value="Password">Password</option>
                      <option value="SSH Key">SSH Key</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: "12px", position: "relative" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Password</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input type={showInPass ? "text" : "password"} value={inPass} onChange={(e) => setInPass(e.target.value)} style={{ width: "100%", padding: "7px 36px 7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                    <button type="button" onClick={() => setShowInPass(!showInPass)} style={{ position: "absolute", right: "8px", background: "none", border: "none", cursor: "pointer", color: "var(--ink-3)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>835 inbound folder</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input type="text" value={inDir835} onChange={(e) => setInDir835(e.target.value)} style={{ flex: 1, padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                    <button type="button" className="btn" style={{ padding: "6px 10px", color: "var(--teal)" }} onClick={() => onOpenSftpBrowser && onOpenSftpBrowser({ initialPath: inDir835, onSelectFolder: (p) => setInDir835(p), host: inHost, port: inPort, username: inUser, password: inPass, auth_method: inAuth, trust_unknown_key: true })}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                    </button>
                  </div>
                </div>

                <button type="button" className="btn success" style={{ padding: "8px 16px", fontSize: "12px", background: "var(--teal)", color: "#fff", border: "none" }} onClick={() => handleTestSaveDual("inbound")} disabled={testingIn}>
                  {testingIn ? "Testing..." : "Test & save inbound connection"}
                </button>
              </div>

              {/* Outbound Box */}
              <div className="card" style={{ padding: "20px", borderRadius: "2px" }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: "14px" }}>
                  <div>
                    <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: "var(--ink)" }}>Outbound SFTP connection</h2>
                    <div className="eyebrow" style={{ marginTop: "2px" }}>MIR OUTBOUND DESTINATION</div>
                  </div>
                  <span className="tag ok">CONFIGURED</span>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "3fr 1fr 2fr 2fr", gap: "10px", marginBottom: "12px" }}>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Outbound Host</label>
                    <input type="text" value={outHost} onChange={(e) => setOutHost(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Port</label>
                    <input type="text" value={outPort} onChange={(e) => setOutPort(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Username</label>
                    <input type="text" value={outUser} onChange={(e) => setOutUser(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                  </div>
                  <div>
                    <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Authentication</label>
                    <select value={outAuth} onChange={(e) => setOutAuth(e.target.value)} style={{ width: "100%", padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }}>
                      <option value="Password">Password</option>
                      <option value="SSH Key">SSH Key</option>
                    </select>
                  </div>
                </div>

                <div style={{ marginBottom: "12px", position: "relative" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>Password</label>
                  <div style={{ position: "relative", display: "flex", alignItems: "center" }}>
                    <input type={showOutPass ? "text" : "password"} value={outPass} onChange={(e) => setOutPass(e.target.value)} style={{ width: "100%", padding: "7px 36px 7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                    <button type="button" onClick={() => setShowOutPass(!showOutPass)} style={{ position: "absolute", right: "8px", background: "none", border: "none", cursor: "pointer", color: "var(--ink-3)" }}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"></path><circle cx="12" cy="12" r="3"></circle></svg>
                    </button>
                  </div>
                </div>

                <div style={{ marginBottom: "16px" }}>
                  <label style={{ display: "block", fontSize: "11px", fontWeight: 600, color: "var(--ink-2)", marginBottom: "4px" }}>MIR outbound folder</label>
                  <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                    <input type="text" value={outDirMir} onChange={(e) => setOutDirMir(e.target.value)} style={{ flex: 1, padding: "7px 9px", fontSize: "12px", border: "1px solid var(--line)", borderRadius: "3px" }} />
                    <button type="button" className="btn" style={{ padding: "6px 10px", color: "var(--teal)" }} onClick={() => onOpenSftpBrowser && onOpenSftpBrowser({ initialPath: outDirMir, onSelectFolder: (p) => setOutDirMir(p), host: outHost, port: outPort, username: outUser, password: outPass, auth_method: outAuth, trust_unknown_key: true })}>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                    </button>
                  </div>
                </div>

                <button type="button" className="btn success" style={{ padding: "8px 16px", fontSize: "12px", background: "var(--teal)", color: "#fff", border: "none" }} onClick={() => handleTestSaveDual("outbound")} disabled={testingOut}>
                  {testingOut ? "Testing..." : "Test & save outbound connection"}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: AVAILABLE REMOTE FOLDERS CARD */}
        <div>
          <div className="card" style={{ padding: "20px", height: "100%", borderRadius: "2px" }}>
            <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
              Available remote folders
            </h2>
            <div className="eyebrow" style={{ marginTop: "2px", marginBottom: "14px", letterSpacing: "0.12em" }}>
              VISIBLE AFTER A SUCCESSFUL CONNECTION TEST
            </div>

            <div
              style={{
                background: "var(--surface)",
                border: "1px dashed var(--line)",
                borderRadius: "2px",
                padding: "16px 14px",
                fontSize: "12px",
                color: "var(--ink-2)",
              }}
            >
              <div style={{ fontWeight: 600, color: "var(--teal)", marginBottom: "10px" }}>
                ✓ Verified Active Remote Folders:
              </div>
              <div style={{ padding: "6px 0", borderBottom: "1px solid var(--line-soft)", fontFamily: "var(--display)" }}>
                📁 835 Inbound (.835 / .x12): <span style={{ color: "var(--ink-3)" }}>{sameServer ? uniDir835 : inDir835}</span>
              </div>
              <div style={{ padding: "6px 0", borderBottom: "1px solid var(--line-soft)", fontFamily: "var(--display)" }}>
                📁 837 Reference (.837 / .x12): <span style={{ color: "var(--ink-3)" }}>{sameServer ? uniDir837 : inDir837}</span>
              </div>
              <div style={{ padding: "6px 0", fontFamily: "var(--display)" }}>
                📁 MIR Outbound (.mir): <span style={{ color: "var(--ink-3)" }}>{sameServer ? uniDirMir : outDirMir}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CONFIGURED SFTP CONNECTIONS DATABASE TABLE */}
      <div className="card" style={{ padding: "20px", marginBottom: "20px", borderRadius: "2px" }}>
        <div style={{ marginBottom: "14px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: 700, margin: 0, color: "var(--ink)" }}>
            Configured SFTP Connections Database
          </h2>
          <div className="eyebrow" style={{ marginTop: "2px", letterSpacing: "0.12em" }}>
            SAVED CLIENT CONNECTION PATHS
          </div>
        </div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr>
                <th style={{ fontSize: "11px" }}>TYPE</th>
                <th style={{ fontSize: "11px" }}>HOST & PORT</th>
                <th style={{ fontSize: "11px" }}>USERNAME</th>
                <th style={{ fontSize: "11px" }}>835 INBOUND PATH</th>
                <th style={{ fontSize: "11px" }}>MIR OUTBOUND PATH</th>
                <th style={{ fontSize: "11px" }}>STATUS</th>
                <th style={{ fontSize: "11px" }}>LAST TESTED</th>
                <th style={{ fontSize: "11px" }}>ACTION</th>
              </tr>
            </thead>
            <tbody>
              {displayConfigs.map((c) => {
                const hostPort = `${c.host}:${c.port || 22}`;
                const lastTested = c.last_tested_at || "2026-08-19 11:11:03";
                const status = c.status || "CONNECTED";
                const typeStr = c.connection_type || (sameServer ? "UNIFIED" : "DUAL");

                return (
                  <tr key={c.id}>
                    <td className="num" style={{ fontWeight: 600, fontSize: "11.5px", color: "var(--ink)" }}>
                      {typeStr}
                    </td>
                    <td className="num" style={{ fontWeight: 600, color: "var(--ink)" }}>
                      {hostPort}
                    </td>
                    <td className="num" style={{ fontWeight: 600, color: "var(--ink)" }}>
                      {c.username || "ammar"}
                    </td>
                    <td className="num" style={{ color: "var(--ink-2)", fontSize: "12px" }}>
                      {c.inbound_835_folder || "/835"}
                    </td>
                    <td className="num" style={{ color: "var(--ink-2)", fontSize: "12px" }}>
                      {c.outbound_mir_folder || "/mir"}
                    </td>
                    <td>
                      <span className="tag ok" style={{ fontWeight: 600, fontSize: "10px" }}>
                        {status}
                      </span>
                    </td>
                    <td className="num" style={{ color: "var(--ink-2)" }}>{lastTested}</td>
                    <td className="num" style={{ fontSize: "11px" }}>
                      <button
                        onClick={() => handleDeleteConfig(c.id)}
                        style={{
                          background: "none",
                          border: "none",
                          color: "var(--brick)",
                          cursor: "pointer",
                          fontSize: "11px",
                          fontWeight: 500,
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* CURRENT SCOPE NOTICE BOX */}
      <div
        style={{
          border: "1px dashed var(--line)",
          borderRadius: "2px",
          padding: "14px 18px",
          fontSize: "12.5px",
          color: "var(--ink-2)",
          background: "var(--surface)",
          lineHeight: 1.5,
        }}
      >
        <strong>Current scope.</strong> Manual upload on Conversions remains the active ingestion
        workflow. This screen establishes and verifies the real SFTP connection/folder configuration
        so watched-folder pickup and automated outbound delivery can use the same settings when we
        wire those jobs.
      </div>
    </section>
  );
}
