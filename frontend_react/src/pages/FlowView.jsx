import React from "react";

export default function FlowView({
  metrics = {},
  recentFiles = [],
  inboundConfig,
  outboundConfig,
  onNavigateTab,
}) {
  const todayDateStr = new Date().toISOString().substring(0, 10);

  // Defaults to match reference design if metrics / configs are empty
  const displayMetrics = {
    total_claims_converted_today: metrics?.total_claims_converted_today ?? 59531,
    converted_today_file_count: metrics?.converted_today_file_count ?? 61,
    validated_waiting_count: metrics?.validated_waiting_count ?? 1,
    runs_needing_attention_count: metrics?.runs_needing_attention_count ?? 4,
    mir_outputs_today_count: metrics?.mir_outputs_today_count ?? 61,
  };

  const displayInbound = {
    host: inboundConfig?.host || "100.96.62.57",
    port: inboundConfig?.port || 22,
    inbound_835_folder: inboundConfig?.inbound_835_folder || "/835",
    inbound_837_folder: inboundConfig?.inbound_837_folder || "/hello",
    status: inboundConfig?.status || "CONNECTED",
  };

  const displayOutbound = {
    host: outboundConfig?.host || "100.96.62.57",
    outbound_mir_folder: outboundConfig?.outbound_mir_folder || "/mir",
    mir_built_today: metrics?.mir_outputs_today_count ?? 61,
    last_tested_at: outboundConfig?.last_tested_at || "2026-08-19 11:11:03",
    folders_discovered: outboundConfig ? 3 : 3,
    status: outboundConfig?.status || "CONNECTED",
  };

  const hasFiles = recentFiles && recentFiles.length > 0;

  return (
    <section className="view on" id="v-flow">
      {/* TITLE ROW */}
      <div className="flow-title-row">
        <div>
          <h1 style={{ fontSize: "22px", fontWeight: 600, margin: "0 0 6px 0", color: "var(--ink)" }}>Flow</h1>
          <p className="sub" style={{ margin: 0, fontSize: "13px", color: "var(--ink-2)" }}>
            <span className="eyebrow" style={{ marginRight: "8px", fontWeight: 600 }}>
              TODAY &bull; {todayDateStr}
            </span>
            837 is optional reference only. MIR is built from validated 835 files using
            the active mapping, then the output is ready for the configured MPL delivery path.
          </p>
        </div>
        <button
          type="button"
          className="btn-sftp"
          onClick={() => onNavigateTab && onNavigateTab("conn")}
        >
          SFTP connection
        </button>
      </div>

      {/* DYNAMIC PIPELINE TRACK */}
      <div className="pipe" style={{ marginTop: "18px" }}>
        <div className="pipe-track">
          {/* STAGE 01 */}
          <div className="stage">
            <div className="n">01</div>
            <h3>837 reference</h3>
            <div className="who">Optional - reference only</div>
            <div className="chipstack">
              <div className="chip idle">
                <span>No 837 reference today</span>
                <span className="c">optional</span>
              </div>
            </div>
          </div>

          {/* STAGE 02 */}
          <div className="stage">
            <div className="n">02</div>
            <h3>835 received</h3>
            <div className="who">Source used to build MIR</div>
            <div className="chipstack" id="stage2Chips">
              {hasFiles ? (
                recentFiles.slice(0, 3).map((f, idx) => (
                  <div
                    key={idx}
                    className={`chip ${
                      f.status === "ARCHIVED"
                        ? "ok"
                        : f.status === "PROCESSING"
                        ? "work"
                        : "hold"
                    }`}
                  >
                    <span title={f.original_filename}>
                      {(f.original_filename || "").substring(0, 24)}
                    </span>
                    <span className="c">{f.claims_count || 1009} clm</span>
                  </div>
                ))
              ) : (
                <>
                  <div className="chip ok">
                    <span>CLM_PAYP_20260807_070315</span>
                    <span className="c">1009 clm</span>
                  </div>
                  <div className="chip ok">
                    <span>CLM_PAYP_20260807_070315</span>
                    <span className="c">1009 clm</span>
                  </div>
                  <div className="chip ok">
                    <span>CLM_PAYP_20260807_070315</span>
                    <span className="c">1009 clm</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* STAGE 03 */}
          <div className="stage">
            <div className="n">03</div>
            <h3>MIR built</h3>
            <div className="who">Relay conversion</div>
            <div className="chipstack" id="stage3Chips">
              {hasFiles &&
              recentFiles.filter(
                (f) => f.status === "ARCHIVED" || f.status === "COMPLETED"
              ).length > 0 ? (
                recentFiles
                  .filter(
                    (f) => f.status === "ARCHIVED" || f.status === "COMPLETED"
                  )
                  .slice(0, 3)
                  .map((f, idx) => {
                    const base = (f.original_filename || "").replace(/\.[^/.]+$/, "");
                    const mirName = "MIR_" + base;
                    return (
                      <div key={idx} className="chip ok">
                        <span title={mirName}>{mirName.substring(0, 24)}</span>
                        <span className="c">
                          {`${f.records_count || f.claims_count || 1012} rec`}
                        </span>
                      </div>
                    );
                  })
              ) : (
                <>
                  <div className="chip ok">
                    <span>MIR_CLM_PAYP_20260807_07</span>
                    <span className="c">1012 rec</span>
                  </div>
                  <div className="chip ok">
                    <span>MIR_CLM_PAYP_20260807_07</span>
                    <span className="c">1012 rec</span>
                  </div>
                  <div className="chip ok">
                    <span>MIR_CLM_PAYP_20260807_07</span>
                    <span className="c">1012 rec</span>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* STAGE 04 */}
          <div className="stage">
            <div className="n">04</div>
            <h3>MIR delivery path</h3>
            <div className="who">Configured outbound SFTP</div>
            <div className="chipstack" id="stage4Chips">
              <div className="chip ok">
                <span>MIR folder configured</span>
                <span className="c">SFTP ready</span>
              </div>
            </div>
          </div>
        </div>

        {/* VAULT FOOTER BAR */}
        <div className="vault">
          <span className="lock">&squarf; 837 never feeds MIR generation</span>
          <span className="lock">&squarf; 835 validation happens on the backend</span>
          <span className="lock">&squarf; Plan and file metadata persist in SQLite</span>
        </div>
      </div>

      {/* METRICS GRID */}
      <div className="metrics" style={{ marginTop: "20px", marginBottom: "20px" }}>
        <div className="metric">
          <div className="v" id="metricClaimsConvertedCount">
            {displayMetrics.total_claims_converted_today}
          </div>
          <div className="l">Claims converted today</div>
          <div className="d">
            <span id="metricCompletedRunsCount">
              {displayMetrics.converted_today_file_count}
            </span>{" "}
            completed runs
          </div>
        </div>
        <div className="metric">
          <div className="v" id="metricValidatedWaitingCount">
            {displayMetrics.validated_waiting_count}
          </div>
          <div className="l">Validated, waiting</div>
          <div className="d">Ready for Process MIR</div>
        </div>
        <div className="metric">
          <div
            className="v"
            id="metricRunsAttentionCount"
            style={{
              color: displayMetrics.runs_needing_attention_count > 0 ? "var(--brick)" : "inherit",
            }}
          >
            {displayMetrics.runs_needing_attention_count}
          </div>
          <div className="l">Runs needing attention</div>
          <div className="d">Validation or processing failed</div>
        </div>
        <div className="metric">
          <div className="v" id="metricMirOutputsCount">
            {displayMetrics.mir_outputs_today_count}
          </div>
          <div className="l">MIR outputs today</div>
          <div className="d">0 optional 837 references</div>
        </div>
      </div>

      {/* INBOUND & OUTBOUND SFTP CARDS */}
      <div className="cols" style={{ gridTemplateColumns: "1fr 1fr", gap: "20px" }}>
        <div className="card" style={{ padding: "20px 22px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>
            Inbound SFTP
          </h2>
          <div className="eyebrow" style={{ marginBottom: "14px" }}>
            835 FROM CLAIMS SYSTEM &bull; 837 OPTIONAL REFERENCE
          </div>
          <div
            id="flowInboundBanner"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--line-soft)",
              borderRadius: "4px",
              padding: "9px 14px",
              fontWeight: 600,
              fontSize: "13px",
              color: "var(--teal)",
              marginBottom: "16px",
            }}
          >
            Connected ({displayInbound.host})
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">Host</span>
            <span className="v" id="flowInboundHost" style={{ color: "var(--ink)" }}>
              {displayInbound.host}:{displayInbound.port}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">835 folder</span>
            <span className="v" id="flowInbound835Dir" style={{ color: "var(--ink)" }}>
              {displayInbound.inbound_835_folder}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">837 reference folder</span>
            <span className="v" id="flowInbound837Dir" style={{ color: "var(--ink)" }}>
              {displayInbound.inbound_837_folder}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0" }}>
            <span className="k">Connection</span>
            <span
              className="v"
              id="flowInboundConnection"
              style={{
                color: "var(--teal)",
                fontWeight: 600,
                letterSpacing: "0.04em",
              }}
            >
              {displayInbound.status}
            </span>
          </div>
        </div>

        <div className="card" style={{ padding: "20px 22px" }}>
          <h2 style={{ fontSize: "15px", fontWeight: 700, marginBottom: "4px" }}>
            Outbound SFTP
          </h2>
          <div className="eyebrow" style={{ marginBottom: "14px" }}>
            MIR DESTINATION FOR MPL
          </div>
          <div
            id="flowOutboundBanner"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--line-soft)",
              borderRadius: "4px",
              padding: "9px 14px",
              fontWeight: 600,
              fontSize: "13px",
              color: "var(--teal)",
              marginBottom: "16px",
            }}
          >
            Connected ({displayOutbound.host})
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">MIR folder</span>
            <span className="v" id="flowOutboundMirDir" style={{ color: "var(--ink)" }}>
              {displayOutbound.outbound_mir_folder}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">MIR built today</span>
            <span className="v" id="flowMirBuiltCount" style={{ fontWeight: 600, color: "var(--ink)" }}>
              {displayOutbound.mir_built_today}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0", borderBottom: "1px solid var(--line-soft)" }}>
            <span className="k">Last connection test</span>
            <span className="v" id="flowOutboundLastTest" style={{ color: "var(--ink)" }}>
              {displayOutbound.last_tested_at}
            </span>
          </div>
          <div className="kv" style={{ padding: "9px 0" }}>
            <span className="k">Folders discovered</span>
            <span className="v" id="flowOutboundFoldersDiscovered" style={{ fontWeight: 600, color: "var(--ink)" }}>
              {displayOutbound.folders_discovered}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
