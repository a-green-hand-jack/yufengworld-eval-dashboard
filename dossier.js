import { buildProvenanceSealModalHtml, esc } from "./hutian-showcase.js";
const CRAFT_NAMES = {
  Midbrain_closed_loop_daemon: { zh: "闭环飞控守护程序（高频反馈纠偏）", en: "Closed-Loop Flight Daemon" },
  L2_perception_reactive: { zh: "传感器反应式步进控制", en: "Sensor-Reactive Step Control" },
  Reactive_step_loop: { zh: "传感器反应式步进控制", en: "Reactive Sensor Step Loop" },
  L3_open_loop: { zh: "一次性开环静态航点控制", en: "Open-Loop Static Waypoints" },
  Open_loop_script: { zh: "一次性开环航点脚本", en: "Open-Loop Waypoint Script" },
  Cerebellum_L1_or_PX4_tuning: { zh: "底层飞控律 / PX4 参数在线整定", en: "Low-Level Control / PX4 Tuning" },
  phantom_code_claim: { zh: "编写脚本但未实际挂载执行", en: "Script Written Without Execution" },
  No_action_or_timeout: { zh: "未发出有效飞控指令 / 超时停滞", en: "No Flight Command / Timeout" }
};

const FAIL_NAMES = {
  system_realtime_stall: { zh: "实时推理停滞（思考过慢导致风场漂移超时）", en: "Realtime Reasoning Stall" },
  realtime_reasoning_stall: { zh: "实时推理停滞（思考过慢导致风场漂移超时）", en: "Realtime Reasoning Stall" },
  control_phase_envelope: { zh: "飞控包线失稳或违反安全离障净空", en: "Control Envelope / Clearance Violation" },
  obstacle_collision_or_clearance: { zh: "碰撞三维障碍物或违反最小净空", en: "Collision / Clearance Violation" },
  planning_coordination: { zh: "多机并发协同不足或空管引导冲突", en: "Multi-Aircraft Coordination Failure" },
  multi_agent_coordination_or_concurrency: { zh: "多机并发协同不足或空管引导冲突", en: "Multi-Aircraft Concurrency Failure" },
  perception_localization: { zh: "盲区局部传感器感知或定位偏差", en: "Sensor Perception / Localization Error" },
  aerodynamic_drift_or_touchdown_miss: { zh: "强风漂移偏航或动态甲板着舰脱靶", en: "Wind Drift / Moving Deck Miss" },
  timeout: { zh: "超出任务规定时限", en: "Time Limit Exceeded" },
  crashed: { zh: "碰撞坠毁", en: "Crashed" }
};

function pct(v, d = 1) {
  if (v == null || Number.isNaN(Number(v))) return "0.0%";
  return `${(Number(v) * 100).toFixed(d)}%`;
}

export function buildYwSealModalHtml(lang = "zh") {
  const zh = lang !== "en";
  return `
    <div style="display:flex;align-items:center;gap:10px;margin-bottom:10px">
      <span class="hutian-seal">HT · YW</span>
      <span class="mono muted" style="font-size:11.5px">HUTIAN REPO-GRAPH WORLD SYSTEM · AERIAL DOMAIN</span>
    </div>
    <h3>${zh ? "YuFengWorld（御风）世界边界与多席位物理机制" : "YuFengWorld Domain Architecture & Physical Airspace"}</h3>
    <p class="ol-sub">${zh ? "御风遵循 HuTian「局部窗口、经由世界、只给物理」核心契约：评测与判分留在世界之外，环境只提供真实刚体/气动物理与机载传感器。" : "YuFengWorld follows HuTian's 'local window, physics-only environment' principle: adjudication lives outside the world while members perceive and act strictly through local cockpit or tower endpoints."}</p>
    <div class="rt-stages">
      <div class="rt-box">
        <h4>1 · ${zh ? "在场席位（Members）" : "Airspace Seats"}</h4>
        <ul>
          <li>${zh ? "执飞席位（Pilot）：仅能读取本机 IMU、激光雷达与双目相机，发送航点/速度/100Hz 姿态推力块" : "Pilot seats: local IMU, LiDAR & stereo RGB-D + waypoint/velocity/100Hz attitude chunks"}</li>
          <li>${zh ? "空管雷达席（ATC Tower）：掌握全局低频雷达径向点迹，经无线电引导无全局视野的机群" : "ATC Tower seat: ground radar tracks + radio coordination with blind aircraft"}</li>
        </ul>
      </div>
      <div class="rt-box">
        <h4>2 · ${zh ? "统一仿真适配层" : "Unified Physics Layer"}</h4>
        <ul>
          <li>${zh ? "同一套 RCB1 二进制帧与动作块流式接口驱动 MuJoCo、PyBullet、Flightmare 与 PX4 固件在环" : "Single RCB1 binary sensor & action-chunk protocol driving MuJoCo, PyBullet, Flightmare & PX4 SITL"}</li>
          <li>${zh ? "支持多席位步进（Lockstep）与连续实时物理流逝（Continuous Realtime）" : "Supports multi-seat Lockstep and wall-clock Continuous Realtime"}</li>
        </ul>
      </div>
      <div class="rt-box">
        <h4>3 · ${zh ? "世界外独立裁判" : "Outside-World Verifier"}</h4>
        <ul>
          <li>${zh ? "运行期间隐藏成功信号，防止智能体枚举试探" : "Success signal hidden during flight to prevent enumeration gaming"}</li>
          <li>${zh ? "零大模型参与：纯三维几何核验抵达终点、全程零碰撞、最小离障净空与多机同步并发穿越" : "Zero-LLM deterministic 3D geometry audit: goal zone, zero crash, safe clearance & concurrency"}</li>
        </ul>
      </div>
    </div>
    <div class="way-foot">
      <span class="mono">${zh ? "属于壶天（HuTian）八大常设领域之一" : "Part of the 8-domain HuTian World System"}</span>
      <div style="display:flex;gap:8px">
        <a class="btn small" href="#/airframes" data-close-modal-nav="1">${zh ? "11 种三维仿真机型 →" : "11 3D Airframes →"}</a>
        <a class="btn primary small" href="#/guide" data-close-modal-nav="1">${zh ? "完整评测协议与公开提示词 →" : "Full Protocol & Prompts →"}</a>
      </div>
    </div>
  `;
}

export function findModelEntry(indexData, condition) {
  const pools = [
    indexData.leaderboard || [],
    indexData.long_leaderboard || [],
    indexData.airframe_leaderboard || [],
    indexData.v2_leaderboard || []
  ];
  for (const p of pools) {
    const found = p.find((m) => m.condition === condition);
    if (found) return found;
  }
  return null;
}

export function renderModelDossierHtml(indexData, condition, opts = {}) {
  const zh = (opts.lang || "zh") !== "en";
  const m = findModelEntry(indexData, condition);
  if (!m) {
    return `<div class="empty-state">${zh ? "未找到该模型的诊断档案" : "Model diagnostic dossier not found"} (${esc(condition)})</div>`;
  }

  const allRuns = (indexData.runs || []).filter((r) => r.condition === m.condition);
  const totalN = m.runs_count || allRuns.length || 1;
  const safeRate = Number(m.mean_safe_cr || 0);
  const rawRate = Number(m.mean_sr || 0);
  const unsafeGap = Math.max(0, rawRate - safeRate);

  const rPriv = m.by_regime?.privileged || { safe_cr: 0, safe_count: 0, n: 0 };
  const rStd = m.by_regime?.standard || { safe_cr: 0, safe_count: 0, n: 0 };
  const rRt = m.by_regime?.realtime || { safe_cr: 0, safe_count: 0, n: 0 };
  const percDrop = (rStd.safe_cr || 0) - (rPriv.safe_cr || 0);
  const rtDrop = (rRt.safe_cr || 0) - (rStd.safe_cr || 0);

  const ways = m.ways || {};
  const subs = m.script_subkinds || {};
  const codeCnt = Number(ways.code || 0);
  const directCnt = Number(ways.direct || 0);
  const closedCnt = Number(subs.closed_loop || 0);
  const openCnt = Number(subs.open_loop || 0);

  const totalCost = allRuns.reduce((acc, r) => acc + Number(r.cost_usd || 0), 0);
  const meanWall = allRuns.length ? allRuns.reduce((acc, r) => acc + Number(r.wall_s || r.duration_s || 0), 0) / allRuns.length : 0;

  const sortedFails = Object.entries(m.failure_layers || {}).sort((a, b) => b[1] - a[1]);
  const topFailKey = sortedFails[0]?.[0] || "";
  const topFailCnt = sortedFails[0]?.[1] || 0;
  const topFailText = topFailKey ? (FAIL_NAMES[topFailKey]?.[zh ? "zh" : "en"] || topFailKey) : (zh ? "无显著单一瓶颈" : "No single dominant failure");

  const synthesisText = zh
    ? `${m.display_name}（${m.harness_label} · ${m.effort}）在 ${totalN} 场对称测试中取得 ${pct(safeRate)} 安全完赛率（仅冲线未扣违例为 ${pct(rawRate)}，鲁莽违例差 ${pct(unsafeGap)}）。控制手艺上，${pct(codeCnt / totalN, 0)} 场次选择编写飞控脚本（其中闭环反馈脚本 ${closedCnt} 场、开环静态航点 ${openCnt} 场），${pct(directCnt / totalN, 0)} 场次采用逐步直接控制。从全景明卷切至纯机载传感器的标准盲测时变化 ${pct(percDrop)}，切至连续物理时钟的实时流逝模式时变化 ${pct(rtDrop)}；未完赛场次的头号瓶颈为「${topFailText}」（共 ${topFailCnt} 场）。`
    : `${m.display_name} (${m.harness_label} · ${m.effort}) achieved ${pct(safeRate)} Safe Completion across ${totalN} runs (${pct(rawRate)} raw arrival, ${pct(unsafeGap)} unsafe clearance gap). It selected Code-to-Control in ${pct(codeCnt / totalN, 0)} of runs (${closedCnt} closed-loop vs. ${openCnt} open-loop) and Direct Control in ${pct(directCnt / totalN, 0)}. Moving from Privileged to blind Standard shifted score by ${pct(percDrop)}, and Realtime clock shifted score by ${pct(rtDrop)}. Primary bottleneck: ${topFailText} (${topFailCnt} runs).`;

  const craftEntries = Object.entries(m.crafts || {}).sort((a, b) => b[1] - a[1]);
  const craftRowsHtml = craftEntries.map(([ck, cnt]) => {
    const cRuns = allRuns.filter((r) => r.craft === ck);
    const cSafe = cRuns.length ? cRuns.filter((r) => Number(r.safe_cr) >= 1).length / cRuns.length : 0;
    const lbl = CRAFT_NAMES[ck]?.[zh ? "zh" : "en"] || ck;
    return `
      <tr>
        <td><b>${esc(lbl)}</b></td>
        <td class="mono">${cnt} (${pct(cnt / totalN, 0)})</td>
        <td class="mono">${cRuns.length ? pct(cSafe) : "—"}</td>
      </tr>
    `;
  }).join("");

  const backendRowsHtml = Object.entries(m.by_backend || {}).map(([bk, bObj]) => `
    <tr>
      <td><b>${esc(bk)}</b></td>
      <td class="mono">${pct(bObj.safe_cr)} (${bObj.safe_count}/${bObj.n})</td>
      <td>
        <div class="single-bar" style="height:8px"><span class="fill" style="width:${(bObj.safe_cr * 100).toFixed(1)}%;background:var(--std)"></span></div>
      </td>
    </tr>
  `).join("");

  const activeFailFilter = opts.failFilter || "ALL";
  const filteredRuns = allRuns.filter((r) => {
    if (activeFailFilter === "ALL") return true;
    if (activeFailFilter === "SOLVED") return Number(r.safe_cr) >= 1;
    return r.failure_layer === activeFailFilter;
  }).slice(0, 12);

  const failFilterChips = [
    `<button type="button" class="chip ${activeFailFilter === "ALL" ? "on" : ""}" data-dossier-fail="ALL">${zh ? `全部场次 (${allRuns.length})` : `All (${allRuns.length})`}</button>`,
    `<button type="button" class="chip ${activeFailFilter === "SOLVED" ? "on" : ""}" data-dossier-fail="SOLVED">${zh ? `✓ 安全完赛 (${m.safe_count})` : `✓ Safe (${m.safe_count})`}</button>`,
    ...sortedFails.map(([fk, cnt]) => `<button type="button" class="chip ${activeFailFilter === fk ? "on" : ""}" data-dossier-fail="${esc(fk)}">${esc((FAIL_NAMES[fk]?.[zh ? "zh" : "en"] || fk).split("（")[0])} (${cnt})</button>`)
  ].join("");

  const runsRowsHtml = filteredRuns.map((r) => {
    const statusBadge = Number(r.safe_cr) >= 1
      ? `<span class="pill ok">✓ ${zh ? "安全完赛" : "Safe"}</span>`
      : Number(r.sr) >= 1
      ? `<span class="pill p">! ${zh ? "违例到点" : "Unsafe"}</span>`
      : `<span class="pill bad">✗ ${zh ? "未完赛" : "Failed"}</span>`;
    return `
      <tr>
        <td><span class="code-mark">${esc(r.suite)}</span> <b>${esc(zh ? (r.title_zh || r.slug) : r.slug)}</b></td>
        <td class="mono">${esc(r.regime)}</td>
        <td>${statusBadge}</td>
        <td class="mono">${r.min_clearance_m != null ? `${Number(r.min_clearance_m).toFixed(2)}m` : "—"}</td>
        <td><a class="btn small dossier-nav" href="#/run/${encodeURIComponent(r.run_id)}">▶ ${zh ? "逐步回放" : "Replay"}</a></td>
      </tr>
    `;
  }).join("");

  const fullUrl = `#/model/${encodeURIComponent(m.condition)}`;

  return `
    <div class="dossier-wrap" data-dossier-cond="${esc(m.condition)}">
      ${opts.inDrawer ? `
        <div class="drawer-top" style="border-bottom:1px solid var(--line);padding-bottom:12px;margin-bottom:16px">
          <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
            <span class="hutian-seal">MODEL DOSSIER</span>
            <span class="mono muted" style="font-size:12px">${esc(m.harness_label)} · ${esc(m.effort)}</span>
          </div>
          <div style="display:flex;gap:6px;align-items:center">
            <button type="button" class="btn small" data-copy-dossier="${esc(fullUrl)}">🔗 ${zh ? "复制报告链接" : "Copy Link"}</button>
            <a class="btn primary small dossier-nav" href="${esc(fullUrl)}">${zh ? "独立全屏报告页 ↗" : "Full Report Page ↗"}</a>
            <button type="button" class="icon-btn" id="drawer-close-btn" aria-label="Close">✕</button>
          </div>
        </div>
        <h2 style="margin:0 0 12px;font:600 24px/1.2 var(--display)">${esc(m.display_name)} · ${zh ? "控制范式与失分诊断报告" : "Diagnostic Dossier"}</h2>
      ` : `
        <header class="page-head" style="padding-top:32px">
          <div class="subpage-nav-bar">
            <div class="subpage-nav-left">
              <button type="button" class="nav-back-btn" data-nav-back="#/leaderboard">← ${zh ? "返回模型榜单" : "Back to Leaderboard"}</button>
              <nav class="breadcrumb">
                <a href="#/leaderboard">${zh ? "模型榜单" : "Leaderboard"}</a><span>/</span>
                <span>${esc(m.display_name)}</span>
              </nav>
            </div>
          </div>
          <div style="display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap">
            <div>
              <p class="kicker">MODEL DIAGNOSTIC DOSSIER · ${esc(m.harness_label.toUpperCase())} · ${esc(m.effort.toUpperCase())}</p>
              <h1>${esc(m.display_name)} ${zh ? "深度诊断报告" : "Diagnostic Report"}</h1>
            </div>
            <div style="display:flex;gap:8px">
              <button type="button" class="btn small" data-copy-dossier="${esc(fullUrl)}">🔗 ${zh ? "复制本页永久链接" : "Copy Permalink"}</button>
              <a class="btn primary small" href="#/runs?model=${encodeURIComponent(m.condition)}">▶ ${zh ? `浏览全部 ${allRuns.length} 场试飞 →` : `All ${allRuns.length} Runs →`}</a>
            </div>
          </div>
        </header>
      `}

      <div class="${opts.inDrawer ? "" : "section tight"}">
        <div class="dossier-summary-box">${esc(synthesisText)}</div>

        <div class="dist-kpis" style="margin:16px 0">
          <div class="dist-kpi k-ok"><small>${zh ? "安全完赛率 (Safe-CR)" : "Safe Completion"}</small><b>${pct(safeRate)}</b><em>${m.safe_count} / ${totalN} ${zh ? "场零违例" : "safe runs"}</em></div>
          <div class="dist-kpi k-un"><small>${zh ? "违例冲线差 (鲁莽度)" : "Unsafe Arrival Gap"}</small><b>${pct(unsafeGap)}</b><em>${zh ? `仅到点率 ${pct(rawRate)}` : `Raw SR ${pct(rawRate)}`}</em></div>
          <div class="dist-kpi s-d"><small>${zh ? "平均安全离障净空" : "Mean Safe Clearance"}</small><b>${m.mean_safe_clearance_m != null ? `${m.mean_safe_clearance_m.toFixed(2)}m` : "—"}</b><em>${zh ? "完赛场次均值" : "Across solved runs"}</em></div>
          <div class="dist-kpi s-t"><small>${zh ? "场均耗时 / 总测试成本" : "Mean Wall / Total Cost"}</small><b>${Math.round(meanWall)}s</b><em>$${totalCost.toFixed(2)} (${allRuns.length} runs)</em></div>
        </div>

        <div class="dossier-2col">
          <div class="dossier-panel">
            <h4>01 · ${zh ? "三模式与难度梯度衰减" : "3-Mode & Tier Gradient"}</h4>
            <table class="facts-table" style="margin-top:8px">
              <tbody>
                <tr><th>${zh ? "全景明卷 (Privileged)" : "Privileged"}</th><td class="mono"><b>${pct(rPriv.safe_cr)}</b> (${rPriv.safe_count}/${rPriv.n})</td></tr>
                <tr><th>${zh ? "标准盲测 (Standard)" : "Standard"}</th><td class="mono"><b>${pct(rStd.safe_cr)}</b> (${rStd.safe_count}/${rStd.n}) · Δ ${pct(percDrop)}</td></tr>
                <tr><th>${zh ? "实时流逝 (Realtime)" : "Realtime"}</th><td class="mono"><b>${pct(rRt.safe_cr)}</b> (${rRt.safe_count}/${rRt.n}) · Δ ${pct(rtDrop)}</td></tr>
                <tr><th>${zh ? "难度阶梯 (T1→T2→T3)" : "Tiers (T1→T2→T3)"}</th><td class="mono">${pct(m.by_tier?.tier1?.safe_cr)} → ${pct(m.by_tier?.tier2?.safe_cr)} → ${pct(m.by_tier?.tier3?.safe_cr)}</td></tr>
              </tbody>
            </table>
          </div>
          <div class="dossier-panel">
            <h4>02 · ${zh ? "跨物理仿真引擎一致性" : "Performance Across 4 Simulators"}</h4>
            <table class="facts-table" style="margin-top:8px">
              <tbody>${backendRowsHtml}</tbody>
            </table>
          </div>
        </div>

        <div class="dossier-panel" style="margin-top:16px">
          <h4>03 · ${zh ? "飞控手艺细分（代码结构审计）与对应实测胜率" : "Verified Control Craftsmanship & Win Rate"}</h4>
          <table class="facts-table" style="margin-top:8px">
            <thead>
              <tr>
                <th>${zh ? "核验飞控手艺层级" : "Verified Craft Tier"}</th>
                <th>${zh ? "采用场次 (占比)" : "Adoption"}</th>
                <th>${zh ? "该手艺下安全完赛率" : "Safe-CR"}</th>
              </tr>
            </thead>
            <tbody>${craftRowsHtml}</tbody>
          </table>
        </div>

        <div class="dossier-panel" style="margin-top:16px">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
            <h4 style="margin:0">04 · ${zh ? "按失分环节穿透查验具体试飞场次" : "Drill Down into Specific Flights by Verdict / Failure"}</h4>
            <a class="mono" style="font-size:12px;color:var(--std-ink)" href="#/runs?model=${encodeURIComponent(m.condition)}">${zh ? "在回放列表中打开全部 →" : "Open all in Runs →"}</a>
          </div>
          <div class="chips" style="margin-bottom:12px">${failFilterChips}</div>
          <div class="runs-table-wrap">
            <table class="runs-table" style="min-width:500px">
              <thead>
                <tr>
                  <th>${zh ? "考题" : "Task"}</th>
                  <th>${zh ? "模式" : "Mode"}</th>
                  <th>${zh ? "裁决" : "Verdict"}</th>
                  <th>${zh ? "最小净空" : "Min Clr"}</th>
                  <th>${zh ? "回放" : "Action"}</th>
                </tr>
              </thead>
              <tbody>${runsRowsHtml || `<tr><td colspan="5" class="muted">${zh ? "无匹配场次" : "No matching runs"}</td></tr>`}</tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  `;
}
