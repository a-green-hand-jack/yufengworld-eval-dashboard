import { createPageToc, symmetricGridClass } from "./hutian-showcase.js";
import { renderStaticAirframe3DSvg, mountAirframeHangar3D, mountTaskAirspace3D, hydrateCadThumbnails, mountRegimeComparisonDemo } from "./sim3d.js";
import { buildYwSealModalHtml, renderModelDossierHtml } from "./dossier.js";

const VENDOR_ICONS = {
  openai: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9.205 8.658v-2.26c0-.19.072-.333.238-.428l4.543-2.616c.619-.357 1.356-.523 2.117-.523 2.854 0 4.662 2.212 4.662 4.566 0 .167 0 .357-.024.547l-4.71-2.759a.797.797 0 00-.856 0l-5.97 3.473zm10.609 8.8V12.06c0-.333-.143-.57-.429-.737l-5.97-3.473 1.95-1.118a.433.433 0 01.476 0l4.543 2.617c1.309.76 2.189 2.378 2.189 3.948 0 1.808-1.07 3.473-2.76 4.163zM7.802 12.703l-1.95-1.142c-.167-.095-.239-.238-.239-.428V5.899c0-2.545 1.95-4.472 4.591-4.472 1 0 1.927.333 2.712.928L8.23 5.067c-.285.166-.428.404-.428.737v6.898zM12 15.128l-2.795-1.57v-3.33L12 8.658l2.795 1.57v3.33L12 15.128zm1.796 7.23c-1 0-1.927-.332-2.712-.927l4.686-2.712c.285-.166.428-.404.428-.737v-6.898l1.974 1.142c.167.095.238.238.238.428v5.233c0 2.545-1.974 4.472-4.614 4.472zm-5.637-5.303l-4.544-2.617c-1.308-.761-2.188-2.378-2.188-3.948A4.482 4.482 0 014.21 6.327v5.423c0 .333.143.571.428.738l5.947 3.449-1.95 1.118a.432.432 0 01-.476 0zm-.262 3.9c-2.688 0-4.662-2.021-4.662-4.519 0-.19.024-.38.047-.57l4.686 2.71c.286.167.571.167.856 0l5.97-3.448v2.26c0 .19-.07.333-.237.428l-4.543 2.616c-.619.357-1.356.523-2.117.523zm5.899 2.83a5.947 5.947 0 005.827-4.756C22.287 18.339 24 15.84 24 13.296c0-1.665-.713-3.282-1.998-4.448.119-.5.19-.999.19-1.498 0-3.401-2.759-5.947-5.946-5.947-.642 0-1.26.095-1.88.31A5.962 5.962 0 0010.205 0a5.947 5.947 0 00-5.827 4.757C1.713 5.447 0 7.945 0 10.49c0 1.666.713 3.283 1.998 4.448-.119.5-.19 1-.19 1.499 0 3.401 2.759 5.946 5.946 5.946.642 0 1.26-.095 1.88-.309a5.96 5.96 0 004.162 1.713z"/></svg>',
  google: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20.616 10.835a14.147 14.147 0 01-4.45-3.001 14.111 14.111 0 01-3.678-6.452.503.503 0 00-.975 0 14.134 14.134 0 01-3.679 6.452 14.155 14.155 0 01-4.45 3.001c-.65.28-1.318.505-2.002.678a.502.502 0 000 .975c.684.172 1.35.397 2.002.677a14.147 14.147 0 014.45 3.001 14.112 14.112 0 013.679 6.453.502.502 0 00.975 0c.172-.685.397-1.351.677-2.003a14.145 14.145 0 013.001-4.45 14.113 14.113 0 016.453-3.678.503.503 0 000-.975 13.245 13.245 0 01-2.003-.678z"/></svg>',
  anthropic: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.709 15.955l4.72-2.647.08-.23-.08-.128H9.2l-.79-.048-2.698-.073-2.339-.097-2.266-.122-.571-.121L0 11.784l.055-.352.48-.321.686.06 1.52.103 2.278.158 1.652.097 2.449.255h.389l.055-.157-.134-.098-.103-.097-2.358-1.596-2.552-1.688-1.336-.972-.724-.491-.364-.462-.158-1.008.656-.722.881.06.225.061.893.686 1.908 1.476 2.491 1.833.365.304.145-.103.019-.073-.164-.274-1.355-2.446-1.446-2.49-.644-1.032-.17-.619a2.97 2.97 0 01-.104-.729L6.283.134 6.696 0l.996.134.42.364.62 1.414 1.002 2.229 1.555 3.03.456.898.243.832.091.255h.158V9.01l.128-1.706.237-2.095.23-2.695.08-.76.376-.91.747-.492.584.28.48.685-.067.444-.286 1.851-.559 2.903-.364 1.942h.212l.243-.242.985-1.306 1.652-2.064.73-.82.85-.904.547-.431h1.033l.76 1.129-.34 1.166-1.064 1.347-.881 1.142-1.264 1.7-.79 1.36.073.11.188-.02 2.856-.606 1.543-.28 1.841-.315.833.388.091.395-.328.807-1.969.486-2.309.462-3.439.813-.042.03.049.061 1.549.146.662.036h1.622l3.02.225.79.522.474.638-.079.485-1.215.62-1.64-.389-3.829-.91-1.312-.329h-.182v.11l1.093 1.068 2.006 1.81 2.509 2.33.127.578-.322.455-.34-.049-2.205-1.657-.851-.747-1.926-1.62h-.128v.17l.444.649 2.345 3.521.122 1.08-.17.353-.608.213-.668-.122-1.374-1.925-1.415-2.167-1.143-1.943-.14.08-.674 7.254-.316.37-.729.28-.607-.461-.322-.747.322-1.476.389-1.924.315-1.53.286-1.9.17-.632-.012-.042-.14.018-1.434 1.967-2.18 2.945-1.726 1.845-.414.164-.717-.37.067-.662.401-.589 2.388-3.036 1.44-1.882.93-1.086-.006-.158h-.055L4.132 18.56l-1.13.146-.487-.456.061-.746.231-.243 1.908-1.312-.006.006z"/></svg>',
  deepseek: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M23.748 4.482c-.254-.124-.364.113-.512.234-.051.039-.094.09-.137.136-.372.397-.806.657-1.373.626-.829-.046-1.537.214-2.163.848-.133-.782-.575-1.248-1.247-1.548-.352-.156-.708-.311-.955-.65-.172-.241-.219-.51-.305-.774-.055-.16-.11-.323-.293-.35-.2-.031-.278.136-.356.276-.313.572-.434 1.202-.422 1.84.027 1.436.633 2.58 1.838 3.393.137.093.172.187.129.323-.082.28-.18.552-.266.833-.055.179-.137.217-.329.14a5.526 5.526 0 01-1.736-1.18c-.857-.828-1.631-1.742-2.597-2.458a11.365 11.365 0 00-.689-.471c-.985-.957.13-1.743.388-1.836.27-.098.093-.432-.779-.428-.872.004-1.67.295-2.687.684a3.055 3.055 0 01-.465.137 9.597 9.597 0 00-2.883-.102c-1.885.21-3.39 1.102-4.497 2.623C.082 8.606-.231 10.684.152 12.85c.403 2.284 1.569 4.175 3.36 5.653 1.858 1.533 3.997 2.284 6.438 2.14 1.482-.085 3.133-.284 4.994-1.86.47.234.962.327 1.78.397.63.059 1.236-.03 1.705-.128.735-.156.684-.837.419-.961-2.155-1.004-1.682-.595-2.113-.926 1.096-1.296 2.746-2.642 3.392-7.003.05-.347.007-.565 0-.845-.004-.17.035-.237.23-.256a4.173 4.173 0 001.545-.475c1.396-.763 1.96-2.015 2.093-3.517.02-.23-.004-.467-.247-.588z"/></svg>',
  moonshot: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.846 0a1.923 1.923 0 110 3.846H20.15a.226.226 0 01-.227-.226V1.923C19.923.861 20.784 0 21.846 0z"/><path d="M11.065 11.199l7.257-7.2c.137-.136.06-.41-.116-.41H14.3a.164.164 0 00-.117.051l-7.82 7.756c-.122.12-.302.013-.302-.179V3.82c0-.127-.083-.23-.185-.23H3.186c-.103 0-.186.103-.186.23V19.77c0 .128.083.23.186.23h2.69c.103 0 .186-.102.186-.23v-3.25c0-.069.025-.135.069-.178l2.424-2.406a.158.158 0 01.205-.023l6.484 4.772a7.677 7.677 0 003.453 1.283c.108.012.2-.095.2-.23v-3.06c0-.117-.07-.212-.164-.227a5.028 5.028 0 01-2.027-.807l-5.613-4.064c-.117-.078-.132-.279-.028-.381z"/></svg>',
  qwen: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12.604 1.34c.393.69.784 1.382 1.174 2.075a.18.18 0 00.157.091h5.552c.174 0 .322.11.446.327l1.454 2.57c.19.337.24.478.024.837-.26.43-.513.864-.76 1.3l-.367.658c-.106.196-.223.28-.04.512l2.652 4.637c.172.301.111.494-.043.77-.437.785-.882 1.564-1.335 2.34-.159.272-.352.375-.68.37-.777-.016-1.552-.01-2.327.016a.099.099 0 00-.081.05 575.097 575.097 0 01-2.705 4.74c-.169.293-.38.363-.725.364-.997.003-2.002.004-3.017.002a.537.537 0 01-.465-.271l-1.335-2.323a.09.09 0 00-.083-.049H4.982c-.285.03-.553-.001-.805-.092l-1.603-2.77a.543.543 0 01-.002-.54l1.207-2.12a.198.198 0 000-.197 550.951 550.951 0 01-1.875-3.272l-.79-1.395c-.16-.31-.173-.496.095-.965.465-.813.927-1.625 1.387-2.436.132-.234.304-.334.584-.335a338.3 338.3 0 012.589-.001.124.124 0 00.107-.063l2.806-4.895a.488.488 0 01.422-.246c.524-.001 1.053 0 1.583-.006L11.704 1c.341-.003.724.032.9.34z"/></svg>',
  zhipu: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9.5" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 8.5h8l-8 7h8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  minimax: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 17V7l4 5 4-5 4 5 4-5v10" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  other: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/></svg>'
};

const ACTION_KINDS = {
  flight: {
    zh: "飞控指令",
    en: "Flight",
    verb_zh: "驱动航空器执行飞控动作",
    verb_en: "drives the aircraft",
    color: "var(--k-flight)",
    icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2L4.5 20.29l.71.71L12 18l6.79 3 .71-.71z"/></svg>'
  },
  look: {
    zh: "感知与看图",
    en: "Look",
    verb_zh: "读取传感器或观测机载相机",
    verb_en: "reads sensors / camera",
    color: "var(--k-look)",
    icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z"/><circle cx="12" cy="12" r="3"/></svg>'
  },
  edit: {
    zh: "编写代码",
    en: "Edit",
    verb_zh: "编写或修改飞控脚本",
    verb_en: "edits its code",
    color: "var(--k-edit)",
    icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h4L19 9l-4-4L4 16v4Z"/><path d="M13.5 6.5l4 4"/></svg>'
  },
  shell: {
    zh: "终端命令",
    en: "Shell",
    verb_zh: "运行沙盒终端命令",
    verb_en: "runs a command",
    color: "var(--k-shell)",
    icon: '<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="18" height="15" rx="2"/><path d="M7 10l3 2.5L7 15M12.5 15H17"/></svg>'
  }
};

const WAY_LABELS = {
  direct: { zh: "直接控制 (Direct Control)", short_zh: "直接控制", en: "Direct Control", short_en: "Direct" },
  code: { zh: "编写脚本控制 (Code to Control)", short_zh: "编写脚本控制", en: "Code to Control", short_en: "Code" },
  train: { zh: "训练策略控制 (Train a Policy)", short_zh: "训练策略", en: "Train a Policy to Control", short_en: "Train Policy" }
};

const SCRIPT_SUBKIND_LABELS = {
  closed_loop: { zh: "闭环传感器反馈脚本", short_zh: "闭环反馈脚本", en: "Closed-Loop Feedback Script", short_en: "Closed-Loop" },
  open_loop: { zh: "开环静态航点脚本", short_zh: "开环航点脚本", en: "Open-Loop Waypoint Script", short_en: "Open-Loop" }
};

const CRAFT_LABELS = {
  Midbrain_closed_loop_daemon: { zh: "闭环飞控守护程序（后台高频纠偏）", en: "Closed-Loop Flight Daemon" },
  L2_perception_reactive: { zh: "传感器反应式步进控制", en: "Sensor-Reactive Step Control" },
  Reactive_step_loop: { zh: "传感器反应式步进控制", en: "Reactive Sensor Step Loop" },
  L3_open_loop: { zh: "一次性开环静态航点控制", en: "Open-Loop Static Waypoints" },
  Open_loop_script: { zh: "一次性开环航点脚本", en: "Open-Loop Waypoint Script" },
  Cerebellum_L1_or_PX4_tuning: { zh: "底层飞控律 / PX4 参数整定", en: "Low-Level Control / PX4 Tuning" },
  phantom_code_claim: { zh: "编写飞控脚本但未挂载执行", en: "Script Written Without Execution" },
  No_action_or_timeout: { zh: "未发出有效飞控指令 / 超时停滞", en: "No Flight Command / Timeout" },
  L2: { zh: "闭环飞控程序", en: "Closed-Loop Script" },
  L3: { zh: "开环航点指令", en: "Open-Loop Waypoints" }
};

const FAILURE_LABELS = {
  system_realtime_stall: { zh: "实时推理停滞（思考过慢导致超时漂移）", en: "Realtime Reasoning Stall" },
  realtime_reasoning_stall: { zh: "实时推理停滞（思考过慢导致超时漂移）", en: "Realtime Reasoning Stall" },
  control_phase_envelope: { zh: "飞控包线失稳或违反安全离障净空", en: "Control Envelope / Clearance Violation" },
  obstacle_collision_or_clearance: { zh: "碰撞障碍物或违反安全离障净空", en: "Collision / Clearance Violation" },
  planning_coordination: { zh: "双机并发协同不足或空管引导冲突", en: "Multi-Aircraft Coordination Failure" },
  multi_agent_coordination_or_concurrency: { zh: "双机并发协同不足或空管引导冲突", en: "Multi-Aircraft Concurrency Failure" },
  perception_localization: { zh: "盲区传感器感知或定位偏差", en: "Sensor Perception / Localization Error" },
  aerodynamic_drift_or_touchdown_miss: { zh: "风场漂移偏航或移动甲板着舰脱靶", en: "Wind Drift / Deck Miss" },
  timeout: { zh: "超出任务规定时限", en: "Time Limit Exceeded" },
  crashed: { zh: "碰撞坠毁", en: "Crashed" },
  none: { zh: "无故障（安全完赛）", en: "Solved Safely" }
};

const SENSOR_LABELS = {
  lidar: { zh: "机载激光雷达", en: "Onboard LiDAR" },
  rgb_camera: { zh: "机载彩色相机", en: "RGB Camera" },
  depth_camera: { zh: "双目深度相机", en: "Stereo Depth" },
  airborne_radar: { zh: "机载毫米波雷达", en: "Airborne Radar" },
  ground_radar_tower: { zh: "地面空管雷达塔台", en: "ATC Ground Radar" }
};

const AIRFRAME_FALLBACK = {
  micro_quad: { id: "micro_quad", family: "multirotor", short_zh: "微型涵道四旋翼", short_en: "Micro Quad" },
  racing_quad: { id: "racing_quad", family: "multirotor", short_zh: "5寸竞速四旋翼", short_en: "Racing Quad" },
  quadrotor: { id: "quadrotor", family: "multirotor", short_zh: "标准四旋翼", short_en: "Quadrotor" },
  hexarotor: { id: "hexarotor", family: "multirotor", short_zh: "中型六旋翼", short_en: "Hexarotor" },
  octorotor: { id: "octorotor", family: "multirotor", short_zh: "重载八旋翼", short_en: "Octorotor" },
  fixed_wing: { id: "fixed_wing", family: "fixed_wing", short_zh: "常规固定翼", short_en: "Fixed-Wing" },
  standard_vtol: { id: "standard_vtol", family: "vtol", short_zh: "标准复合翼", short_en: "Standard VTOL" },
  tiltrotor: { id: "tiltrotor", family: "vtol", short_zh: "倾转旋翼机", short_en: "Tiltrotor" },
  tailsitter: { id: "tailsitter", family: "vtol", short_zh: "尾座式飞翼", short_en: "Tailsitter" },
  omnicopter: { id: "omnicopter", family: "special", short_zh: "八桨全向机", short_en: "Omnicopter" },
  slung_quad: { id: "slung_quad", family: "special", short_zh: "吊挂四旋翼", short_en: "Slung Quad" }
};

const SIM_SHORT_LABELS = {
  mujoco: "MuJoCo",
  pybullet: "PyBullet",
  flightmare: "Flightmare",
  px4: "PX4 + Gazebo",
  isaac: "Isaac Sim",
  projectairsim: "ProjectAirSim"
};

const state = {
  lang: localStorage.getItem("ywe-lang") || "zh",
  theme: "light",
  dataBase: "./data/",
  strings: {},
  index: null,
  taskCache: new Map(),
  runCache: new Map(),
  lbTrack: "core",
  lbMode: "overall",
  lbMetric: "safe_cr",
  lbHarness: "ALL",
  lbExpanded: null,
  matrixMode: "overall",
  suiteDetailMode: "overall",
  afFamily: "ALL",
  tasksCollection: "ALL",
  tasksSuite: "ALL",
  tasksTier: "ALL",
  tasksSim: "ALL",
  tasksAirframe: "ALL",
  tasksQuery: "",
  drawerTaskId: "",
  pkgTab: "instructions",
  pkgBriefMode: "standard",
  pkgRawMd: false,
  taskSelectedRunId: "",
  taskSeatMode: "world",
  runsModel: "ALL",
  runsMode: "ALL",
  runsSuite: "ALL",
  runsAirframe: "ALL",
  runsStatus: "ALL",
  runsQuery: "",
  runsView: localStorage.getItem("ywe-runs-view") || "list",
  runsPage: 1,
  promptRole: "author",
  promptDocIdx: 0,
  promptRawMd: false,
  runOutTab: "world",
  runLayout: localStorage.getItem("ywe-run-layout-v2") || "theater",
  runSplitPct: Math.min(72, Math.max(26, Number(localStorage.getItem("ywe-run-split")) || 46)),
  runStageSplitPct: Math.min(68, Math.max(32, Number(localStorage.getItem("ywe-run-stage-split")) || 50)),
  runOutHeight: Math.min(860, Math.max(260, Number(localStorage.getItem("ywe-run-outh")) || 440)),
  runLogHeight: Math.min(920, Math.max(260, Number(localStorage.getItem("ywe-run-logh")) || 500)),
  runCamChannel: "rgb",
  runRadarUp: "north",
  runEgoAircraft: "",
  runSeatMode: "auto",
  runTowerStation: "",
  runOutExpanded: false,
  runEyeCollapsed: false,
  runSync3d: true,
  runUnfoldAll: false,
  runOutViewMode: localStorage.getItem("ywe-run-outview") || "both",
  runClockAxis: "sim",
  runSimSpeed: 1,
  distMode: "overall",
  distModel: "ALL",
  carTab: "suites",
  carPage: 0,
  carPaused: false,
  dossierCond: "",
  dossierFail: "ALL",
  refFixes: {},
  auditReports: { by_run: {}, by_cond: {} },
  tocCollapsed: localStorage.getItem("ywe-toc-collapsed") === "1",
  homeSuitesFilter: "ALL",
  labAirframe: "quadrotor",
  guideDemoMode: "standard",
  taskAutoPlayMode: "",
  navStack: [],
  _poppingNav: false
};

let activeTocObserver = null;

let activeRunTimer = null;
let activeRunRaf = null;
let activeCarouselTimer = null;
let activeResizeObserver = null;
let activeRunMsgHandler = null;
let lastAppliedHash = null;

function syncHashSilently(nextHash) {
  history.replaceState(null, "", nextHash);
  lastAppliedHash = String(nextHash || "").replace(/^#/, "") || "/";
}

function renderCustomSelect(id, curVal, options) {
  const list = options || [];
  const active = list.find((o) => String(o.value) === String(curVal)) || list[0] || { value: "", label: "" };
  const optsHtml = list.map((o) => {
    const isOn = String(o.value) === String(active.value);
    return `<button type="button" class="cselect-opt ${isOn ? "on" : ""}" role="option" aria-selected="${isOn}" data-cselect-val="${esc(o.value)}">
      <span>${esc(o.label)}</span>
      <i class="cselect-chk">✓</i>
    </button>`;
  }).join("");
  return `<div class="cselect" id="${esc(id)}" data-cselect="${esc(id)}">
    <button type="button" class="cselect-btn" aria-haspopup="listbox" aria-expanded="false">
      <span class="cselect-lbl">${esc(active.label)}</span>
      <svg class="cselect-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m6 9 6 6 6-6"/></svg>
    </button>
    <div class="cselect-menu" role="listbox" hidden>${optsHtml}</div>
  </div>`;
}

function closeAllCustomSelects(exceptEl = null) {
  let closedAny = false;
  document.querySelectorAll(".cselect.open").forEach((el) => {
    if (exceptEl && el === exceptEl) return;
    el.classList.remove("open");
    const btn = el.querySelector(".cselect-btn");
    const menu = el.querySelector(".cselect-menu");
    if (btn) btn.setAttribute("aria-expanded", "false");
    if (menu) menu.hidden = true;
    closedAny = true;
  });
  return closedAny;
}

function bindCustomSelect(id, onChange) {
  const wrap = document.getElementById(id);
  if (!wrap) return;
  const btn = wrap.querySelector(".cselect-btn");
  const menu = wrap.querySelector(".cselect-menu");
  if (!btn || !menu) return;
  btn.addEventListener("click", (e) => {
    e.preventDefault();
    e.stopPropagation();
    const willOpen = !wrap.classList.contains("open");
    closeAllCustomSelects(wrap);
    wrap.classList.remove("align-right");
    wrap.classList.toggle("open", willOpen);
    menu.hidden = !willOpen;
    btn.setAttribute("aria-expanded", String(willOpen));
    if (willOpen) {
      const r = menu.getBoundingClientRect();
      if (r.right > window.innerWidth - 12 && r.left > 12) {
        wrap.classList.add("align-right");
      }
    }
  });
  wrap.querySelectorAll("[data-cselect-val]").forEach((opt) => {
    opt.addEventListener("click", (e) => {
      e.preventDefault();
      e.stopPropagation();
      const val = opt.getAttribute("data-cselect-val") ?? "";
      closeAllCustomSelects();
      onChange(val);
    });
  });
}

function clearRunTimer() {
  if (activeRunTimer) {
    clearTimeout(activeRunTimer);
    activeRunTimer = null;
  }
  if (activeRunRaf) {
    cancelAnimationFrame(activeRunRaf);
    activeRunRaf = null;
  }
}

function stopRunPlayback() {
  clearRunTimer();
  if (activeResizeObserver) {
    activeResizeObserver.disconnect();
    activeResizeObserver = null;
  }
  if (activeRunMsgHandler) {
    window.removeEventListener("message", activeRunMsgHandler);
    activeRunMsgHandler = null;
  }
  document.body.classList.remove("is-resizing");
}

function extractStructuredBlocksFromOutput(rawText) {
  if (!rawText || rawText.length < 12) return [];
  const found = [];
  const tryParseChunk = (chunk) => {
    const trimmed = chunk.trim();
    if (!trimmed.startsWith("{") || !trimmed.endsWith("}")) return;
    try {
      const obj = JSON.parse(trimmed);
      if (obj && typeof obj === "object") {
        found.push(obj);
        return;
      }
    } catch (_) {}
    try {
      const pyNorm = trimmed
        .replace(/\bNone\b/g, "null")
        .replace(/\bTrue\b/g, "true")
        .replace(/\bFalse\b/g, "false")
        .replace(/\(/g, "[")
        .replace(/\)/g, "]")
        .replace(/'([^'\\]*(?:\\.[^'\\]*)*)'/g, (_, inner) => `"${inner.replace(/"/g, '\\"')}"`);
      const obj2 = JSON.parse(pyNorm);
      if (obj2 && typeof obj2 === "object") found.push(obj2);
    } catch (_) {}
  };

  let depth = 0;
  let startIdx = -1;
  let inStr = null;
  let escNext = false;
  const lim = Math.min(rawText.length, 18000);
  for (let i = 0; i < lim; i++) {
    const ch = rawText[i];
    if (escNext) { escNext = false; continue; }
    if (ch === "\\" && inStr) { escNext = true; continue; }
    if ((ch === '"' || ch === "'") && (!inStr || inStr === ch)) {
      inStr = inStr ? null : ch;
      continue;
    }
    if (inStr) continue;
    if (ch === "{") {
      if (depth === 0) startIdx = i;
      depth++;
    } else if (ch === "}") {
      depth--;
      if (depth === 0 && startIdx >= 0) {
        tryParseChunk(rawText.slice(startIdx, i + 1));
        startIdx = -1;
        if (found.length >= 6) break;
      } else if (depth < 0) {
        depth = 0;
        startIdx = -1;
      }
    }
  }
  return found;
}

function renderMiniLidarRoseSvg(obstacles, headingDeg = 0, zh = true) {
  if (!Array.isArray(obstacles) || !obstacles.length) return "";
  const valid = obstacles.filter((o) => o && typeof o.bearing_deg === "number" && typeof o.distance === "number");
  if (!valid.length) return "";
  const maxR = 25;
  const cx = 34, cy = 34, R = 27;
  let minObs = valid[0];
  const arcs = valid.map((o) => {
    if (o.distance < minObs.distance) minObs = o;
    const dClamped = Math.max(0.4, Math.min(maxR, Number(o.distance)));
    const rPx = (dClamped / maxR) * R;
    const bRad = (Number(o.bearing_deg) - 90) * (Math.PI / 180);
    const span = (13 * Math.PI) / 180;
    const x0 = (cx + Math.cos(bRad - span) * rPx).toFixed(1);
    const y0 = (cy + Math.sin(bRad - span) * rPx).toFixed(1);
    const x1 = (cx + Math.cos(bRad + span) * rPx).toFixed(1);
    const y1 = (cy + Math.sin(bRad + span) * rPx).toFixed(1);
    const col = o.distance < 2.2 ? "#c93b2b" : (o.distance < 6.0 ? "#d97706" : "#147a50");
    return `<path d="M ${x0} ${y0} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 1 ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="3.2" stroke-linecap="round"/>`;
  }).join("");
  const hRad = Number(headingDeg || 0) * (Math.PI / 180);
  const nx = (cx + Math.sin(hRad) * 9).toFixed(1);
  const ny = (cy - Math.cos(hRad) * 9).toFixed(1);
  return `
    <div class="ro-lidar-mini">
      <svg width="68" height="68" viewBox="0 0 68 68" aria-label="360 LiDAR Rose">
        <circle cx="34" cy="34" r="27" fill="#f8fafc" stroke="#d5dce6" stroke-width="1"/>
        <circle cx="34" cy="34" r="13.5" fill="none" stroke="#e4e9f0" stroke-width="0.9" stroke-dasharray="2 2"/>
        <text x="34" y="6.5" text-anchor="middle" font-size="6.5" font-family="monospace" fill="#c93b2b">N</text>
        ${arcs}
        <circle cx="34" cy="34" r="2.6" fill="#186a82"/>
        <line x1="34" y1="34" x2="${nx}" y2="${ny}" stroke="#186a82" stroke-width="1.8" stroke-linecap="round"/>
      </svg>
      <div class="mono" style="font-size:10.5px;line-height:1.45;color:var(--ink-2)">
        <b style="color:var(--ink);display:block">${zh ? "机载 360° 激光雷达扇区" : "360° LiDAR Sectors"}</b>
        <span>${zh ? `检出 ${valid.length} 扇区障碍` : `${valid.length} obstacle sectors`}</span><br>
        <span style="color:${minObs.distance < 2.2 ? "#c93b2b" : "#874d08"}">${zh ? "最近离障" : "Closest"}: <b>${Number(minObs.distance).toFixed(1)}m</b> @ ${Math.round(minObs.bearing_deg)}°${minObs.rises_to != null ? ` (高 ${Number(minObs.rises_to).toFixed(1)}m)` : ""}</span>
      </div>
    </div>
  `;
}

function buildAgentOutputDigestHtml(outTxt, zh = true) {
  const objs = extractStructuredBlocksFromOutput(outTxt);
  if (!objs.length) return "";
  const rowsHtml = [];

  for (const obj of objs) {
    if (Array.isArray(obj.actions) && (obj.backend || obj.clock)) {
      const chips = [
        obj.backend ? `<span class="ro-kv-chip">${zh ? "物理引擎" : "Engine"}: <b>${esc(obj.backend)}</b></span>` : "",
        obj.clock ? `<span class="ro-kv-chip">${zh ? "时钟模式" : "Clock"}: <b>${esc(obj.clock)}</b></span>` : "",
        obj.control_hz ? `<span class="ro-kv-chip">${zh ? "控制频率" : "Ctrl Hz"}: <b>${obj.control_hz} Hz</b></span>` : "",
        Array.isArray(obj.obstacles) ? `<span class="ro-kv-chip">${zh ? "公开障碍真值" : "Map Obstacles"}: <b>${obj.obstacles.length} ${zh ? "处" : ""}</b></span>` : "",
        Array.isArray(obj.gates) && obj.gates.length ? `<span class="ro-kv-chip">${zh ? "穿越门" : "Gates"}: <b>${obj.gates.length}</b></span>` : "",
        `<span class="ro-kv-chip">${zh ? "可用飞控动作" : "Valid Actions"}: <b>${obj.actions.slice(0, 8).map(esc).join(", ")}${obj.actions.length > 8 ? "…" : ""}</b></span>`,
      ].filter(Boolean).join("");
      rowsHtml.push(`<div class="ro-digest-row"><div class="ro-kv-chips">${chips}</div></div>`);
      continue;
    }

    if (typeof obj.accepted === "boolean" || (Array.isArray(obj.events) && obj.sim_time !== undefined)) {
      const evTxt = Array.isArray(obj.events) && obj.events.length
        ? obj.events.map((ev) => esc(ev.text || `${ev.aircraft || ""} ${ev.kind || ""}`)).join(" · ")
        : "";
      const chips = [
        typeof obj.accepted === "boolean"
          ? `<span class="ro-kv-chip"><b>${obj.accepted ? (zh ? "✓ 飞控指令已受理" : "✓ Command Accepted") : (zh ? "✗ 指令被拒绝" : "✗ Rejected")}</b></span>`
          : "",
        obj.sim_time !== undefined ? `<span class="ro-kv-chip">${zh ? "仿真时刻" : "sim_time"}: <b>${Number(obj.sim_time).toFixed(2)}s</b></span>` : "",
        obj.phase ? `<span class="ro-kv-chip">${zh ? "阶段" : "Phase"}: <b>${esc(obj.phase)}</b></span>` : "",
        evTxt ? `<span class="ro-kv-chip">${zh ? "环境事件" : "Events"}: <b>${evTxt}</b></span>` : "",
      ].filter(Boolean).join("");
      if (chips) rowsHtml.push(`<div class="ro-digest-row"><div class="ro-kv-chips">${chips}</div></div>`);
    }

    const acItems = Array.isArray(obj.aircraft)
      ? obj.aircraft
      : (typeof obj.north === "number" && typeof obj.east === "number" ? [obj] : []);

    for (const ac of acItems) {
      if (!ac || typeof ac.north !== "number" || typeof ac.east !== "number") continue;
      const spd = (typeof ac.velocity_north === "number" && typeof ac.velocity_east === "number")
        ? Math.hypot(ac.velocity_north, ac.velocity_east, ac.velocity_up || 0)
        : null;
      const cmdObj = ac.command && typeof ac.command === "object" ? ac.command : null;
      const cmdDesc = cmdObj
        ? `${cmdObj.action || "cmd"}${Array.isArray(cmdObj.points) ? ` (${cmdObj.points.length} ${zh ? "航点" : "pts"})` : ""}${cmdObj.status ? ` · ${cmdObj.status}` : ""}`
        : (typeof ac.command === "string" ? ac.command : "");
      const chips = [
        `<span class="ro-kv-chip"><b>✈ ${esc(ac.aircraft || "A1")}</b>${ac.airframe ? ` (${esc(ac.airframe)})` : ""}${ac.state ? ` · ${esc(ac.state)}` : ""}${ac.arrived ? (zh ? " · ✓已达目标" : " · ✓arrived") : ""}</span>`,
        `<span class="ro-kv-chip">${zh ? "三维坐标" : "Pos"}: <b>N ${Number(ac.north).toFixed(1)}m, E ${Number(ac.east).toFixed(1)}m, H ${Number(ac.height ?? 0).toFixed(1)}m</b>${ac.agl_m != null ? ` (AGL ${Number(ac.agl_m).toFixed(1)}m)` : ""}</span>`,
        spd !== null ? `<span class="ro-kv-chip">${zh ? "速度/航向" : "Vel/Hdg"}: <b>${spd.toFixed(1)} m/s</b>${ac.heading_deg != null ? ` · ${Math.round(ac.heading_deg)}°` : ""}</span>` : "",
        ac.distance_to_goal != null ? `<span class="ro-kv-chip">${zh ? "距目标" : "To Goal"}: <b>${Number(ac.distance_to_goal).toFixed(1)}m</b></span>` : "",
        ac.battery_percent != null ? `<span class="ro-kv-chip">${zh ? "余电" : "Battery"}: <b>${Number(ac.battery_percent).toFixed(1)}%</b></span>` : "",
        cmdDesc ? `<span class="ro-kv-chip">${zh ? "当前指令" : "Command"}: <b>${esc(cmdDesc)}</b></span>` : "",
      ].filter(Boolean).join("");
      const lidarHtml = renderMiniLidarRoseSvg(ac.obstacles, ac.heading_deg || 0, zh);
      rowsHtml.push(`<div class="ro-digest-row"><div class="ro-kv-chips">${chips}</div>${lidarHtml}</div>`);
    }

    if (Array.isArray(obj.tracks) && obj.tracks.length) {
      const trkSummary = obj.tracks.slice(0, 6).map((tr) => `${esc(tr.aircraft || tr.callsign || "?")} (N=${Number(tr.north || 0).toFixed(0)}, E=${Number(tr.east || 0).toFixed(0)}, H=${Number(tr.height || 0).toFixed(0)}m)`).join(" · ");
      rowsHtml.push(`<div class="ro-digest-row"><div class="ro-kv-chips"><span class="ro-kv-chip">${zh ? "雷达塔台空情航迹" : "ATC Radar Tracks"}: <b>${trkSummary}</b></span></div></div>`);
    }
  }

  if (!rowsHtml.length) return "";
  return `<div class="ro-digest-box">${rowsHtml.join("")}</div>`;
}

function interpolateAircraftAtSimT(tel, simT, preferredAc = "") {
  const trajs = tel?.trajectories || {};
  const keys = Object.keys(trajs);
  const acName = (preferredAc && trajs[preferredAc]) ? preferredAc : keys[0];
  const pts = acName ? trajs[acName] : null;
  if (!pts || !pts.length) return null;
  const gMap = tel?.goals || {};
  const gPt = gMap[acName]?.point || Object.values(gMap)[0]?.point || null;

  let n = pts[0][1], e = pts[0][2], h = pts[0][3] ?? 0, spd = 0;
  if (simT <= pts[0][0]) {
    n = pts[0][1]; e = pts[0][2]; h = pts[0][3] ?? 0;
  } else if (simT >= pts[pts.length - 1][0]) {
    const last = pts[pts.length - 1];
    n = last[1]; e = last[2]; h = last[3] ?? 0;
  } else {
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (simT >= a[0] && simT <= b[0]) {
        const dt = Math.max(1e-4, b[0] - a[0]);
        const u = (simT - a[0]) / dt;
        n = a[1] + (b[1] - a[1]) * u;
        e = a[2] + (b[2] - a[2]) * u;
        h = (a[3] ?? 0) + ((b[3] ?? 0) - (a[3] ?? 0)) * u;
        spd = Math.hypot(b[1] - a[1], b[2] - a[2], (b[3] ?? 0) - (a[3] ?? 0)) / dt;
        break;
      }
    }
  }
  const dGoal = gPt ? Math.hypot(n - gPt[0], e - gPt[1]) : null;
  return { ac: acName, n, e, h, spd, dGoal };
}

function interpolatePrimaryAircraftAtSimT(tel, simT) {
  return interpolateAircraftAtSimT(tel, simT, "");
}

function placeRadarSvgLabels(items, blockedRects, bounds, bgStroke = "#0c1219") {
  const { W, H } = bounds;
  let outSvg = "";
  for (const it of items) {
    const lineH = it.lineH || 9.5;
    const maxW = Math.max(...it.lines.map((ln) => String(ln.raw || "").length * (ln.fontSize || 8) * 0.62)) + 6;
    const boxH = it.lines.length * lineH + 3;
    const ax = it.x;
    const ay = it.y;
    const slots = [
      [7, -boxH * 0.5],
      [-maxW - 7, -boxH * 0.5],
      [7, 6],
      [-maxW - 7, 6],
      [-maxW * 0.5, -boxH - 6],
      [-maxW * 0.5, 9],
      [14, -boxH - 4],
      [-maxW - 14, -boxH - 4],
      [14, 12],
      [-maxW - 14, 12],
      [-maxW * 0.5, -boxH - 18],
      [-maxW * 0.5, 20],
    ];
    let bestX = Math.max(5, Math.min(W - maxW - 5, ax + 7));
    let bestY = Math.max(5, Math.min(H - boxH - 12, ay - boxH * 0.5));
    let bestScore = Infinity;
    for (const [dx, dy] of slots) {
      const cxCand = Math.max(5, Math.min(W - maxW - 5, ax + dx));
      const cyCand = Math.max(5, Math.min(H - boxH - 12, ay + dy));
      let ov = 0;
      for (const b of blockedRects) {
        const ix = Math.max(0, Math.min(cxCand + maxW + 3, b[0] + b[2] + 3) - Math.max(cxCand, b[0]));
        const iy = Math.max(0, Math.min(cyCand + boxH + 2, b[1] + b[3] + 2) - Math.max(cyCand, b[1]));
        ov += ix * iy;
      }
      const distPen = Math.hypot(cxCand + maxW * 0.5 - ax, cyCand + boxH * 0.5 - ay) * 0.03;
      const scVal = ov + distPen;
      if (ov === 0) {
        bestX = cxCand;
        bestY = cyCand;
        break;
      }
      if (scVal < bestScore) {
        bestScore = scVal;
        bestX = cxCand;
        bestY = cyCand;
      }
    }
    blockedRects.push([bestX, bestY, maxW, boxH]);
    const nearX = Math.max(bestX, Math.min(bestX + maxW, ax));
    const nearY = Math.max(bestY, Math.min(bestY + boxH, ay));
    if (Math.hypot(nearX - ax, nearY - ay) > 8.5) {
      outSvg += `<line x1="${ax.toFixed(1)}" y1="${ay.toFixed(1)}" x2="${nearX.toFixed(1)}" y2="${nearY.toFixed(1)}" stroke="${it.leaderCol || "#94a3b8"}" stroke-width="0.85" stroke-opacity="0.58"/>`;
    }
    it.lines.forEach((ln, lIdx) => {
      const ty = bestY + (lIdx + 0.82) * lineH;
      outSvg += `<text x="${(bestX + 2).toFixed(1)}" y="${ty.toFixed(1)}" font-size="${ln.fontSize || 8}" ${ln.bold ? 'font-weight="700"' : ""} font-family="monospace" fill="${ln.fill}" paint-order="stroke" stroke="${bgStroke}" stroke-width="2.8" stroke-linejoin="round">${esc(ln.raw)}</text>`;
    });
  }
  return outSvg;
}

function renderEgoRadarScopeSvg(acSnap, sensorSpec, tracks, zh = true, radarUp = "north") {
  const W = 260, H = 200, cx = 130, cy = 102, R = 74;
  const DEG = Math.PI / 180;
  const lidarR = Number(sensorSpec?.lidar_range_m || 0);
  const radarR = Number(sensorSpec?.radar_range_m || 0);
  const hwRange = Math.max(lidarR, radarR);
  const hasCam = sensorSpec ? Boolean(sensorSpec.has_camera) : true;
  const camFov = Number(sensorSpec?.camera_fov_deg || 84);

  if (!acSnap) {
    return `<svg viewBox="0 0 ${W} ${H}" aria-label="Onboard Radar Standby">
      <rect width="${W}" height="${H}" fill="#0c1219"/>
      <circle cx="${cx}" cy="${cy}" r="${R}" fill="none" stroke="#1e293b" stroke-width="1.2" stroke-dasharray="4 3"/>
      <circle cx="${cx}" cy="${cy}" r="${(R * 0.5).toFixed(1)}" fill="none" stroke="#172130" stroke-width="1"/>
      <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#172130" stroke-width="1"/>
      <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#172130" stroke-width="1"/>
      <text x="${cx}" y="${cy - 4}" text-anchor="middle" font-size="11" font-family="monospace" fill="#cbd5e1">${zh ? "尚未读取机载遥测与雷达" : "Telemetry / Radar Not Sampled Yet"}</text>
      <text x="${cx}" y="${cy + 14}" text-anchor="middle" font-size="9.5" font-family="monospace" fill="#64748b">${zh ? "等待智能体调用 status / tracks" : "Waiting for status / tracks read"}</text>
    </svg>`;
  }

  const rawObs = Array.isArray(acSnap.obs) ? acSnap.obs : [];
  const normObs = rawObs.map((o) => Array.isArray(o)
    ? { b: Number(o[0] || 0), d: Number(o[1] || 0), r: Number(o[2] || 0) }
    : { b: Number(o.bearing_deg || 0), d: Number(o.distance || 0), r: Number(o.rises_to || 0) }
  ).filter((o) => Number.isFinite(o.d) && o.d > 0);

  const maxObsD = normObs.length ? Math.max(...normObs.map((o) => o.d)) : 0;
  let scopeRange = hwRange > 0 ? Math.min(hwRange, 45) : 30;
  if (maxObsD > 0 && hwRange > 0) {
    scopeRange = Math.max(12, Math.min(hwRange, Math.ceil((maxObsD * 1.32) / 6) * 6));
  }
  const hdg = Number(acSnap.hdg || 0);
  const upDeg = radarUp === "head" ? hdg : 0;
  const acH = Number(acSnap.h || 0);
  const isLanded = acSnap.state === "landed";

  const polarPt = (worldBrgDeg, distM) => {
    const rel = (worldBrgDeg - upDeg) * DEG;
    const rPx = (Math.min(Math.max(0, distM), scopeRange) / scopeRange) * R;
    return [cx + rPx * Math.sin(rel), cy - rPx * Math.cos(rel)];
  };

  const blockedRects = [[cx - 9, cy - 9, 18, 18]];
  const ringsSvg = [1 / 3, 2 / 3, 1].map((f) => {
    const rrNum = R * f;
    const rr = rrNum.toFixed(1);
    const lbl = `${Math.round(scopeRange * f)}m`;
    const lx = cx + rrNum * 0.707;
    const ly = cy - rrNum * 0.707 + 3;
    blockedRects.push([lx - 11, ly - 8, 22, 10]);
    return `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${f === 1 ? "#28374a" : "#1a2636"}" stroke-width="${f === 1 ? "1.3" : "0.9"}" ${f < 1 ? 'stroke-dasharray="3 3"' : ""}/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="7.8" font-family="monospace" fill="#7c8ea6" paint-order="stroke" stroke="#0c1219" stroke-width="2.8" stroke-linejoin="round">${lbl}</text>`;
  }).join("");

  const cardinals = [[0, "N", "#f87171"], [90, "E", "#94a3b8"], [180, "S", "#94a3b8"], [270, "W", "#94a3b8"]].map(([b, lbl, col]) => {
    const rel = (b - upDeg) * DEG;
    const txNum = cx + (R + 11) * Math.sin(rel);
    const tyNum = cy - (R + 11) * Math.cos(rel) + 3;
    blockedRects.push([txNum - 7, tyNum - 8, 14, 12]);
    return `<text x="${txNum.toFixed(1)}" y="${tyNum.toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" font-family="monospace" fill="${col}" paint-order="stroke" stroke="#0c1219" stroke-width="2.6">${lbl}</text>`;
  }).join("");

  let camConeSvg = "";
  if (hasCam && camFov > 0) {
    const camCenter = hdg + Number(acSnap.cam_yaw || 0);
    const half = Math.min(85, camFov * 0.5);
    const cRange = Math.min(scopeRange, Number(sensorSpec?.depth_max_m || 36) || scopeRange);
    const rCam = (cRange / scopeRange) * R;
    const a0 = (camCenter - half - upDeg) * DEG;
    const a1 = (camCenter + half - upDeg) * DEG;
    const x0 = (cx + rCam * Math.sin(a0)).toFixed(1);
    const y0 = (cy - rCam * Math.cos(a0)).toFixed(1);
    const x1 = (cx + rCam * Math.sin(a1)).toFixed(1);
    const y1 = (cy - rCam * Math.cos(a1)).toFixed(1);
    const largeArc = half * 2 > 180 ? 1 : 0;
    camConeSvg = `<path d="M ${cx} ${cy} L ${x0} ${y0} A ${rCam.toFixed(1)} ${rCam.toFixed(1)} 0 ${largeArc} 1 ${x1} ${y1} Z" fill="rgba(56, 189, 248, 0.12)" stroke="rgba(56, 189, 248, 0.42)" stroke-width="0.9"/>`;
  }

  let obsSvg = "";
  for (const o of normObs) {
    if (o.d > scopeRange * 1.04) continue;
    const rPx = Math.max(4, (Math.min(o.d, scopeRange) / scopeRange) * R);
    const a0 = (o.b - 13.5 - upDeg) * DEG;
    const a1 = (o.b + 13.5 - upDeg) * DEG;
    const x0 = (cx + rPx * Math.sin(a0)).toFixed(1);
    const y0 = (cy - rPx * Math.cos(a0)).toFixed(1);
    const x1 = (cx + rPx * Math.sin(a1)).toFixed(1);
    const y1 = (cy - rPx * Math.cos(a1)).toFixed(1);
    const ox0 = (cx + R * Math.sin(a0)).toFixed(1);
    const oy0 = (cy - R * Math.cos(a0)).toFixed(1);
    const ox1 = (cx + R * Math.sin(a1)).toFixed(1);
    const oy1 = (cy - R * Math.cos(a1)).toFixed(1);
    const blocks = isLanded ? o.r >= 1.2 : o.r >= acH - 1.0;
    const col = blocks ? (o.d < 3.2 ? "#f87171" : "#fb923c") : "#526b82";
    const sw = blocks ? "3.4" : "1.8";
    const shadow = blocks
      ? `<path d="M ${x0} ${y0} L ${ox0} ${oy0} A ${R} ${R} 0 0 1 ${ox1} ${oy1} L ${x1} ${y1} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 0 ${x0} ${y0} Z" fill="rgba(251, 146, 60, 0.08)"/>`
      : "";
    obsSvg += `${shadow}<path d="M ${x0} ${y0} A ${rPx.toFixed(1)} ${rPx.toFixed(1)} 0 0 1 ${x1} ${y1}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round"/>`;
  }

  let goalSvg = "";
  if (Array.isArray(acSnap.goal) && acSnap.goal.length >= 2) {
    const dn = Number(acSnap.goal[0]) - Number(acSnap.n || 0);
    const de = Number(acSnap.goal[1]) - Number(acSnap.e || 0);
    const gDist = acSnap.dgoal != null ? Number(acSnap.dgoal) : Math.hypot(dn, de);
    const gBrg = ((Math.atan2(de, dn) / DEG) + 360) % 360;
    const [gx, gy] = polarPt(gBrg, Math.min(gDist, scopeRange));
    goalSvg = `<line x1="${cx}" y1="${cy}" x2="${gx.toFixed(1)}" y2="${gy.toFixed(1)}" stroke="#2dd4bf" stroke-width="1.1" stroke-dasharray="3 3" opacity="0.8"/>
      <circle cx="${gx.toFixed(1)}" cy="${gy.toFixed(1)}" r="4.2" fill="${gDist <= scopeRange ? "rgba(45,212,191,0.22)" : "#0c1219"}" stroke="#2dd4bf" stroke-width="1.6"/>`;
  }

  let contactsMarkersSvg = "";
  const contactLabelItems = [];
  const cts = Array.isArray(acSnap.contacts) ? acSnap.contacts : [];
  for (const ct of cts) {
    let cb = ct.b, cd = ct.d;
    if ((cb == null || cd == null) && ct.n != null && ct.e != null) {
      const dn = Number(ct.n) - Number(acSnap.n || 0);
      const de = Number(ct.e) - Number(acSnap.e || 0);
      cd = Math.hypot(dn, de);
      cb = ((Math.atan2(de, dn) / DEG) + 360) % 360;
    }
    if (cb != null && cd != null) {
      const [px, py] = polarPt(Number(cb), Number(cd));
      blockedRects.push([px - 5, py - 5, 10, 10]);
      contactsMarkersSvg += `<rect x="${(px - 3).toFixed(1)}" y="${(py - 3).toFixed(1)}" width="6" height="6" transform="rotate(45 ${px.toFixed(1)} ${py.toFixed(1)})" fill="#facc15" stroke="#0c1219" stroke-width="0.9"/>`;
      contactLabelItems.push({
        x: px,
        y: py,
        leaderCol: "#facc15",
        lines: [{ raw: String(ct.id || "contact"), fontSize: 8, fill: "#fde047", bold: true }],
      });
    }
  }
  if (Array.isArray(tracks)) {
    for (const tr of tracks) {
      if (tr.id === acSnap.ac) continue;
      const dn = Number(tr.n || 0) - Number(acSnap.n || 0);
      const de = Number(tr.e || 0) - Number(acSnap.e || 0);
      const td = Math.hypot(dn, de);
      const tb = ((Math.atan2(de, dn) / DEG) + 360) % 360;
      const [px, py] = polarPt(tb, td);
      blockedRects.push([px - 5, py - 5, 10, 10]);
      contactsMarkersSvg += `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="3.2" fill="#c084fc" stroke="#0c1219" stroke-width="0.9"/>`;
      contactLabelItems.push({
        x: px,
        y: py,
        leaderCol: "#c084fc",
        lines: [{ raw: String(tr.id || "track"), fontSize: 8, fill: "#d8b4fe", bold: true }],
      });
    }
  }
  const contactsSvg = contactsMarkersSvg + placeRadarSvgLabels(contactLabelItems, blockedRects, { W, H }, "#0c1219");

  const noseRel = (hdg - upDeg) * DEG;
  const nx = (cx + 12 * Math.sin(noseRel)).toFixed(1);
  const ny = (cy - 12 * Math.cos(noseRel)).toFixed(1);
  const noLidarNotice = (hwRange <= 0 && !normObs.length)
    ? `<text x="${cx}" y="${H - 7}" text-anchor="middle" font-size="8.5" font-family="monospace" fill="#94a3b8">${zh ? "本机型无激光/毫米波雷达 · 仅显示云台相机视锥与终点方位" : "No LiDAR/Radar mounted · showing camera FOV & goal bearing"}</text>`
    : "";

  return `<svg viewBox="0 0 ${W} ${H}" aria-label="Onboard Ego Polar Scope">
    <rect width="${W}" height="${H}" fill="#0c1219"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="#0f1722"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#172231" stroke-width="0.9"/>
    <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#172231" stroke-width="0.9"/>
    ${camConeSvg}
    ${ringsSvg}
    ${obsSvg}
    ${goalSvg}
    ${contactsSvg}
    ${cardinals}
    <line x1="${cx}" y1="${cy}" x2="${nx}" y2="${ny}" stroke="#38bdf8" stroke-width="2.2" stroke-linecap="round"/>
    <circle cx="${cx}" cy="${cy}" r="3.4" fill="#e2e8f0" stroke="#0284c7" stroke-width="1.5"/>
    ${noLidarNotice}
  </svg>`;
}

function seatColorHex(seatName, idx = 0, role = "pilot") {
  const low = String(seatName || "").toLowerCase();
  if (role === "tower" || /tower|atc|radar|control/.test(low)) return "#7c3aed";
  if (/^red|[-_]red/.test(low)) return "#dc2626";
  if (/^blue|[-_]blue/.test(low)) return "#2563eb";
  const palette = ["#0e7490", "#2563eb", "#d97706", "#059669", "#db2777", "#4f46e5"];
  return palette[idx % palette.length];
}

function buildRunSeatsCatalog(rd) {
  const tel = rd?.telemetry || {};
  const fmeta = tel.flight_meta || {};
  const rawSeats = fmeta.seats || {};
  const names = [];
  const pushUnique = (m) => {
    const s = String(m || "").trim();
    if (s && !names.includes(s)) names.push(s);
  };
  Object.keys(rawSeats).forEach(pushUnique);
  (rd?.members || []).forEach(pushUnique);
  (rd?.steps || []).forEach((st) => pushUnique(st.member));
  if (!names.length) pushUnique(rd?.primary_member || "pilot-a");

  const allTrajAcs = Object.keys(tel.trajectories || tel.starts || {});
  const list = names.map((name, idx) => {
    const cfg = rawSeats[name] || {};
    const low = name.toLowerCase();
    const inferredTower = /tower|atc|control/.test(low) && (!cfg.aircraft || !cfg.aircraft.length);
    const role = cfg.role || (inferredTower ? "tower" : "pilot");
    let aircraft = Array.isArray(cfg.aircraft) ? [...cfg.aircraft] : [];
    let radarStations = Array.isArray(cfg.radar_stations) ? [...cfg.radar_stations] : [];
    if (!aircraft.length && role === "pilot" && names.length === 1 && allTrajAcs.length) {
      aircraft = [...allTrajAcs];
    }
    if (!radarStations.length && role === "tower") {
      const rsKeys = Object.keys(fmeta.radar_stations || {});
      radarStations = rsKeys.includes(name) ? [name] : (rsKeys.length ? [rsKeys[0]] : [name]);
    }
    const color = seatColorHex(name, idx, role);
    return { name, role, aircraft, radarStations, color };
  });
  const byName = Object.fromEntries(list.map((s) => [s.name, s]));
  return { list, byName };
}

function renderAtcTowerPpiSvg(stationSpec, stationName, tracks, zh = true) {
  const W = 280, H = 224, cx = 140, cy = 113, R = 84;
  const DEG = Math.PI / 180;
  const pos = Array.isArray(stationSpec?.position) ? stationSpec.position : [0, 0, 18];
  const stN = Number(pos[0] || 0), stE = Number(pos[1] || 0), stH = Number(pos[2] || 0);
  const hwRange = Math.max(30, Number(stationSpec?.range_m || 160));
  const validTracks = (Array.isArray(tracks) ? tracks : []).filter((tr) => !stationName || !tr.st || tr.st === stationName);

  let maxTrkD = 0;
  for (const tr of validTracks) {
    const d = Math.hypot(Number(tr.n || 0) - stN, Number(tr.e || 0) - stE);
    if (d > maxTrkD) maxTrkD = d;
  }
  const scopeRange = maxTrkD > 0
    ? Math.max(30, Math.min(hwRange, Math.ceil((maxTrkD * 1.38) / 15) * 15))
    : Math.min(hwRange, 120);

  const toXY = (nVal, eVal) => {
    const dn = Number(nVal || 0) - stN;
    const de = Number(eVal || 0) - stE;
    const dist = Math.hypot(dn, de);
    const scale = (Math.min(dist, scopeRange) / scopeRange) * R;
    const ang = Math.atan2(de, dn);
    return [cx + scale * Math.sin(ang), cy - scale * Math.cos(ang)];
  };

  const blockedPpi = [[cx - 8, cy - 8, 16, 16]];
  const ringsSvg = [1 / 3, 2 / 3, 1].map((f) => {
    const rrNum = R * f;
    const rr = rrNum.toFixed(1);
    const lbl = `${Math.round(scopeRange * f)}m`;
    const lx = cx + rrNum * 0.707;
    const ly = cy - rrNum * 0.707 + 3;
    blockedPpi.push([lx - 12, ly - 8, 24, 10]);
    return `<circle cx="${cx}" cy="${cy}" r="${rr}" fill="none" stroke="${f === 1 ? "#244438" : "#162b24"}" stroke-width="${f === 1 ? "1.3" : "0.9"}" ${f < 1 ? 'stroke-dasharray="3 3"' : ""}/>
      <text x="${lx.toFixed(1)}" y="${ly.toFixed(1)}" text-anchor="middle" font-size="7.8" font-family="monospace" fill="#6b9488" paint-order="stroke" stroke="#091114" stroke-width="2.8" stroke-linejoin="round">${lbl}</text>`;
  }).join("");

  const cardinals = [[0, "N", "#f87171"], [90, "E", "#64748b"], [180, "S", "#64748b"], [270, "W", "#64748b"]].map(([b, lbl, col]) => {
    const rad = b * DEG;
    const txNum = cx + (R + 11) * Math.sin(rad);
    const tyNum = cy - (R + 11) * Math.cos(rad) + 3;
    blockedPpi.push([txNum - 7, tyNum - 8, 14, 12]);
    return `<text x="${txNum.toFixed(1)}" y="${tyNum.toFixed(1)}" text-anchor="middle" font-size="9" font-weight="700" font-family="monospace" fill="${col}" paint-order="stroke" stroke="#091114" stroke-width="2.6">${lbl}</text>`;
  }).join("");

  let blipShapesSvg = "";
  const ppiLabelItems = [];
  validTracks.forEach((tr) => {
    const [px, py] = toXY(tr.n, tr.e);
    const stale = Number(tr.age || 0) > 1.2;
    const col = stale ? "#f59e0b" : "#34d399";
    const spd = Number(tr.spd || 0);
    const hdgRad = Number(tr.hdg || 0) * DEG;
    const vecLen = Math.min(22, Math.max(6, spd * 2.2));
    const vxNum = px + vecLen * Math.sin(hdgRad);
    const vyNum = py - vecLen * Math.cos(hdgRad);
    blockedPpi.push([px - 5, py - 5, 10, 10]);
    blockedPpi.push([vxNum - 3, vyNum - 3, 6, 6]);
    const climbNum = Number(tr.climb || 0);
    const climbSym = climbNum > 0.25 ? "↑" : (climbNum < -0.25 ? "↓" : "→");
    blipShapesSvg += `
      <line x1="${px.toFixed(1)}" y1="${py.toFixed(1)}" x2="${vxNum.toFixed(1)}" y2="${vyNum.toFixed(1)}" stroke="${col}" stroke-width="1.5" stroke-linecap="round"/>
      <rect x="${(px - 3.4).toFixed(1)}" y="${(py - 3.4).toFixed(1)}" width="6.8" height="6.8" fill="none" stroke="${col}" stroke-width="1.6"/>
      <circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="1.6" fill="${col}"/>
    `;
    ppiLabelItems.push({
      x: px,
      y: py,
      lineH: 9.5,
      leaderCol: col,
      lines: [
        { raw: String(tr.id || "UAV"), fontSize: 8.6, fill: col, bold: true },
        { raw: `H${Number(tr.h || 0).toFixed(1)}m ${climbSym}${spd.toFixed(1)}m/s`, fontSize: 7.6, fill: "#cbd5e1", bold: false },
      ],
    });
  });
  const blipsSvg = blipShapesSvg + placeRadarSvgLabels(ppiLabelItems, blockedPpi, { W, H }, "#091114");

  const emptyOverlay = !validTracks.length
    ? `<text x="${cx}" y="${H - 8}" text-anchor="middle" font-size="8.2" font-family="monospace" fill="#94a3b8">${zh ? "当前雷达视场 0 目标（未调用 tracks 或目标处于建筑遮挡盲区）" : "0 radar tracks in LOS (awaiting tracks read or occluded by buildings)"}</text>`
    : `<text x="${cx}" y="${H - 7}" text-anchor="middle" font-size="7.6" font-family="monospace" fill="#64748b">${esc(stationName || "tower")} [N${stN.toFixed(0)}, E${stE.toFixed(0)}, H${stH.toFixed(0)}m] · R_max=${hwRange.toFixed(0)}m</text>`;

  return `<svg viewBox="0 0 ${W} ${H}" aria-label="ATC Ground Radar PPI Scope">
    <rect width="${W}" height="${H}" fill="#091114"/>
    <circle cx="${cx}" cy="${cy}" r="${R}" fill="#0c1816"/>
    <line x1="${cx - R}" y1="${cy}" x2="${cx + R}" y2="${cy}" stroke="#152822" stroke-width="0.9"/>
    <line x1="${cx}" y1="${cy - R}" x2="${cx}" y2="${cy + R}" stroke="#152822" stroke-width="0.9"/>
    ${ringsSvg}
    ${cardinals}
    <polygon points="${cx},${cy - 5.5} ${cx - 4.8},${cy + 4.2} ${cx + 4.8},${cy + 4.2}" fill="#a78bfa" stroke="#091114" stroke-width="0.9"/>
    ${blipsSvg}
    ${emptyOverlay}
  </svg>`;
}

function esc(v) {
  return String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function t(key) {
  const dict = state.strings[state.lang] || state.strings.zh || {};
  return dict[key] ?? key;
}

function pct(v, digits = 1) {
  if (v === null || v === undefined || Number.isNaN(Number(v))) return "—";
  return `${(Number(v) * 100).toFixed(digits)}%`;
}

function fmtClock(sec) {
  const s = Math.max(0, Math.round(Number(sec) || 0));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const x = s % 60;
  return h ? `${h}:${String(m).padStart(2, "0")}:${String(x).padStart(2, "0")}` : `${m}:${String(x).padStart(2, "0")}`;
}

function kTok(n) {
  if (n === null || n === undefined || Number.isNaN(Number(n))) return "—";
  const v = Number(n);
  if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  if (v >= 1e3) return `${Math.round(v / 1e3)}k`;
  return String(v);
}

function pyHL(src) {
  const KW = /^(def|class|return|for|in|if|else|elif|while|import|from|as|with|not|and|or|None|True|False|lambda|self|try|except|finally|raise|async|await|break|continue)$/;
  return String(src || "").split("\n").map((line) => {
    const out = [];
    const re = /(#.*$)|('[^']*'|"[^"]*")|(\b\d+(?:\.\d+)?\b|\.\d+)|([A-Za-z_]\w*)(?=\s*\()|([A-Za-z_]\w*)|([^A-Za-z_\d#'"]+)/g;
    let m;
    while ((m = re.exec(line))) {
      const [tok, com, str, num, call, word] = m;
      if (com) out.push(`<span class="hl-c">${esc(com)}</span>`);
      else if (str) out.push(`<span class="hl-s">${esc(str)}</span>`);
      else if (num) out.push(`<span class="hl-n">${esc(num)}</span>`);
      else if (call) out.push(KW.test(call) ? `<span class="hl-k">${esc(call)}</span>` : `<span class="hl-f">${esc(call)}</span>`);
      else if (word) out.push(KW.test(word) ? `<span class="hl-k">${esc(word)}</span>` : esc(word));
      else out.push(esc(tok));
    }
    return out.join("");
  }).join("\n");
}

function modeLabel(reg) {
  if (reg === "standard") return t("mode_standard");
  if (reg === "privileged") return t("mode_privileged");
  if (reg === "realtime") return t("mode_realtime");
  return t("mode_overall");
}

function modePillClass(reg) {
  if (reg === "standard") return "s";
  if (reg === "privileged") return "p";
  if (reg === "realtime") return "t";
  return "";
}

function tierLabel(tier) {
  return t(`tier_${tier}`) || tier;
}

function craftLabel(raw) {
  const item = CRAFT_LABELS[raw];
  if (item) return item[state.lang] || item.zh;
  return raw || "—";
}

function failureLabel(raw) {
  const item = FAILURE_LABELS[raw];
  if (item) return item[state.lang] || item.zh;
  return raw || "—";
}

function sensorLabel(raw) {
  const item = SENSOR_LABELS[raw];
  if (item) return item[state.lang] || item.zh;
  return raw;
}

function getAirframesList() {
  const arr = state.index?.airframes;
  if (Array.isArray(arr) && arr.length) return arr;
  return Object.values(AIRFRAME_FALLBACK);
}

function airframeInfo(afId) {
  const found = getAirframesList().find((x) => x.id === afId);
  return found || AIRFRAME_FALLBACK[afId] || { id: afId, family: "multirotor", short_zh: afId, short_en: afId };
}

function airframeShortLabel(afId) {
  const info = airframeInfo(afId);
  return state.lang === "en" ? (info.short_en || info.name_en || afId) : (info.short_zh || info.name_zh || afId);
}

function airframeFamilyCls(fam) {
  if (fam === "fixed_wing") return "fw";
  if (fam === "vtol") return "vtol";
  if (fam === "special") return "spec";
  return "";
}

function renderAirframeMiniSvg(afId) {
  if (afId === "fixed_wing") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3v18M3 10.5l9-2 9 2M8 19l4-1.5 4 1.5"/></svg>`;
  }
  if (afId === "standard_vtol" || afId === "tiltrotor" || afId === "tailsitter") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 11.5h18M12 4v16M7 7v9M17 7v9"/><circle cx="7" cy="7" r="2.1"/><circle cx="17" cy="7" r="2.1"/></svg>`;
  }
  if (afId === "omnicopter") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><polygon points="12,3 20,7.5 20,16.5 12,21 4,16.5 4,7.5"/><path d="M12 12l8-4.5M12 12v9M12 12L4 7.5"/></svg>`;
  }
  if (afId === "slung_quad") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6 6l12 6M18 6L6 12M12 10v7"/><circle cx="12" cy="19.5" r="2.3" fill="currentColor"/></svg>`;
  }
  if (afId === "hexarotor" || afId === "octorotor") {
    return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="12" cy="12" r="2.4"/><path d="M12 4v16M5.1 8l13.8 8M18.9 8L5.1 16"/><circle cx="12" cy="4" r="1.7"/><circle cx="12" cy="20" r="1.7"/></svg>`;
  }
  return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/><circle cx="6" cy="6" r="2.6"/><circle cx="18" cy="6" r="2.6"/><circle cx="6" cy="18" r="2.6"/><circle cx="18" cy="18" r="2.6"/></svg>`;
}

function renderAirframeBadgesHtml(obj, opts = {}) {
  const counts = obj?.airframe_counts;
  let pairs = [];
  if (counts && typeof counts === "object" && Object.keys(counts).length) {
    pairs = Object.entries(counts).sort((a, b) => a[0].localeCompare(b[0]));
  } else if (Array.isArray(obj?.airframes) && obj.airframes.length) {
    pairs = obj.airframes.map((k) => [k, 1]);
  } else {
    pairs = [["quadrotor", Number(obj?.aircraft_count || 1)]];
  }
  return pairs.map(([afId, cnt]) => {
    const info = airframeInfo(afId);
    const cls = airframeFamilyCls(info.family);
    const prefix = Number(cnt) > 1 ? `${cnt}×` : "";
    const lbl = `${prefix}${airframeShortLabel(afId)}`;
    if (opts.asLink) {
      return `<a class="af-pill ${cls}" href="#/tasks?airframe=${encodeURIComponent(afId)}" data-stop-drawer="1">${renderAirframeMiniSvg(afId)}<span>${esc(lbl)}</span></a>`;
    }
    return `<span class="af-pill ${cls}" title="${esc(afId)}">${renderAirframeMiniSvg(afId)}<span>${esc(lbl)}</span></span>`;
  }).join("");
}

function renderAirframeBlueprintSvg(afId) {
  const strokeMain = "var(--ink)";
  const strokeSub = "var(--std)";
  const accent = "var(--priv)";
  const vtolC = "var(--rt)";
  const okC = "var(--ok)";
  const surf = "var(--surface)";
  const headArrow = `<polygon points="100,10 95.5,19 104.5,19" fill="${accent}"/>`;

  if (afId === "micro_quad") {
    const pts = [[68, 36], [132, 36], [132, 92], [68, 92]];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <line x1="68" y1="36" x2="132" y2="92" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
      <line x1="132" y1="36" x2="68" y2="92" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
      ${pts.map(([x, y], i) => `
        <circle cx="${x}" cy="${y}" r="23" fill="color-mix(in srgb, ${strokeSub} 12%, transparent)" stroke="${strokeMain}" stroke-width="2.6"/>
        <circle cx="${x}" cy="${y}" r="18.5" fill="none" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.4" stroke-dasharray="4 3"/>
        <circle cx="${x}" cy="${y}" r="3.4" fill="${strokeMain}"/>
      `).join("")}
      <rect x="88" y="50" width="24" height="28" rx="6" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
      <circle cx="100" cy="57" r="2.6" fill="${accent}"/>
    </svg>`;
  }
  if (afId === "racing_quad") {
    const pts = [[62, 33], [138, 33], [134, 96], [66, 96]];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <line x1="100" y1="58" x2="62" y2="33" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>
      <line x1="100" y1="58" x2="138" y2="33" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>
      <line x1="100" y1="70" x2="134" y2="96" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>
      <line x1="100" y1="70" x2="66" y2="96" stroke="${strokeMain}" stroke-width="4" stroke-linecap="round"/>
      ${pts.map(([x, y], i) => `
        <circle cx="${x}" cy="${y}" r="19.5" fill="color-mix(in srgb, ${accent} 12%, transparent)" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.9"/>
        <line x1="${x - 13}" y1="${y - 5}" x2="${x + 13}" y2="${y + 5}" stroke="${strokeMain}" stroke-width="2.1" stroke-linecap="round"/>
        <circle cx="${x}" cy="${y}" r="3.2" fill="${strokeMain}"/>
      `).join("")}
      <polygon points="100,40 110,56 108,85 92,85 90,56" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
      <circle cx="100" cy="48" r="2.8" fill="${accent}"/>
    </svg>`;
  }
  if (afId === "hexarotor") {
    const r = 42;
    const pts = [0, 1, 2, 3, 4, 5].map((k) => {
      const a = ((30 + k * 60) * Math.PI) / 180;
      return [100 + r * Math.sin(a), 66 - r * Math.cos(a)];
    });
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      ${pts.map(([x, y]) => `<line x1="100" y1="66" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${strokeMain}" stroke-width="2.8"/>`).join("")}
      ${pts.map(([x, y], i) => `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="15.5" fill="color-mix(in srgb, ${strokeSub} 11%, transparent)" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.6"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="${strokeMain}"/>
      `).join("")}
      <polygon points="100,52 112,59 112,73 100,80 88,73 88,59" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
    </svg>`;
  }
  if (afId === "octorotor") {
    const r = 44;
    const pts = [0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
      const a = ((22.5 + k * 45) * Math.PI) / 180;
      return [100 + r * Math.sin(a), 66 - r * Math.cos(a)];
    });
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <circle cx="100" cy="66" r="44" fill="none" stroke="${strokeMain}" stroke-opacity="0.22" stroke-width="1.3" stroke-dasharray="3 3"/>
      ${pts.map(([x, y]) => `<line x1="100" y1="66" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${strokeMain}" stroke-width="3.0"/>`).join("")}
      ${pts.map(([x, y], i) => `
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="13.5" fill="color-mix(in srgb, ${strokeSub} 12%, transparent)" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.6"/>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${strokeMain}"/>
      `).join("")}
      <rect x="85" y="51" width="30" height="30" rx="7" fill="${surf}" stroke="${strokeMain}" stroke-width="2.4"/>
      <rect x="92" y="58" width="16" height="16" rx="3" fill="color-mix(in srgb, ${strokeSub} 20%, transparent)" stroke="${strokeSub}" stroke-width="1.3"/>
    </svg>`;
  }
  if (afId === "fixed_wing") {
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      <ellipse cx="100" cy="20" rx="16" ry="3.4" fill="color-mix(in srgb, ${accent} 24%, transparent)" stroke="${accent}" stroke-width="1.5"/>
      <polygon points="24,54 92,45 108,45 176,54 176,66 108,62 92,62 24,66" fill="color-mix(in srgb, ${strokeSub} 15%, ${surf})" stroke="${strokeMain}" stroke-width="2.1" stroke-linejoin="round"/>
      <line x1="34" y1="62" x2="76" y2="60" stroke="${accent}" stroke-width="1.8"/>
      <line x1="124" y1="60" x2="166" y2="62" stroke="${accent}" stroke-width="1.8"/>
      <polygon points="72,102 95,97 105,97 128,102 128,109 72,109" fill="color-mix(in srgb, ${strokeSub} 12%, ${surf})" stroke="${strokeMain}" stroke-width="1.9" stroke-linejoin="round"/>
      <rect x="94" y="22" width="12" height="92" rx="6" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
      <polygon points="100,17 95,25 105,25" fill="${accent}"/>
      <line x1="100" y1="95" x2="100" y2="114" stroke="${accent}" stroke-width="2.6" stroke-linecap="round"/>
    </svg>`;
  }
  if (afId === "standard_vtol") {
    const liftPts = [[62, 34], [138, 34], [62, 88], [138, 88]];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <polygon points="18,54 92,47 108,47 182,54 182,66 108,63 92,63 18,66" fill="color-mix(in srgb, ${vtolC} 14%, ${surf})" stroke="${strokeMain}" stroke-width="2.1"/>
      <line x1="62" y1="34" x2="62" y2="104" stroke="${strokeMain}" stroke-width="2.4"/>
      <line x1="138" y1="34" x2="138" y2="104" stroke="${strokeMain}" stroke-width="2.4"/>
      <rect x="58" y="101" width="84" height="7" rx="3" fill="${surf}" stroke="${strokeMain}" stroke-width="1.9"/>
      <rect x="93" y="24" width="14" height="72" rx="7" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
      <ellipse cx="100" cy="98" rx="13" ry="3" fill="color-mix(in srgb, ${accent} 26%, transparent)" stroke="${accent}" stroke-width="1.5"/>
      ${liftPts.map(([x, y]) => `
        <circle cx="${x}" cy="${y}" r="13.5" fill="color-mix(in srgb, ${vtolC} 13%, transparent)" stroke="${vtolC}" stroke-width="1.7"/>
        <circle cx="${x}" cy="${y}" r="2.7" fill="${strokeMain}"/>
      `).join("")}
    </svg>`;
  }
  if (afId === "tiltrotor") {
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <polygon points="20,55 92,48 108,48 180,55 180,67 108,64 92,64 20,67" fill="color-mix(in srgb, ${vtolC} 14%, ${surf})" stroke="${strokeMain}" stroke-width="2.1"/>
      <line x1="60" y1="36" x2="60" y2="92" stroke="${strokeMain}" stroke-width="2.3"/>
      <line x1="140" y1="36" x2="140" y2="92" stroke="${strokeMain}" stroke-width="2.3"/>
      <polygon points="74,102 126,102 122,109 78,109" fill="${surf}" stroke="${strokeMain}" stroke-width="1.9"/>
      <rect x="93" y="25" width="14" height="82" rx="7" fill="${surf}" stroke="${strokeMain}" stroke-width="2.2"/>
      ${[[60, 34], [140, 34]].map(([x, y]) => `
        <circle cx="${x}" cy="${y}" r="14.5" fill="color-mix(in srgb, ${accent} 16%, transparent)" stroke="${accent}" stroke-width="2.0"/>
        <path d="M${x},${y + 4} L${x},${y - 12}" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
        <polygon points="${x},${y - 17} ${x - 3.5},${y - 10} ${x + 3.5},${y - 10}" fill="${accent}"/>
      `).join("")}
      ${[[60, 90], [140, 90]].map(([x, y]) => `
        <circle cx="${x}" cy="${y}" r="13" fill="color-mix(in srgb, ${vtolC} 11%, transparent)" stroke="${vtolC}" stroke-width="1.6" stroke-dasharray="3.5 2.5"/>
        <circle cx="${x}" cy="${y}" r="2.6" fill="${strokeMain}"/>
      `).join("")}
    </svg>`;
  }
  if (afId === "tailsitter") {
    const motorX = [44, 78, 122, 156];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      ${headArrow}
      <polygon points="100,28 178,76 170,92 100,72 30,92 22,76" fill="color-mix(in srgb, ${vtolC} 16%, ${surf})" stroke="${strokeMain}" stroke-width="2.3" stroke-linejoin="round"/>
      <line x1="34" y1="88" x2="86" y2="73" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
      <line x1="166" y1="88" x2="114" y2="73" stroke="${accent}" stroke-width="2.2" stroke-linecap="round"/>
      <rect x="94" y="28" width="12" height="50" rx="6" fill="${surf}" stroke="${strokeMain}" stroke-width="2.1"/>
      ${motorX.map((x, i) => {
        const y = i === 0 || i === 3 ? 58 : 42;
        return `<ellipse cx="${x}" cy="${y}" rx="11" ry="3.2" fill="color-mix(in srgb, ${accent} 24%, transparent)" stroke="${accent}" stroke-width="1.6"/>
          <rect x="${x - 2.5}" y="${y}" width="5" height="9" rx="2" fill="${strokeMain}"/>`;
      }).join("")}
      <text x="100" y="112" text-anchor="middle" font-size="9.5" font-family="var(--mono)" font-weight="700" fill="${vtolC}">90° NOSE-UP ⇄ WING</text>
    </svg>`;
  }
  if (afId === "omnicopter") {
    const octs = [[58, 32], [142, 32], [44, 66], [156, 66], [60, 98], [140, 98], [82, 24], [118, 104]];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      <polygon points="100,24 138,44 138,86 100,106 62,86 62,44" fill="color-mix(in srgb, ${okC} 10%, ${surf})" stroke="${strokeMain}" stroke-width="2.1"/>
      <line x1="100" y1="24" x2="100" y2="65" stroke="${strokeMain}" stroke-width="1.4" stroke-dasharray="3 2"/>
      <line x1="138" y1="44" x2="100" y2="65" stroke="${strokeMain}" stroke-width="1.4"/>
      <line x1="62" y1="44" x2="100" y2="65" stroke="${strokeMain}" stroke-width="1.4"/>
      <line x1="100" y1="65" x2="100" y2="106" stroke="${strokeMain}" stroke-width="1.6"/>
      ${octs.map(([x, y], i) => `
        <line x1="100" y1="65" x2="${x}" y2="${y}" stroke="${strokeMain}" stroke-opacity="0.55" stroke-width="1.6"/>
        <ellipse cx="${x}" cy="${y}" rx="11.5" ry="6.5" transform="rotate(${(i * 37) % 180 - 45} ${x} ${y})" fill="color-mix(in srgb, ${okC} 18%, transparent)" stroke="${i % 2 ? okC : strokeSub}" stroke-width="1.7"/>
      `).join("")}
      <circle cx="100" cy="65" r="7" fill="${surf}" stroke="${strokeMain}" stroke-width="2.1"/>
    </svg>`;
  }
  if (afId === "slung_quad") {
    const qPts = [[64, 24], [136, 24], [128, 62], [72, 62]];
    return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
      <line x1="64" y1="24" x2="128" y2="62" stroke="${strokeMain}" stroke-width="2.8"/>
      <line x1="136" y1="24" x2="72" y2="62" stroke="${strokeMain}" stroke-width="2.8"/>
      ${qPts.map(([x, y], i) => `
        <circle cx="${x}" cy="${y}" r="14" fill="color-mix(in srgb, ${strokeSub} 12%, transparent)" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.6"/>
        <circle cx="${x}" cy="${y}" r="2.5" fill="${strokeMain}"/>
      `).join("")}
      <rect x="90" y="35" width="20" height="16" rx="4" fill="${surf}" stroke="${strokeMain}" stroke-width="2"/>
      <line x1="100" y1="51" x2="100" y2="108" stroke="${strokeMain}" stroke-opacity="0.3" stroke-width="1.3" stroke-dasharray="3 3"/>
      <line x1="100" y1="51" x2="122" y2="101" stroke="${accent}" stroke-width="2.2"/>
      <path d="M100,77 A26,26 0 0,0 111,75" fill="none" stroke="${okC}" stroke-width="1.7"/>
      <circle cx="122" cy="103" r="10.5" fill="color-mix(in srgb, ${accent} 26%, ${surf})" stroke="${accent}" stroke-width="2.2"/>
      <text x="145" y="92" font-size="9.5" font-family="var(--mono)" font-weight="700" fill="${okC}">θ swing</text>
    </svg>`;
  }
  const pts = [[62, 34], [138, 34], [138, 94], [62, 94]];
  return `<svg viewBox="0 0 200 128" xmlns="http://www.w3.org/2000/svg">
    ${headArrow}
    <line x1="62" y1="34" x2="138" y2="94" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
    <line x1="138" y1="34" x2="62" y2="94" stroke="${strokeMain}" stroke-width="3.2" stroke-linecap="round"/>
    ${pts.map(([x, y], i) => `
      <circle cx="${x}" cy="${y}" r="19" fill="color-mix(in srgb, ${strokeSub} 12%, transparent)" stroke="${i % 2 ? accent : strokeSub}" stroke-width="1.8"/>
      <circle cx="${x}" cy="${y}" r="3.2" fill="${strokeMain}"/>
    `).join("")}
    <rect x="87" y="51" width="26" height="26" rx="6" fill="${surf}" stroke="${strokeMain}" stroke-width="2.3"/>
    <circle cx="100" cy="58" r="2.8" fill="${accent}"/>
  </svg>`;
}

function isCoreSuiteId(suiteId) {
  return ["S1", "S2", "S3", "S4", "S5", "S6", "S7"].includes(String(suiteId || "").toUpperCase());
}

function isLongSuiteId(suiteId) {
  return ["S8", "S9", "S10", "S11"].includes(String(suiteId || "").toUpperCase());
}

function isV2SuiteId(suiteId) {
  return ["S14", "S15", "S16", "S17"].includes(String(suiteId || "").toUpperCase());
}

function computeCoreRepLeaderboard() {
  const baseLb = state.index?.leaderboard || [];
  const tasks = state.index?.tasks || [];
  const runs = state.index?.runs || [];
  const coreTaskIds = new Set(tasks.filter((tk) => tk.in_core).map((tk) => tk.task_id));
  if (!coreTaskIds.size || !baseLb.length) return [];

  const condSet = new Set(baseLb.map((m) => m.condition));
  const taskCondCount = {};
  for (const r of runs) {
    if (!coreTaskIds.has(r.task_id) || !condSet.has(r.condition)) continue;
    const k = `${r.task_id}::${r.regime}`;
    taskCondCount[k] = (taskCondCount[k] || new Set()).add(r.condition);
  }
  const symSlots = new Set(Object.entries(taskCondCount).filter(([, s]) => s.size === condSet.size).map(([k]) => k));
  const useSym = symSlots.size >= 6;

  return baseLb.map((m) => {
    const mRuns = runs.filter((r) =>
      r.condition === m.condition &&
      coreTaskIds.has(r.task_id) &&
      (!useSym || symSlots.has(`${r.task_id}::${r.regime}`))
    );
    const n = mRuns.length || 1;
    const safeCnt = mRuns.filter((r) => Number(r.safe_cr) >= 1).length;
    const srCnt = mRuns.filter((r) => Number(r.sr) >= 1).length;
    const byReg = {};
    for (const reg of ["standard", "privileged", "realtime"]) {
      const rr = mRuns.filter((r) => r.regime === reg);
      const rn = rr.length || 1;
      const rsafe = rr.filter((r) => Number(r.safe_cr) >= 1).length;
      const rsr = rr.filter((r) => Number(r.sr) >= 1).length;
      byReg[reg] = { n: rr.length, safe_count: rsafe, sr_count: rsr, safe_cr: rr.length ? rsafe / rn : 0, sr: rr.length ? rsr / rn : 0 };
    }
    const bySuite = {};
    for (const r of mRuns) {
      const sb = bySuite[r.suite] || (bySuite[r.suite] = { n: 0, safe_count: 0, safe_cr: 0, by_regime: {} });
      sb.n += 1;
      if (Number(r.safe_cr) >= 1) sb.safe_count += 1;
      const srb = sb.by_regime[r.regime] || (sb.by_regime[r.regime] = { n: 0, safe_count: 0, safe_cr: 0 });
      srb.n += 1;
      if (Number(r.safe_cr) >= 1) srb.safe_count += 1;
    }
    Object.values(bySuite).forEach((sb) => {
      sb.safe_cr = sb.n ? sb.safe_count / sb.n : 0;
      Object.values(sb.by_regime).forEach((srb) => { srb.safe_cr = srb.n ? srb.safe_count / srb.n : 0; });
    });
    return {
      ...m,
      runs_count: mRuns.length,
      safe_count: safeCnt,
      sr_count: srCnt,
      mean_safe_cr: mRuns.length ? safeCnt / n : 0,
      mean_sr: mRuns.length ? srCnt / n : 0,
      by_regime: byReg,
      by_suite: bySuite,
    };
  });
}

function activeLbTrackModels() {
  const longLb = state.index?.long_leaderboard || [];
  const afLb = state.index?.airframe_leaderboard || [];
  const v2Lb = state.index?.v2_leaderboard || [];
  if (state.lbTrack === "core_rep") {
    const cr = computeCoreRepLeaderboard();
    if (cr.length) return cr;
  }
  if (state.lbTrack === "long" && longLb.length) return longLb;
  if (state.lbTrack === "airframes" && afLb.length) return afLb;
  if (state.lbTrack === "v2" && v2Lb.length) return v2Lb;
  return state.index?.leaderboard || [];
}

function formatSuiteRanges(suiteIds) {
  const nums = [...new Set((suiteIds || []).map((s) => Number(String(s).replace(/^S/i, ""))).filter((n) => Number.isFinite(n) && n > 0))].sort((a, b) => a - b);
  if (!nums.length) return "";
  const ranges = [];
  let start = nums[0], prev = nums[0];
  for (let i = 1; i <= nums.length; i++) {
    const cur = nums[i];
    if (cur === prev + 1) {
      prev = cur;
    } else {
      ranges.push(start === prev ? `S${start}` : `S${start}–S${prev}`);
      start = prev = cur;
    }
  }
  return ranges.join(" · ");
}

const BACKEND_OFFICIAL_LINKS = {
  mujoco: {
    officialUrl: "https://mujoco.org/",
    links: [
      { labelZh: "MuJoCo 官网 ↗", labelEn: "mujoco.org ↗", url: "https://mujoco.org/" },
      { labelZh: "官方文档 ↗", labelEn: "Docs ↗", url: "https://mujoco.readthedocs.io/" },
    ],
  },
  pybullet: {
    officialUrl: "https://pybullet.org/",
    links: [
      { labelZh: "PyBullet 官网 ↗", labelEn: "pybullet.org ↗", url: "https://pybullet.org/" },
      { labelZh: "GitHub ↗", labelEn: "GitHub ↗", url: "https://github.com/bulletphysics/bullet3" },
    ],
  },
  flightmare: {
    officialUrl: "https://uzh-rpg.github.io/flightmare/",
    links: [
      { labelZh: "UZH Flightmare 官网 ↗", labelEn: "UZH Flightmare ↗", url: "https://uzh-rpg.github.io/flightmare/" },
      { labelZh: "GitHub ↗", labelEn: "GitHub ↗", url: "https://github.com/uzh-rpg/flightmare" },
    ],
  },
  px4: {
    officialUrl: "https://px4.io/",
    links: [
      { labelZh: "PX4 Autopilot 官网 ↗", labelEn: "px4.io ↗", url: "https://px4.io/" },
      { labelZh: "Gazebo Harmonic 官网 ↗", labelEn: "gazebosim.org ↗", url: "https://gazebosim.org/" },
    ],
  },
};

function getSiteSpec() {
  const zh = state.lang !== "en";
  const idx = state.index || {};
  const ov = idx.overview || {};
  const suites = idx.suites || [];
  const tasks = idx.tasks || [];
  const airframes = getAirframesList();
  const rawBackends = (idx.backends && idx.backends.length) ? idx.backends : [
    { id: "mujoco", name: "MuJoCo", suites: ["S1", "S2", "S3"] },
    { id: "pybullet", name: "PyBullet", suites: ["S5", "S6"] },
    { id: "flightmare", name: "Flightmare", suites: ["S4"] },
    { id: "px4", name: "PX4 SITL + Gazebo Harmonic", suites: ["S7"] },
  ];
  const backends = rawBackends.map((b) => {
    const ext = BACKEND_OFFICIAL_LINKS[b.id] || { officialUrl: "https://github.com/", links: [] };
    return {
      ...b,
      shortName: SIM_SHORT_LABELS[b.id] || b.name,
      firstSuite: (b.suites && b.suites[0]) || "S1",
      suiteRanges: formatSuiteRanges(b.suites || []),
      officialUrl: ext.officialUrl,
      externalLinks: ext.links,
    };
  });
  const backendIdsSet = new Set(backends.map((b) => b.id));
  const tasksCount = ov.tasks_count || tasks.length || 165;
  const coreTasksCount = ov.core_set_tasks_count || tasks.filter((tk) => tk.in_core).length || 36;
  const suitesCount = ov.suites_count || suites.length || 16;
  const suitesRange = formatSuiteRanges(suites.map((s) => s.id)) || "S1–S12 · S14–S17";
  const airframesCount = ov.airframes_count || airframes.length || 11;
  const simulatorsCount = ov.simulators_count || backends.length || 4;
  const runsCount = ov.runs_count || (idx.runs || []).length || 2316;
  const simsSummary = backends.map((b) => b.shortName).join(" · ");
  const searchPh = zh
    ? `搜索 ${tasksCount} 道考题：题名、套件号、执飞机型或物理引擎…`
    : `Search ${tasksCount} tasks: title, suite, airframe, or physics engine…`;
  return {
    tasksCount,
    coreTasksCount,
    suitesCount,
    suitesRange,
    airframesCount,
    simulatorsCount,
    runsCount,
    backends,
    backendIdsSet,
    simsSummary,
    searchPh,
  };
}

function hydrateStaticChromeFromSpec() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const provEl = document.getElementById("footer-prov");
  if (provEl) {
    provEl.textContent = `${spec.tasksCount} tasks (${spec.coreTasksCount} Core Set) · ${spec.suitesCount} suites (${spec.suitesRange}) · ${spec.airframesCount} airframes · ${spec.simulatorsCount} simulators · ${spec.runsCount} flight runs`;
  }
  const fTasks = document.getElementById("footer-tasks-link");
  if (fTasks) {
    fTasks.textContent = zh ? `${spec.tasksCount} 道考题与 3D 试飞` : `${spec.tasksCount} Flight Tasks & 3D`;
  }
  const fRuns = document.getElementById("footer-runs-link");
  if (fRuns) {
    fRuns.textContent = zh ? `${spec.runsCount} 场逐步回放` : `${spec.runsCount} Step-by-Step Replays`;
  }
  const fSims = document.getElementById("footer-sims-list");
  if (fSims) {
    fSims.innerHTML = spec.backends.map((b) =>
      `<li style="display:flex;align-items:center;justify-content:space-between;gap:8px"><a href="#/tasks?sim=${encodeURIComponent(b.id)}">${esc(b.shortName)} (${(b.suites || []).length} ${zh ? "套件" : "suites"})</a><a href="${esc(b.officialUrl)}" target="_blank" rel="noopener noreferrer" class="mono" style="font-size:11px;color:var(--std-ink);flex-shrink:0">${zh ? "官网 ↗" : "Site ↗"}</a></li>`
    ).join("");
  }
}

function buildLocalPanoramaCadUrl(rawBaseUrl, hashParamsObj = {}, runId = "") {
  const cleanBase = String(rawBaseUrl || "").split("#")[0];
  if (!cleanBase) return "";
  const hp = new URLSearchParams();
  Object.entries(hashParamsObj).forEach(([k, v]) => {
    if (v !== null && v !== undefined && v !== "") hp.set(k, String(v));
  });
  const qp = new URLSearchParams();
  qp.set("base", cleanBase);
  if (runId) qp.set("run", runId);
  return `./panorama-cad.html?${qp.toString()}#${hp.toString()}`;
}

function modelsForSuite(suiteId) {
  const sUp = String(suiteId || "").toUpperCase();
  const longLb = state.index?.long_leaderboard || [];
  const afLb = state.index?.airframe_leaderboard || [];
  const v2Lb = state.index?.v2_leaderboard || [];
  if (isLongSuiteId(sUp) && longLb.length) return longLb;
  if (sUp === "S12") {
    if (afLb.length) return afLb;
    return (state.index?.leaderboard || []).filter((m) => ((m.by_suite || {}).S12 || {}).n > 0);
  }
  if (isV2SuiteId(sUp)) {
    if (v2Lb.length) return v2Lb;
    return (state.index?.leaderboard || []).filter((m) => ((m.by_suite || {})[sUp] || {}).n > 0);
  }
  return state.index?.leaderboard || [];
}

function taskTitle(task) {
  if (!task) return "";
  if (state.lang === "en") {
    if (task.title_en) return task.title_en;
    if (task.task_title_en) return task.task_title_en;
    const sl = task.slug || (task.task_id || "").split("/").pop() || "";
    return sl.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
  }
  return task.title_zh || task.task_title_zh || task.slug || task.task_id;
}

function suiteTitle(s) {
  if (!s) return "";
  return state.lang === "en" ? s.en : s.zh;
}

function suiteFocus(s) {
  if (!s) return "";
  return state.lang === "en" ? s.focus_en : s.focus_zh;
}

function runStatusPill(r) {
  if (Number(r.safe_cr) >= 1.0) {
    return `<span class="pill ok">✓ ${esc(t("status_solved"))}</span>`;
  }
  if (Number(r.sr) >= 1.0) {
    return `<span class="pill p">! ${esc(t("status_arrived_unsafe"))}</span>`;
  }
  return `<span class="pill bad">✗ ${esc(t("status_failed"))}</span>`;
}

async function fetchJson(url) {
  const res = await fetch(url, { cache: "no-cache" });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  return res.json();
}

async function loadTaskBundle(taskId) {
  if (state.taskCache.has(taskId)) return state.taskCache.get(taskId);
  const slugKey = taskId.replace("/", "__");
  const data = await fetchJson(`${state.dataBase}tasks/${slugKey}.json`);
  if (state.refFixes && state.refFixes[taskId] && data.geometry) {
    data.geometry.ref_trajectories = state.refFixes[taskId];
  }
  state.taskCache.set(taskId, data);
  return data;
}

async function loadRunDetail(runId) {
  if (state.runCache.has(runId)) return state.runCache.get(runId);
  const data = await fetchJson(`${state.dataBase}runs/${runId}.json`);
  const extra = state.auditReports?.by_run?.[runId];
  if (extra) {
    const safeSolved = Number(data.score?.safe_cr ?? 0) >= 1.0;
    const baseFl = data.judge?.failure_layer;
    const mergedFl = safeSolved
      ? "none"
      : ((baseFl && baseFl !== "none") ? baseFl : (extra.failure_layer && extra.failure_layer !== "none" ? extra.failure_layer : (baseFl || "control_phase_envelope")));
    data.judge = {
      ...(data.judge || {}),
      verified_craft_tier: data.judge?.verified_craft_tier || extra.verified_craft_tier,
      failure_layer: mergedFl,
      mechanism_summary_zh: data.judge?.mechanism_summary_zh || extra.mechanism_summary_zh || "",
      evidence_refs: extra.evidence_refs || [],
      findings: (data.judge?.findings && data.judge.findings.length) ? data.judge.findings : (extra.findings || []),
    };
  }
  state.runCache.set(runId, data);
  return data;
}

function renderMarkdown(md) {
  const lines = String(md || "").replace(/\r\n/g, "\n").split("\n");
  let html = "";
  let inCode = false;
  let codeBuf = [];
  let inUl = false;
  let inOl = false;

  const closeLists = () => {
    if (inUl) { html += "</ul>"; inUl = false; }
    if (inOl) { html += "</ol>"; inOl = false; }
  };

  const inlineFmt = (s) => esc(s)
    .replace(/`([^`]+)`/g, "<code>$1</code>")
    .replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");

  for (const raw of lines) {
    if (raw.trim().startsWith("```")) {
      closeLists();
      if (!inCode) {
        inCode = true;
        codeBuf = [];
      } else {
        html += `<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`;
        inCode = false;
      }
      continue;
    }
    if (inCode) {
      codeBuf.push(raw);
      continue;
    }
    const line = raw.trim();
    if (!line) {
      closeLists();
      continue;
    }
    if (line.startsWith("### ")) {
      closeLists();
      html += `<h3>${inlineFmt(line.slice(4))}</h3>`;
    } else if (line.startsWith("## ")) {
      closeLists();
      html += `<h2>${inlineFmt(line.slice(3))}</h2>`;
    } else if (line.startsWith("# ")) {
      closeLists();
      html += `<h1>${inlineFmt(line.slice(2))}</h1>`;
    } else if (/^[-*]\s+/.test(line)) {
      if (inOl) { html += "</ol>"; inOl = false; }
      if (!inUl) { html += "<ul>"; inUl = true; }
      html += `<li>${inlineFmt(line.replace(/^[-*]\s+/, ""))}</li>`;
    } else if (/^\d+\.\s+/.test(line)) {
      if (inUl) { html += "</ul>"; inUl = false; }
      if (!inOl) { html += "<ol>"; inOl = true; }
      html += `<li>${inlineFmt(line.replace(/^\d+\.\s+/, ""))}</li>`;
    } else {
      closeLists();
      html += `<p>${inlineFmt(line)}</p>`;
    }
  }
  closeLists();
  if (inCode && codeBuf.length) {
    html += `<pre><code>${esc(codeBuf.join("\n"))}</code></pre>`;
  }
  return html;
}

function renderArenaLegendHtml(geom) {
  const zh = state.lang !== "en";
  const hasGates = (geom?.gates || []).length > 0;
  const hasZones = (geom?.zones || []).length > 0;
  const isOrdered = Boolean(geom?.ordered_zones);
  const hasRadars = (geom?.radars || []).length > 0;
  const hasMoving = Object.keys(geom?.goal_tracks || {}).length > 0;
  const items = [
    `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;border:2px solid #0e8aa3;background:var(--surface)"></i>${zh ? "起飞点" : "Start"}</span>`,
    `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:10px;height:10px;border-radius:50%;border:1.6px dashed #16805c;background:rgba(22,128,92,0.18)"></i>${zh ? (hasMoving ? "动态目标甲板及轨迹" : "目标着陆区") : (hasMoving ? "Moving Deck & Track" : "Goal Zone")}</span>`,
    `<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:16px;height:2.4px;background:#0e8aa3;border-radius:2px"></i>${zh ? "参考闭环解航迹 (含航向箭头)" : "Reference Closed-Loop Path"}</span>`
  ];
  if (hasGates) {
    items.push(`<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:11px;height:5px;border:1.8px solid #d6603a;border-radius:1px"></i>${zh ? "三维穿越门" : "3D Gate"}</span>`);
  }
  if (hasZones) {
    items.push(`<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:10px;height:10px;border-radius:2px;border:1.4px dashed #4f46e5;background:rgba(99,102,241,0.16)"></i>${zh ? (isOrdered ? "有序巡检打卡站" : "空管避让湾") : (isOrdered ? "Ordered Checkpoints" : "Passing Bay")}</span>`);
  }
  if (hasRadars) {
    items.push(`<span style="display:inline-flex;align-items:center;gap:5px"><i style="display:inline-block;width:9px;height:9px;border-radius:50%;border:1.5px dashed #0284c7;background:rgba(2,132,199,0.2)"></i>${zh ? "地面雷达塔台" : "Ground Radar Tower"}</span>`);
  }
  return `<div style="display:flex;flex-wrap:wrap;gap:8px 14px;padding:8px 12px;margin-top:8px;border-radius:10px;background:var(--bg-2);border:1px solid var(--line);font-size:11.5px;color:var(--ink-2)">${items.join("")}</div>`;
}

function renderArenaSvg(geom, trajs, opts = {}) {
  const w = opts.width || 320;
  const h = opts.height || 200;
  const pad = opts.pad || 20;
  const boxes = geom?.boxes || [];
  const gates = geom?.gates || [];
  const goals = geom?.goals || {};
  const goalTracks = geom?.goal_tracks || {};
  const starts = geom?.starts || {};
  const zones = geom?.zones || [];
  const radars = geom?.radars || [];
  const wind = geom?.wind || [0, 0];
  const isOrderedZones = Boolean(geom?.ordered_zones);
  const seriesMap = opts.explicitTraj
    ? (trajs || {})
    : ((trajs && Object.keys(trajs).length) ? trajs : (geom?.ref_trajectories || geom?.trajectories || {}));
  const refUnderlay = opts.refTrajs || null;
  const upToSimT = opts.simT !== undefined && opts.simT !== null ? Number(opts.simT) : null;

  let xs = [];
  let ys = [];
  for (const b of boxes) {
    xs.push(b.east[0], b.east[1]);
    ys.push(b.north[0], b.north[1]);
  }
  for (const z of zones) {
    xs.push(z.east[0], z.east[1]);
    ys.push(z.north[0], z.north[1]);
  }
  for (const g of gates) {
    const hw = Math.max(3, Number(g.width_m || 3) * 0.7);
    xs.push(g.position[1] - hw, g.position[1] + hw);
    ys.push(g.position[0] - hw, g.position[0] + hw);
  }
  for (const rd of radars) {
    if (Array.isArray(rd.position) && rd.position.length >= 2) {
      xs.push(rd.position[1]);
      ys.push(rd.position[0]);
    }
  }
  for (const st of Object.values(starts)) {
    if (Array.isArray(st) && st.length >= 2) {
      xs.push(st[1]);
      ys.push(st[0]);
    }
  }
  for (const gl of Object.values(goals)) {
    const pt = gl?.point || gl;
    if (Array.isArray(pt) && pt.length >= 2) {
      xs.push(pt[1]);
      ys.push(pt[0]);
    }
  }
  for (const trk of Object.values(goalTracks)) {
    for (const pt of trk || []) {
      if (Array.isArray(pt) && pt.length >= 2) {
        xs.push(pt[1]);
        ys.push(pt[0]);
      }
    }
  }
  for (const pts of Object.values(seriesMap)) {
    for (const p of pts || []) {
      xs.push(p[2]);
      ys.push(p[1]);
    }
  }
  if (refUnderlay) {
    for (const pts of Object.values(refUnderlay)) {
      for (const p of pts || []) {
        xs.push(p[2]);
        ys.push(p[1]);
      }
    }
  }
  if (!xs.length || !ys.length) {
    xs = [-20, 20];
    ys = [-5, 45];
  }
  const rawSpanX = Math.max(6, Math.max(...xs) - Math.min(...xs));
  const rawSpanY = Math.max(6, Math.max(...ys) - Math.min(...ys));
  const margin = Math.max(4.5, Math.min(20, Math.max(rawSpanX, rawSpanY) * 0.08));
  const minX = Math.min(...xs) - margin;
  const maxX = Math.max(...xs) + margin;
  const minY = Math.min(...ys) - margin;
  const maxY = Math.max(...ys) + margin;
  const spanX = Math.max(10, maxX - minX);
  const spanY = Math.max(10, maxY - minY);
  const reserveOverlay = opts.noOverlayPad !== true;
  const padX = Math.max(pad, reserveOverlay ? Math.round(w * 0.075) : pad);
  const padTop = Math.max(pad, reserveOverlay ? Math.round(h * 0.21) : pad);
  const padBottom = Math.max(pad, reserveOverlay ? Math.round(h * 0.16) : pad);
  const availW = Math.max(40, w - padX * 2);
  const availH = Math.max(40, h - padTop - padBottom);
  const scale = Math.min(availW / spanX, availH / spanY);
  const cx = (minX + maxX) / 2;
  const cy = (minY + maxY) / 2;
  const midScreenX = w / 2;
  const midScreenY = padTop + availH / 2;
  const sxNum = (e) => midScreenX + (e - cx) * scale;
  const syNum = (n) => midScreenY - (n - cy) * scale;
  const sx = (e) => sxNum(e).toFixed(1);
  const sy = (n) => syNum(n).toFixed(1);

  const colors = ["#0e8aa3", "#d6603a", "#5561d6", "#16805c"];
  let svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid meet">`;
  svg += `<rect width="${w}" height="${h}" fill="var(--bg)"/>`;

  const gridStepCandidates = [10, 20, 40, 80];
  const worldSpan = Math.max(spanX, spanY);
  const gridStep = gridStepCandidates.find((st) => worldSpan / st <= 6.5) || 100;
  const gStartX = Math.ceil(minX / gridStep) * gridStep;
  const gStartY = Math.ceil(minY / gridStep) * gridStep;
  for (let gx = gStartX; gx <= maxX; gx += gridStep) {
    const px = sx(gx);
    svg += `<line x1="${px}" y1="0" x2="${px}" y2="${h}" stroke="var(--line)" stroke-width="0.7" stroke-opacity="0.55"/>`;
  }
  for (let gy = gStartY; gy <= maxY; gy += gridStep) {
    const py = sy(gy);
    svg += `<line x1="0" y1="${py}" x2="${w}" y2="${py}" stroke="var(--line)" stroke-width="0.7" stroke-opacity="0.55"/>`;
  }

  for (const rd of radars) {
    if (!Array.isArray(rd.position) || rd.position.length < 2) continue;
    const rx = sxNum(rd.position[1]);
    const ry = syNum(rd.position[0]);
    const rr = Math.min(Math.max(14, Number(rd.range_m || 90) * scale * 0.35), Math.min(w, h) * 0.36);
    svg += `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="${rr.toFixed(1)}" fill="rgba(14,165,233,0.07)" stroke="rgba(2,132,199,0.38)" stroke-width="1" stroke-dasharray="3 3"/>`;
    svg += `<circle cx="${rx.toFixed(1)}" cy="${ry.toFixed(1)}" r="4.2" fill="#0284c7" stroke="var(--surface)" stroke-width="1.3"/>`;
  }

  const groundedBoxes = boxes.filter((b) => Number(b.bottom || 0) <= 1.0);
  const suspendedBoxes = boxes.filter((b) => Number(b.bottom || 0) > 1.0);

  for (const b of groundedBoxes) {
    const x1 = sxNum(b.east[0]);
    const x2 = sxNum(b.east[1]);
    const y1 = syNum(b.north[1]);
    const y2 = syNum(b.north[0]);
    const spanE = Math.abs(Number(b.east[1]) - Number(b.east[0]));
    const spanN = Math.abs(Number(b.north[1]) - Number(b.north[0]));
    const isTrunk = spanE <= 3.2 && spanN <= 3.2;
    const rw = Math.max(isTrunk ? 2.4 : 2.0, Math.abs(x2 - x1));
    const rh = Math.max(isTrunk ? 2.4 : 2.0, Math.abs(y2 - y1));
    const topH = Number(b.top || 18);
    if (isTrunk) {
      svg += `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${Math.min(y1, y2).toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="${(Math.min(rw, rh) / 2).toFixed(1)}" fill="rgba(21,128,61,0.44)" stroke="rgba(22,101,52,0.82)" stroke-width="0.9"/>`;
    } else {
      const fillC = topH >= 34 ? "rgba(51,65,85,0.46)" : "rgba(100,116,139,0.30)";
      const strokeC = topH >= 34 ? "rgba(30,41,59,0.78)" : "rgba(71,85,105,0.65)";
      svg += `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${Math.min(y1, y2).toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="1.6" fill="${fillC}" stroke="${strokeC}" stroke-width="1"/>`;
    }
  }

  for (const b of suspendedBoxes) {
    const x1 = sxNum(b.east[0]);
    const x2 = sxNum(b.east[1]);
    const y1 = syNum(b.north[1]);
    const y2 = syNum(b.north[0]);
    const rw = Math.max(2.2, Math.abs(x2 - x1));
    const rh = Math.max(2.2, Math.abs(y2 - y1));
    svg += `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${Math.min(y1, y2).toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="1.8" fill="rgba(16,185,129,0.13)" stroke="rgba(13,148,136,0.64)" stroke-width="0.9" stroke-dasharray="2.5 2"/>`;
  }

  if (zones.length) {
    if (isOrderedZones && zones.length >= 2) {
      const zCenters = zones.map((z, zi) => `${zi === 0 ? "M" : "L"}${sx((z.east[0] + z.east[1]) / 2)},${sy((z.north[0] + z.north[1]) / 2)}`).join(" ");
      svg += `<path d="${zCenters}" fill="none" stroke="rgba(99,102,241,0.42)" stroke-width="1.3" stroke-dasharray="3 2.5"/>`;
    }
    zones.forEach((z, zi) => {
      const x1 = sxNum(z.east[0]);
      const x2 = sxNum(z.east[1]);
      const y1 = syNum(z.north[1]);
      const y2 = syNum(z.north[0]);
      const rw = Math.max(6, Math.abs(x2 - x1));
      const rh = Math.max(6, Math.abs(y2 - y1));
      const zx = (x1 + x2) / 2;
      const zy = (y1 + y2) / 2;
      svg += `<rect x="${Math.min(x1, x2).toFixed(1)}" y="${Math.min(y1, y2).toFixed(1)}" width="${rw.toFixed(1)}" height="${rh.toFixed(1)}" rx="2" fill="rgba(99,102,241,0.16)" stroke="#6366f1" stroke-width="1.25" stroke-dasharray="2.5 1.5"/>`;
      if (isOrderedZones) {
        svg += `<circle cx="${zx.toFixed(1)}" cy="${zy.toFixed(1)}" r="5.6" fill="#4f46e5"/>`;
        svg += `<text x="${zx.toFixed(1)}" y="${(zy + 2.7).toFixed(1)}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff">${zi + 1}</text>`;
      }
    });
  }

  for (const trk of Object.values(goalTracks)) {
    if (!Array.isArray(trk) || trk.length < 2) continue;
    const td = trk.map((pt, i) => `${i === 0 ? "M" : "L"}${sx(pt[1])},${sy(pt[0])}`).join(" ");
    svg += `<path d="${td}" fill="none" stroke="#16805c" stroke-opacity="0.65" stroke-width="1.6" stroke-dasharray="3 2.5"/>`;
  }

  if (refUnderlay) {
    for (const pts of Object.values(refUnderlay)) {
      if (!pts || pts.length < 2) continue;
      const rd = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p[2])},${sy(p[1])}`).join(" ");
      svg += `<path d="${rd}" fill="none" stroke="#64748b" stroke-opacity="0.52" stroke-width="1.6" stroke-dasharray="3.5 2.5"/>`;
    }
  }

  for (const g of gates) {
    const yaw = (Number(g.heading_deg || 0) * Math.PI) / 180;
    const rightN = -Math.sin(yaw);
    const rightE = Math.cos(yaw);
    const hwWorld = Math.max(1.4, Number(g.width_m || 3) / 2);
    const gx = sxNum(g.position[1]);
    const gy = syNum(g.position[0]);
    let dx = rightE * hwWorld * scale;
    let dy = -rightN * hwWorld * scale;
    const pixHalf = Math.hypot(dx, dy);
    if (pixHalf < 5.5) {
      const boost = 5.5 / Math.max(0.01, pixHalf);
      dx *= boost;
      dy *= boost;
    }
    const nx = -dy / Math.max(1, Math.hypot(dx, dy)) * 2.4;
    const ny = dx / Math.max(1, Math.hypot(dx, dy)) * 2.4;
    const lx = gx - dx;
    const ly = gy - dy;
    const rx = gx + dx;
    const ry = gy + dy;
    svg += `<line x1="${lx.toFixed(1)}" y1="${ly.toFixed(1)}" x2="${rx.toFixed(1)}" y2="${ry.toFixed(1)}" stroke="#d6603a" stroke-width="2.4" stroke-linecap="round"/>`;
    svg += `<line x1="${(lx - nx).toFixed(1)}" y1="${(ly - ny).toFixed(1)}" x2="${(lx + nx).toFixed(1)}" y2="${(ly + ny).toFixed(1)}" stroke="#b44320" stroke-width="2.2" stroke-linecap="round"/>`;
    svg += `<line x1="${(rx - nx).toFixed(1)}" y1="${(ry - ny).toFixed(1)}" x2="${(rx + nx).toFixed(1)}" y2="${(ry + ny).toFixed(1)}" stroke="#b44320" stroke-width="2.2" stroke-linecap="round"/>`;
  }

  for (const [acKey, gl] of Object.entries(goals)) {
    const pt = gl?.point || gl;
    if (Array.isArray(pt) && pt.length >= 2) {
      const gx = sx(pt[1]);
      const gy = sy(pt[0]);
      svg += `<circle cx="${gx}" cy="${gy}" r="7" fill="rgba(22,128,92,0.16)" stroke="#16805c" stroke-width="1.5" stroke-dasharray="2.5 2"/>`;
      svg += `<circle cx="${gx}" cy="${gy}" r="2.6" fill="#16805c"/>`;
    }
    const trk = goalTracks[acKey];
    const refPts = (geom?.ref_trajectories || seriesMap || {})[acKey];
    if (gl?.moving && Array.isArray(refPts) && refPts.length >= 2) {
      const lastP = refPts[refPts.length - 1];
      const ex = sx(lastP[2]);
      const ey = sy(lastP[1]);
      svg += `<circle cx="${ex}" cy="${ey}" r="6.8" fill="rgba(22,128,92,0.22)" stroke="#16805c" stroke-width="1.6"/>`;
      svg += `<circle cx="${ex}" cy="${ey}" r="2.4" fill="#16805c"/>`;
    } else if (gl?.moving && Array.isArray(trk) && trk.length >= 2) {
      const lastT = trk[trk.length - 1];
      svg += `<circle cx="${sx(lastT[1])}" cy="${sy(lastT[0])}" r="5.8" fill="rgba(22,128,92,0.14)" stroke="#16805c" stroke-width="1.2" stroke-dasharray="2 2"/>`;
    }
  }

  const drawPathArrows = (screenPts, color) => {
    if (screenPts.length < 2) return "";
    const segLens = [];
    let totalLen = 0;
    for (let i = 1; i < screenPts.length; i++) {
      const d = Math.hypot(screenPts[i][0] - screenPts[i - 1][0], screenPts[i][1] - screenPts[i - 1][1]);
      segLens.push(d);
      totalLen += d;
    }
    if (totalLen < 28) return "";
    const fracs = totalLen >= 110 ? [0.28, 0.58, 0.84] : [0.42, 0.78];
    let arrows = "";
    for (const f of fracs) {
      const target = totalLen * f;
      let acc = 0;
      for (let i = 0; i < segLens.length; i++) {
        const sl = segLens[i];
        if (acc + sl >= target && sl > 1.5) {
          const r = (target - acc) / sl;
          const x0 = screenPts[i][0];
          const y0 = screenPts[i][1];
          const x1 = screenPts[i + 1][0];
          const y1 = screenPts[i + 1][1];
          const mx = x0 + (x1 - x0) * r;
          const my = y0 + (y1 - y0) * r;
          const ux = (x1 - x0) / sl;
          const uy = (y1 - y0) / sl;
          const px = -uy;
          const py = ux;
          const tipX = mx + ux * 3.8;
          const tipY = my + uy * 3.8;
          const b1X = mx - ux * 3.2 + px * 3.1;
          const b1Y = my - uy * 3.2 + py * 3.1;
          const b2X = mx - ux * 3.2 - px * 3.1;
          const b2Y = my - uy * 3.2 - py * 3.1;
          arrows += `<polygon points="${tipX.toFixed(1)},${tipY.toFixed(1)} ${b1X.toFixed(1)},${b1Y.toFixed(1)} ${b2X.toFixed(1)},${b2Y.toFixed(1)}" fill="${color}"/>`;
          break;
        }
        acc += sl;
      }
    }
    return arrows;
  };

  const drawFailCross = (px, py) => {
    const r = 4.2;
    return `<line x1="${(px - r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px + r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="var(--surface)" stroke-width="3.4" stroke-linecap="round"/>` +
      `<line x1="${(px + r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px - r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="var(--surface)" stroke-width="3.4" stroke-linecap="round"/>` +
      `<line x1="${(px - r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px + r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="#c94a38" stroke-width="2.1" stroke-linecap="round"/>` +
      `<line x1="${(px + r).toFixed(1)}" y1="${(py - r).toFixed(1)}" x2="${(px - r).toFixed(1)}" y2="${(py + r).toFixed(1)}" stroke="#c94a38" stroke-width="2.1" stroke-linecap="round"/>`;
  };

  let idx = 0;
  let drewAnySeries = false;
  for (const pts of Object.values(seriesMap)) {
    if (!pts || pts.length < 1) continue;
    drewAnySeries = true;
    const c = opts.color || colors[idx % colors.length];
    if (upToSimT !== null && pts.length >= 2) {
      const fullD = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p[2])},${sy(p[1])}`).join(" ");
      svg += `<path d="${fullD}" fill="none" stroke="${c}" stroke-opacity="0.24" stroke-width="1.8" stroke-dasharray="3 3"/>`;
      const activePts = pts.filter((p) => p[0] <= upToSimT + 0.05);
      const shown = activePts.length ? activePts : [pts[0]];
      if (shown.length >= 2) {
        const scr = shown.map((p) => [sxNum(p[2]), syNum(p[1])]);
        const actD = scr.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
        svg += `<path d="${actD}" fill="none" stroke="var(--bg)" stroke-width="4.0" stroke-opacity="0.65" stroke-linecap="round" stroke-linejoin="round"/>`;
        svg += `<path d="${actD}" fill="none" stroke="${c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>`;
        svg += drawPathArrows(scr, c);
      }
      const cur = shown[shown.length - 1];
      svg += `<circle cx="${sx(cur[2])}" cy="${sy(cur[1])}" r="6.5" fill="${c}" fill-opacity="0.22"/>`;
      svg += `<circle cx="${sx(cur[2])}" cy="${sy(cur[1])}" r="3.8" fill="${c}" stroke="#fff" stroke-width="1.2"/>`;
    } else if (pts.length >= 2) {
      const scr = pts.map((p) => [sxNum(p[2]), syNum(p[1])]);
      const d = scr.map((p, i) => `${i === 0 ? "M" : "L"}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(" ");
      svg += `<path d="${d}" fill="none" stroke="var(--bg)" stroke-width="3.8" stroke-opacity="0.68" stroke-linecap="round" stroke-linejoin="round"/>`;
      svg += `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.25" stroke-linecap="round" stroke-linejoin="round"/>`;
      svg += drawPathArrows(scr, c);
      const first = pts[0];
      const last = pts[pts.length - 1];
      svg += `<circle cx="${sx(first[2])}" cy="${sy(first[1])}" r="3.3" fill="var(--surface)" stroke="${c}" stroke-width="1.9"/>`;
      if (opts.failed) {
        svg += drawFailCross(sxNum(last[2]), syNum(last[1]));
      } else {
        svg += `<circle cx="${sx(last[2])}" cy="${sy(last[1])}" r="3.3" fill="${c}" stroke="var(--surface)" stroke-width="1"/>`;
      }
    } else if (pts.length === 1) {
      const only = pts[0];
      if (opts.failed) {
        svg += drawFailCross(sxNum(only[2]), syNum(only[1]));
      } else {
        svg += `<circle cx="${sx(only[2])}" cy="${sy(only[1])}" r="3.5" fill="${c}" stroke="var(--surface)" stroke-width="1.2"/>`;
      }
    }
    idx += 1;
  }
  if (!drewAnySeries && opts.failed) {
    for (const st of Object.values(starts)) {
      if (Array.isArray(st) && st.length >= 2) {
        svg += drawFailCross(sxNum(st[1]), syNum(st[0]));
      }
    }
  }

  for (const st of Object.values(starts)) {
    if (Array.isArray(st) && st.length >= 2) {
      svg += `<circle cx="${sx(st[1])}" cy="${sy(st[0])}" r="3.5" fill="var(--surface)" stroke="#0e8aa3" stroke-width="1.8"/>`;
    }
  }

  const wn = Number(wind[0] || 0);
  const we = Number(wind[1] || 0);
  const wMag = Math.hypot(wn, we);
  if (wMag >= 0.3 && w >= 220 && !opts.hideWind) {
    const ux = we / wMag;
    const uy = -wn / wMag;
    const bx = 8;
    const by = h - 24;
    const ax0 = bx + 11 - ux * 5.2;
    const ay0 = by + 9 - uy * 5.2;
    const ax1 = bx + 11 + ux * 5.2;
    const ay1 = by + 9 + uy * 5.2;
    const px = -uy;
    const py = ux;
    svg += `<rect x="${bx}" y="${by}" width="64" height="18" rx="9" fill="var(--surface)" fill-opacity="0.88" stroke="var(--line-2)" stroke-width="0.9"/>`;
    svg += `<line x1="${ax0.toFixed(1)}" y1="${ay0.toFixed(1)}" x2="${ax1.toFixed(1)}" y2="${ay1.toFixed(1)}" stroke="#0e8aa3" stroke-width="1.6" stroke-linecap="round"/>`;
    svg += `<polygon points="${(ax1 + ux * 1.4).toFixed(1)},${(ay1 + uy * 1.4).toFixed(1)} ${(ax1 - ux * 2.6 + px * 2.2).toFixed(1)},${(ay1 - uy * 2.6 + py * 2.2).toFixed(1)} ${(ax1 - ux * 2.6 - px * 2.2).toFixed(1)},${(ay1 - uy * 2.6 - py * 2.2).toFixed(1)}" fill="#0e8aa3"/>`;
    svg += `<text x="${bx + 22}" y="${by + 12.5}" font-size="8.8" font-family="var(--mono)" font-weight="600" fill="var(--ink-2)">${wMag.toFixed(1)}m/s</text>`;
  }

  svg += `</svg>`;
  return svg;
}

function renderAltitudeSvg(trajs, simT = null) {
  const w = 520;
  const h = 164;
  const padL = 38;
  const padR = 16;
  const padT = 14;
  const padB = 24;
  let maxT = 10;
  let maxZ = 10;
  let minZ = 0;
  for (const pts of Object.values(trajs || {})) {
    for (const p of pts) {
      if (p[0] > maxT) maxT = p[0];
      if (p[3] > maxZ) maxZ = p[3];
      if (p[3] < minZ) minZ = p[3];
    }
  }
  maxZ = Math.max(maxZ + 2, 6);
  minZ = Math.min(0, minZ);
  const sx = (tv) => (padL + (tv / Math.max(1, maxT)) * (w - padL - padR)).toFixed(1);
  const sy = (zv) => (h - padB - ((zv - minZ) / Math.max(1, maxZ - minZ)) * (h - padT - padB)).toFixed(1);
  const colors = ["#2491a8", "#d6603a", "#5561d6"];

  let svg = `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg">`;
  svg += `<rect width="${w}" height="${h}" rx="10" fill="var(--bg)"/>`;
  for (let i = 0; i <= 3; i++) {
    const zv = minZ + ((maxZ - minZ) * i) / 3;
    const y = sy(zv);
    svg += `<line x1="${padL}" y1="${y}" x2="${w - padR}" y2="${y}" stroke="var(--line)" stroke-width="1"/>`;
    svg += `<text x="${padL - 6}" y="${Number(y) + 4}" text-anchor="end" font-size="10" font-family="var(--mono)" fill="var(--ink-3)">${zv.toFixed(0)}m</text>`;
  }
  let idx = 0;
  for (const [ac, pts] of Object.entries(trajs || {})) {
    if (!pts || pts.length < 2) continue;
    const c = colors[idx % colors.length];
    const d = pts.map((p, i) => `${i === 0 ? "M" : "L"}${sx(p[0])},${sy(p[3])}`).join(" ");
    svg += `<path d="${d}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round"/>`;
    const last = pts[pts.length - 1];
    svg += `<text x="${Number(sx(last[0])) - 4}" y="${Number(sy(last[3])) - 6}" text-anchor="end" font-size="10" font-family="var(--mono)" fill="${c}">${esc(ac)}</text>`;
    idx += 1;
  }
  if (simT !== null && simT !== undefined) {
    const px = sx(Math.min(maxT, Math.max(0, Number(simT))));
    svg += `<line x1="${px}" y1="${padT}" x2="${px}" y2="${h - padB}" stroke="var(--ink)" stroke-width="1.5" stroke-dasharray="3 2"/>`;
  }
  svg += `<text x="${w - padR}" y="${h - 6}" text-anchor="end" font-size="10" font-family="var(--mono)" fill="var(--ink-3)">t = 0 … ${maxT.toFixed(1)}s</text>`;
  svg += `</svg>`;
  return svg;
}

function renderInnerHeadDeco(seedKey) {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const configs = {
    guide: {
      title: zh ? "PROTOCOL QUICK JUMP · 协议章节速查" : "PROTOCOL SPECIFICATION",
      rows: [
        { k: zh ? "01 · 闭环流程" : "01 · Pipeline", v: zh ? "四步评测流水线与隔离容器架构 ↓" : "4-stage pipeline & sandbox ↓", sec: "guide-sec-1" },
        { k: zh ? "02 · 指令与源码" : "02 · Prompts & Py", v: zh ? "3 类智能体 Prompt ⊕ 2 套验证源码 ↓" : "3 LLM Prompts ⊕ 2 Python Verifiers ↓", sec: "guide-sec-2" },
        { k: zh ? "03 · 三模式演示" : "03 · 3-Mode Demo", v: zh ? "上帝视角 vs Agent 飞行视角动态对照 ↓" : "God's-Eye vs Agent View Live Demo ↓", sec: "guide-mode-demo" },
        { k: zh ? "04 · 判分准则" : "04 · Metrics", v: zh ? "Safe-CR 零碰撞与三维离障净空定义 ↓" : "Safe-CR & 3D Euclidean clearance ↓", sec: "guide-sec-4" },
      ],
    },
    leaderboard: {
      title: zh ? "BENCHMARK TRACKS · 榜单口径速览" : "LEADERBOARD SUMMARY",
      rows: [
        { k: zh ? "上榜配置" : "Evaluated", v: zh ? `${(state.index?.leaderboard || []).length} 个基座模型 × 智能体组合` : `${(state.index?.leaderboard || []).length} model × harness configs`, href: "#/runs" },
        { k: zh ? "主排序指标" : "Primary Metric", v: zh ? "Safe-CR（零碰撞 + 全安全门禁达标）" : "Safe-CR (zero crash + all safety gates)", href: "#/guide?demo=standard" },
        { k: zh ? "核心代表集" : "Core Set", v: zh ? `★ ${spec.coreTasksCount} 道高区分度零 GPU 考题 →` : `★ ${spec.coreTasksCount} zero-GPU Core tasks →`, href: "#/tasks?collection=core" },
        { k: zh ? "全量诊断集" : "Full Suite", v: zh ? `${spec.tasksCount} 道考题 · ${spec.runsCount} 场实飞记录 →` : `${spec.tasksCount} tasks · ${spec.runsCount} flight runs →`, href: "#/tasks?collection=all" },
      ],
    },
    suites: {
      title: zh ? "SIMULATOR ALLOCATION · 物理栈分工" : "PHYSICS STACK ALLOCATION",
      rows: spec.backends.map((b) => ({
        k: b.shortName,
        v: zh ? `${(b.suites || []).length} 个套件 (${b.suiteRanges}) →` : `${(b.suites || []).length} suites (${b.suiteRanges}) →`,
        href: `#/tasks?sim=${encodeURIComponent(b.id)}`,
      })),
    },
    airframes: {
      title: zh ? "4 AERODYNAMIC FAMILIES · 四大构型谱系" : "4 AERODYNAMIC FAMILIES",
      rows: [
        { k: zh ? "多旋翼谱系" : "Multirotors", v: zh ? "涵道微型 · 竞速 · 四/六/重载八旋翼 (5 款)" : "Micro, Racer, Quad, Hexa, Octo (5)", sec: "af-catalog-sec" },
        { k: zh ? "常规固定翼" : "Fixed-Wing", v: zh ? "8.7 m/s 失速空速约束与跑道进近 (1 款)" : "8.7 m/s stall boundary & glide landing (1)", sec: "af-catalog-sec" },
        { k: zh ? "垂直起降复合翼" : "Hybrid VTOL", v: zh ? "4+1 复合翼 · 倾转旋翼 · 尾座式 (3 款)" : "QuadPlane, Tiltrotor, Tailsitter (3)", sec: "af-catalog-sec" },
        { k: zh ? "特种作业构型" : "Special", v: zh ? "6-DoF 八桨全向机 · 1.5m 绳索吊挂机 (2 款)" : "6-DoF Omnicopter & Slung-Payload (2)", sec: "af-matrix-sec" },
      ],
    },
    tasks: {
      title: zh ? "TWO-TIER TASK BANK · 双层题库结构" : "TWO-TIER TASK BANK",
      rows: [
        { k: zh ? "★ 核心代表集" : "★ Core Set", v: zh ? `${spec.coreTasksCount} 题 · 100% 覆盖 ${spec.airframesCount} 机型与 4 引擎` : `${spec.coreTasksCount} tasks covering all ${spec.airframesCount} airframes`, href: "#/tasks?collection=core" },
        { k: zh ? "全量诊断集" : "Full Suite", v: zh ? `${spec.tasksCount} 题 · 涵盖 ${spec.suitesRange}` : `${spec.tasksCount} tasks across ${spec.suitesRange}`, href: "#/tasks?collection=all" },
        { k: zh ? "题飞解耦体验" : "3D Playable", v: zh ? "每题均配独立 3D 空域与键鼠亲自试飞" : "Standalone 3D stage & human flight on all tasks", href: "#/task/s1/crosswind-choke-reversal" },
      ],
    },
    runs: {
      title: zh ? "FLIGHT TELEMETRY · 黑匣子回放规模" : "SEALED FLIGHT TELEMETRY",
      rows: [
        { k: zh ? "实飞总场次" : "Total Runs", v: zh ? `${spec.runsCount} 场密封三维轨迹与独立审查报告` : `${spec.runsCount} sealed 3D trajectories & audits`, href: "#/leaderboard" },
        { k: zh ? "双轴时间对齐" : "Dual-Axis Sync", v: zh ? "60FPS 连续飞行轴 ⊕ 锁步思考真实耗时轴" : "60FPS sim_t axis ⊕ wall-clock reasoning axis", href: "#/guide?demo=realtime" },
        { k: zh ? "遥测双视图" : "Telemetry Digest", v: zh ? "360° 雷达玫瑰可视化解读 ⇄ 原始裸输出" : "360° LiDAR visual digest ⇄ raw JSON output", href: "#/guide" },
      ],
    },
  };

  const cfg = configs[seedKey];
  if (!cfg) return "";
  const rowsHtml = cfg.rows.map((r) => {
    if (r.sec) {
      return `<a class="ht-head-spec-row" href="#${esc(r.sec)}" data-head-scroll-sec="${esc(r.sec)}"><span>${esc(r.k)}</span><b>${esc(r.v)}</b></a>`;
    }
    return `<a class="ht-head-spec-row" href="${esc(r.href || "#/")}"><span>${esc(r.k)}</span><b>${esc(r.v)}</b></a>`;
  }).join("");

  return `<aside class="ht-head-spec">
    <div class="ht-head-spec-title"><span>${esc(cfg.title)}</span><span class="hutian-seal">HT · YW</span></div>
    ${rowsHtml}
  </aside>`;
}

function openGlobalModal(innerHtml) {
  const modal = document.getElementById("global-modal");
  const card = document.getElementById("global-modal-card");
  if (!modal || !card) return;
  card.innerHTML = `<button type="button" class="ol-x" id="global-modal-close" aria-label="Close"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>${innerHtml}`;
  modal.hidden = false;
  document.documentElement.classList.add("ol-lock");
  document.getElementById("global-modal-close")?.addEventListener("click", closeGlobalModal);
}

function closeGlobalModal() {
  const modal = document.getElementById("global-modal");
  const card = document.getElementById("global-modal-card");
  if (!modal) return;
  modal.hidden = true;
  if (card) {
    card.innerHTML = "";
    card.style.width = "";
  }
  if (document.getElementById("task-drawer-host")?.hidden !== false) {
    document.documentElement.classList.remove("ol-lock");
  }
}

function openImageLightbox(src) {
  if (!src) return;
  const el = document.createElement("div");
  el.className = "rv-zoom";
  el.setAttribute("role", "dialog");
  el.innerHTML = `<img src="${esc(src)}" alt="">`;
  el.addEventListener("click", () => el.remove());
  document.body.appendChild(el);
}

function getLbEntryScore(m, mode, metric) {
  if (mode === "overall") {
    const val = metric === "safe_cr" ? m.mean_safe_cr : m.mean_sr;
    const cnt = metric === "safe_cr" ? m.safe_count : m.sr_count;
    return { val, cnt, total: m.runs_count, rawVal: m.mean_sr };
  }
  const bucket = (m.by_regime || {})[mode] || { n: 0, safe_cr: 0, sr: 0, safe_count: 0, sr_count: 0 };
  const val = metric === "safe_cr" ? bucket.safe_cr : bucket.sr;
  const cnt = metric === "safe_cr" ? bucket.safe_count : bucket.sr_count;
  return { val, cnt, total: bucket.n, rawVal: bucket.sr };
}

function getActiveTrackSpec() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const coreLb = state.index.leaderboard || [];
  const longLb = state.index.long_leaderboard || [];
  const afLb = state.index.airframe_leaderboard || [];
  const v2Lb = state.index.v2_leaderboard || [];
  const coreRepLb = computeCoreRepLeaderboard();

  const isCoreRepTrack = state.lbTrack === "core_rep" && coreRepLb.length > 0;
  const isLongTrack = state.lbTrack === "long" && longLb.length > 0;
  const isAfTrack = state.lbTrack === "airframes" && afLb.length > 0;
  const isV2Track = state.lbTrack === "v2" && v2Lb.length > 0;

  const allLb = [...(isCoreRepTrack ? coreRepLb : isV2Track ? v2Lb : isAfTrack ? afLb : isLongTrack ? longLb : coreLb)];
  const baseRunsN = allLb[0]?.runs_count || (isCoreRepTrack ? 15 : isV2Track ? 192 : isAfTrack ? 27 : isLongTrack ? 48 : 168);
  const baseTasksN = isCoreRepTrack ? spec.coreTasksCount : Math.round(baseRunsN / 3);

  if (isCoreRepTrack) {
    return {
      key: "core_rep",
      allLb,
      coreLb, longLb, afLb, v2Lb, coreRepLb,
      isCoreRepTrack, isLongTrack, isAfTrack, isV2Track,
      kicker: `LEADERBOARD · ★ CORE REPRESENTATIVE SET (${baseRunsN} SYMMETRIC RUNS / ${spec.coreTasksCount} CORE TASKS)`,
      sub: zh
        ? `★ 核心代表集对称子榜：精选 ${spec.coreTasksCount} 道零 GPU 代表考题，严格统计 ${coreRepLb.length} 款模型均已完成公共对称评测的 ${baseRunsN} 场试飞；下方分套件得分矩阵同步切换。`
        : `Core Representative Set symmetric track: ${coreRepLb.length} models ranked across ${baseRunsN} symmetric Core Set runs (from the ${spec.coreTasksCount}-task zero-GPU Core Set); suite matrix below updates in lockstep.`,
      tasksHref: "#/tasks?collection=core",
      tasksLabel: zh ? `浏览 ${spec.coreTasksCount} 道核心代表考题 →` : `Browse ${spec.coreTasksCount} Core Tasks →`,
    };
  }
  if (isAfTrack) {
    return {
      key: "airframes",
      allLb,
      coreLb, longLb, afLb, v2Lb, coreRepLb,
      isCoreRepTrack, isLongTrack, isAfTrack, isV2Track,
      kicker: `LEADERBOARD · S12 CROSS-MODAL AIRFRAMES (${baseTasksN} TASKS × 3 MODES = ${baseRunsN} RUNS)`,
      sub: zh
        ? `全谱系跨模态航空器构型赛道（S12）：同一套 ${baseTasksN} 道跨构型考题在三种模式下共计 ${baseRunsN} 场独立试飞/模型（覆盖多旋翼、固定翼、三类复合翼与全向/吊挂构型）；下方分套件矩阵同步切换。`
        : `Cross-Modal Airframe Envelope Track (S12): ${baseTasksN} tasks × 3 settings = ${baseRunsN} runs/model across multirotors, fixed-wing, 3 hybrid VTOLs, omnicopter, and slung quadrotor.`,
      tasksHref: "#/suite/S12",
      tasksLabel: zh ? "查看 S12 跨模态考题 →" : "View S12 Tasks →",
    };
  }
  if (isLongTrack) {
    return {
      key: "long",
      allLb,
      coreLb, longLb, afLb, v2Lb, coreRepLb,
      isCoreRepTrack, isLongTrack, isAfTrack, isV2Track,
      kicker: `LEADERBOARD · S8–S11 LONG-HORIZON WORLDS (${baseTasksN} TASKS × 3 MODES = ${baseRunsN} RUNS)`,
      sub: zh
        ? `百块长程复杂世界赛道（S8–S11）：同一套 ${baseTasksN} 道摩天楼街区与双层森林长程考题在三种模式下共计 ${baseRunsN} 场独立试飞/模型；下方分套件得分矩阵同步切换。`
        : `100+ Block Long-Horizon Track (S8–S11): ${baseTasksN} urban skybridge & canopy forest tasks × 3 settings = ${baseRunsN} symmetric runs/model.`,
      tasksHref: "#/suites",
      tasksLabel: zh ? "查看 S8–S11 百块长程套件 →" : "View S8–S11 Suites →",
    };
  }
  if (isV2Track) {
    return {
      key: "v2",
      allLb,
      coreLb, longLb, afLb, v2Lb, coreRepLb,
      isCoreRepTrack, isLongTrack, isAfTrack, isV2Track,
      kicker: `LEADERBOARD · S14–S17 MULTI-AXIS EXPANSION (${baseTasksN} TASKS × 3 MODES = ${baseRunsN} RUNS)`,
      sub: zh
        ? `多维能力扩展赛道（S14–S17）：${baseTasksN} 道跨物理栈迁移、险情接管与联邦空管对抗考题，共计 ${baseRunsN} 场独立试飞/模型。`
        : `Multi-Axis Expansion Track (S14–S17): ${baseTasksN} tasks × 3 settings = ${baseRunsN} runs/model.`,
      tasksHref: "#/suites",
      tasksLabel: zh ? "查看扩展能力套件 →" : "View Expansion Suites →",
    };
  }
  return {
    key: "core",
    allLb,
    coreLb, longLb, afLb, v2Lb, coreRepLb,
    isCoreRepTrack, isLongTrack, isAfTrack, isV2Track,
    kicker: `LEADERBOARD · S1–S7 FOUNDATIONAL MATRIX (${baseTasksN} TASKS × 3 MODES = ${baseRunsN} RUNS)`,
    sub: zh
      ? `基础短中程矩阵赛道（S1–S7）：${coreLb.length} 款模型在同一套 ${baseTasksN} 道考题 × 三种评测模式下对称完成 ${baseRunsN} 场独立试飞（全站总计 ${spec.tasksCount} 题 · ${spec.runsCount} 场）；下方分套件得分矩阵实时联动。`
      : `Foundational Matrix Track (S1–S7): ${coreLb.length} models symmetrically evaluated across ${baseTasksN} tasks × 3 settings = ${baseRunsN} runs/model (out of ${spec.tasksCount} tasks & ${spec.runsCount} total runs); suite matrix below updates in lockstep.`,
    tasksHref: "#/tasks?collection=all",
    tasksLabel: zh ? "查看 S1–S7 基础矩阵考题 →" : "View S1–S7 Tasks →",
  };
}

function renderLeaderboardBlock(opts = {}) {
  const zh = state.lang !== "en";
  const trk = getActiveTrackSpec();
  const { allLb, coreLb, longLb, afLb, v2Lb, coreRepLb, isCoreRepTrack, isLongTrack, isAfTrack, isV2Track } = trk;
  const harnesses = ["ALL", ...new Set(allLb.map((m) => m.harness_label).filter(Boolean))];
  const lb = state.lbHarness === "ALL" ? allLb : allLb.filter((m) => m.harness_label === state.lbHarness);
  const mode = state.lbMode;
  const metric = state.lbMetric;

  lb.sort((a, b) => getLbEntryScore(b, mode, metric).val - getLbEntryScore(a, mode, metric).val);

  const barColor = mode === "standard" ? "var(--std)" : mode === "privileged" ? "var(--priv)" : mode === "realtime" ? "var(--rt)" : "var(--std)";
  const totalN = lb[0] ? getLbEntryScore(lb[0], mode, metric).total : 0;
  const descText = metric === "sr"
    ? t("lb_desc_goal_note")
    : (zh
        ? `${trk.sub} 当前筛选「${modeLabel(mode)}」（每模型 ${totalN} 场试飞）：主指标「安全完赛率」要求航空器抵达目标区域、全程零碰撞、保持最小安全离障净空，并在多机任务中满足同步并发门禁。`
        : `${trk.sub} Active slice: ${modeLabel(mode)} (${totalN} runs/model). Safe Completion requires goal arrival with zero collisions, obstacle safety clearance, and multi-UAV concurrency.`);

  const visibleSuites = (state.index.suites || []).filter((s) =>
    isCoreRepTrack ? Boolean((state.index.tasks || []).some((tk) => tk.in_core && tk.suite === s.id))
      : isV2Track ? (isV2SuiteId(s.id) || s.id === "S12") : isAfTrack ? s.id === "S12" : isLongTrack ? isLongSuiteId(s.id) : isCoreSuiteId(s.id)
  );
  const suitesToShow = visibleSuites.length ? visibleSuites : (state.index.suites || []);

  const rowsHtml = lb.map((m, i) => {
    const sc = getLbEntryScore(m, mode, metric);
    const wPct = (sc.val * 100).toFixed(1);
    const gwPct = (sc.rawVal * 100).toFixed(1);
    const isOpen = state.lbExpanded === m.condition;
    const rankCls = i === 0 ? "r1" : i === 1 ? "r2" : i === 2 ? "r3" : "";
    const iconSvg = VENDOR_ICONS[m.vendor] || VENDOR_ICONS.other;

    let detailHtml = "";
    if (isOpen) {
      const rStd = m.by_regime?.standard || { safe_cr: 0, safe_count: 0, n: 0 };
      const rPriv = m.by_regime?.privileged || { safe_cr: 0, safe_count: 0, n: 0 };
      const rRt = m.by_regime?.realtime || { safe_cr: 0, safe_count: 0, n: 0 };
      const t1 = m.by_tier?.tier1 || { safe_cr: 0 };
      const t2 = m.by_tier?.tier2 || { safe_cr: 0 };
      const t3 = m.by_tier?.tier3 || { safe_cr: 0 };

      const suitesMini = suitesToShow.map((s) => {
        const defaultSuiteN = (Number(s.tasks_count) || 8) * 3;
        const sb = (m.by_suite || {})[s.id] || { safe_cr: 0, safe_count: 0, n: defaultSuiteN };
        const subBucket = mode === "overall" ? sb : ((sb.by_regime || {})[mode] || { safe_cr: 0, safe_count: 0, n: Number(s.tasks_count) || 8 });
        return `<a class="lbh-mini" href="#/suite/${s.id}">
          <span class="nm"><span class="code-mark">${esc(s.id)}</span><span>${esc(suiteTitle(s))}</span></span>
          <span class="lbh-track"><span class="lbh-s" style="--w:${(subBucket.safe_cr * 100).toFixed(1)}%;--bar-c:${barColor}"></span></span>
          <span class="lbh-val"><b>${Math.round(subBucket.safe_cr * 100)}<small>%</small></b><em>${subBucket.safe_count}/${subBucket.n}</em></span>
        </a>`;
      }).join("");

      detailHtml = `<div class="lbh-detail">
        <div class="lbh-dh">
          <span class="mk">${iconSvg}</span>
          <div>
            <div class="lbh-nl"><b>${esc(m.display_name)}</b><span class="lbh-set">${esc(m.harness_label)} · ${esc(m.effort)}</span></div>
            <small class="mono muted">${state.lang === "en" ? "Difficulty gradient" : "三档难度梯度安全完赛率"}: Tier 1 ${pct(t1.safe_cr)} → Tier 2 ${pct(t2.safe_cr)} → Tier 3 ${pct(t3.safe_cr)}</small>
          </div>
          <div class="lbh-pair">
            <div><small>${esc(t("mode_privileged"))}</small><b>${pct(rPriv.safe_cr)}</b></div>
            <div><small>${esc(t("mode_standard"))}</small><b>${pct(rStd.safe_cr)}</b></div>
            <div><small>${esc(t("mode_realtime"))}</small><b>${pct(rRt.safe_cr)}</b></div>
            <div><small>${state.lang === "en" ? "Avg Safe Clearance" : "平均离障安全净空"}</small><b>${m.mean_safe_clearance_m != null ? `${m.mean_safe_clearance_m.toFixed(2)}m` : "—"}</b></div>
          </div>
        </div>
        <div class="lbh-minis">${suitesMini}</div>
        <div style="margin-top:12px;display:flex;justify-content:flex-end;gap:8px">
          <button type="button" class="btn small" data-open-dossier="${esc(m.condition)}">${zh ? "滑出单模型诊断抽屉" : "Open Diagnostic Dossier"}</button>
          <a class="btn primary small" href="#/runs?model=${encodeURIComponent(m.condition)}">${state.lang === "en" ? `Watch ${m.display_name} runs →` : `逐帧观看 ${m.display_name} 试飞记录 →`}</a>
        </div>
      </div>`;
    }

    return `<button type="button" class="lbh-row ${isOpen ? "on" : ""}" data-lb-cond="${esc(m.condition)}" aria-expanded="${isOpen}">
        <span class="rk ${rankCls}">${i + 1}</span>
        <span class="mk" title="${esc(m.vendor_label)}">${iconSvg}</span>
        <span class="lbh-nl"><b>${esc(m.display_name)}</b><span class="lbh-set">${esc(m.harness_label)} · ${esc(m.effort)}</span></span>
        <span class="lbh-track">
          ${metric === "safe_cr" ? `<span class="lbh-ghost" style="--gw:${gwPct}%"></span>` : ""}
          <span class="lbh-s" style="--w:${wPct}%;--bar-c:${barColor}"></span>
        </span>
        <span class="lbh-val"><b>${pct(sc.val, 1).replace("%", "")}<small>%</small></b><em>${sc.cnt}/${sc.total}</em></span>
      </button>${detailHtml}`;
  }).join("");

  const spec = getSiteSpec();
  const trackButtons = [];
  if (coreRepLb.length > 0) {
    trackButtons.push(`<button type="button" class="lb-track-btn ${isCoreRepTrack ? "on" : ""}" data-set-lb-track="core_rep">
      <span>★ ${zh ? "核心代表集 · Core Set" : "Core Representative Set"}</span>
      <small>${coreRepLb.length} ${zh ? `模型 · ${coreRepLb[0]?.runs_count || 15} 对称场 / ${spec.coreTasksCount} 题` : `models · ${coreRepLb[0]?.runs_count || 15} runs`}</small>
    </button>`);
  }
  trackButtons.push(`<button type="button" class="lb-track-btn ${(!isCoreRepTrack && !isLongTrack && !isAfTrack && !isV2Track) ? "on" : ""}" data-set-lb-track="core">
    <span>${zh ? "基础短中程矩阵 · S1–S7" : "Foundational Matrix · S1–S7"}</span>
    <small>${coreLb.length} ${zh ? `模型 · ${coreLb[0]?.runs_count || 168} 场/模型` : `models · ${coreLb[0]?.runs_count || 168} runs`}</small>
  </button>`);
  if (longLb.length > 0) {
    trackButtons.push(`<button type="button" class="lb-track-btn ${isLongTrack ? "on" : ""}" data-set-lb-track="long">
      <span>${zh ? "百块长程复杂世界 · S8–S11" : "Long-Horizon Worlds · S8–S11"}</span>
      <small>${longLb.length} ${zh ? `模型 · ${longLb[0]?.runs_count || 48} 场/模型` : `models · ${longLb[0]?.runs_count || 48} runs`}</small>
    </button>`);
  }
  if (afLb.length > 0) {
    trackButtons.push(`<button type="button" class="lb-track-btn ${isAfTrack ? "on" : ""}" data-set-lb-track="airframes">
      <span>${zh ? "全谱系跨模态构型 · S12" : "Cross-Modal Airframes · S12"}</span>
      <small>${afLb.length} ${zh ? `模型 · ${afLb[0]?.runs_count || 27} 场/模型` : `models · ${afLb[0]?.runs_count || 27} runs`}</small>
    </button>`);
  }
  if (v2Lb.length > 0) {
    trackButtons.push(`<button type="button" class="lb-track-btn ${isV2Track ? "on" : ""}" data-set-lb-track="v2">
      <span>${zh ? "多维能力扩展 · S14–S17" : "Multi-Axis Expansion · S14–S17"}</span>
      <small>${v2Lb.length} ${zh ? `模型 · ${v2Lb[0]?.runs_count || 192} 场/模型` : `models · ${v2Lb[0]?.runs_count || 192} runs`}</small>
    </button>`);
  }

  const trackBar = trackButtons.length > 1
    ? `<div class="lb-track-bar">
        <div class="lb-track-pills" role="tablist" style="${trackButtons.length === 4 ? "" : `grid-template-columns:repeat(${Math.min(5, trackButtons.length)},minmax(0,1fr))`}">
          ${trackButtons.join("")}
        </div>
        <div class="lb-track-meta-row">
          <span class="mono muted" style="font-size:11.5px">${zh ? "切换上方赛道或下方模式时，本框内的「01 总榜排名」与「02 分套件得分矩阵」同步更新" : "Switching track or mode updates both 01 Overall Ranking and 02 Suite Matrix inside this frame"}</span>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <a class="prov-chip" href="${trk.tasksHref}">${trk.tasksLabel}</a>
            <a class="prov-chip" href="#/guide">${zh ? "ⓘ 对称场次门禁规则" : "ⓘ Symmetric Gate"}</a>
          </div>
        </div>
      </div>`
    : "";

  const harnessBar = opts.showHarnessFilter && harnesses.length > 2
    ? `<div class="chips" style="margin-top:12px">${harnesses.map((h) => `<button type="button" class="chip ${state.lbHarness === h ? "on" : ""}" data-set-harness="${esc(h)}">${h === "ALL" ? (state.lang === "en" ? "All Harnesses" : "全部智能体框架") : esc(h)}</button>`).join("")}</div>`
    : "";

  return `<div class="lbh">
    ${trackBar}
    <div class="lbh-top">
      <div class="seg" role="group" aria-label="Mode">
        ${["overall", "standard", "privileged", "realtime"].map((mKey) => `
          <button type="button" class="${mode === mKey ? "on" : ""}" data-set-mode="${mKey}">
            ${mKey !== "overall" ? `<span class="dot ${modePillClass(mKey)}"></span>` : ""}${esc(modeLabel(mKey))}
          </button>`).join("")}
      </div>
      <div class="seg" role="group" aria-label="Metric">
        <button type="button" class="${metric === "safe_cr" ? "on" : ""}" data-set-metric="safe_cr">${esc(t("metric_safe"))}</button>
        <button type="button" class="${metric === "sr" ? "on" : ""}" data-set-metric="sr">${esc(t("metric_goal"))}</button>
      </div>
    </div>
    ${harnessBar}
    <details class="ht-disclosure">
      <summary>
        <span><b>01 · ${zh ? "模型总榜排名：" : "Overall Ranking:"}</b> ${zh ? "实心条 = 全程零碰撞且满足安全净空完赛率；虚线外框 = 未扣违例的仅冲线率。" : "Solid bar = zero-collision & clearance-safe completion; dashed outline = raw goal arrival."}</span>
        <span class="ht-disc-more">ⓘ ${zh ? "实验口径与分母细则 ▾" : "Protocol details ▾"}</span>
      </summary>
      <div class="ht-disclosure-body">${esc(descText)}</div>
    </details>
    <div class="lbh-chart">
      <div class="lbh-axis">
        <span></span>
        <span class="lbh-ticks"><i style="left:0%">0%</i><i style="left:25%">25%</i><i style="left:50%">50%</i><i style="left:75%">75%</i><i style="left:100%">100%</i></span>
        <span class="lbh-n">${totalN} ${state.lang === "en" ? "runs / model" : "场试飞 / 模型"}</span>
      </div>
      <div class="lbh-rows">${rowsHtml}</div>
    </div>
    <p class="lbh-hint">${esc(t("lb_hint"))} · <a class="link" href="#/guide">${state.lang === "en" ? "Metric definitions →" : "查看评测指标定义 →"}</a></p>
  </div>`;
}

function renderSuiteMatrixBlock(opts = {}) {
  const zh = state.lang !== "en";
  const trk = getActiveTrackSpec();
  const { isCoreRepTrack, isLongTrack, isAfTrack, isV2Track } = trk;
  const allModels = activeLbTrackModels();
  const models = state.lbHarness === "ALL" ? allModels : allModels.filter((m) => m.harness_label === state.lbHarness);
  const rawSuites = state.index.suites || [];
  const filteredSuites = rawSuites.filter((s) =>
    isCoreRepTrack ? Boolean((state.index.tasks || []).some((tk) => tk.in_core && tk.suite === s.id))
      : isV2Track ? (isV2SuiteId(s.id) || s.id === "S12")
      : isAfTrack ? s.id === "S12"
      : isLongTrack ? isLongSuiteId(s.id)
      : isCoreSuiteId(s.id)
  );
  const suites = filteredSuites.length ? filteredSuites : rawSuites;
  const mMode = opts.syncWithLb ? state.lbMode : state.matrixMode;
  const cls = `sx-${mMode}`;

  const colsHead = `<div class="sd-name mono muted">${zh ? "能力套件 · 物理模拟器" : "Suite · Simulator"}</div>` +
    models.map((m) => `<div class="sx-col"><b>${esc(m.display_name)}</b><small>${esc(m.harness_label)} · ${esc(m.effort)}</small></div>`).join("");

  const suiteRows = suites.map((s) => {
    const defN = (Number(s.tasks_count) || 8) * 3;
    const vals = models.map((m) => {
      const sb = (m.by_suite || {})[s.id] || { safe_cr: 0, safe_count: 0, n: defN };
      if (mMode === "overall") return { v: sb.safe_cr, c: sb.safe_count, n: sb.n };
      const rb = (sb.by_regime || {})[mMode] || { safe_cr: 0, safe_count: 0, n: Number(s.tasks_count) || 8 };
      return { v: rb.safe_cr, c: rb.safe_count, n: rb.n };
    });
    const maxV = Math.max(...vals.map((x) => x.v), 0);
    const cells = vals.map((x) => {
      const tint = Math.round(x.v * 42);
      const bestCls = x.v > 0 && Math.abs(x.v - maxV) < 1e-6 ? "best" : "";
      const zeroCls = x.v <= 0 ? "zero" : "";
      return `<a class="sx-cell ${bestCls} ${zeroCls}" href="#/suite/${s.id}" style="--t:${tint}%">
        <span>${pct(x.v, 1)}</span>
        <em>${x.c}/${x.n}</em>
      </a>`;
    }).join("");
    return `<a class="sd-name" href="#/suite/${s.id}"><span class="code-mark">${esc(s.id)}</span><span>${esc(suiteTitle(s))} · <small class="mono muted">${esc(s.simulator)}</small></span></a>${cells}`;
  }).join("");

  const totVals = models.map((m) => {
    const sc = getLbEntryScore(m, mMode, "safe_cr");
    return { v: sc.val, c: sc.cnt, n: sc.total };
  });
  const maxTot = Math.max(...totVals.map((x) => x.v), 0);
  const totRow = `<div class="sx-rule"></div>
    <div class="sd-name"><b>Σ ${zh ? `当前赛道 ${suites.length} 套件汇总` : `Track Total (${suites.length} Suites)`}</b></div>` +
    totVals.map((x) => {
      const tint = Math.round(x.v * 42);
      const bestCls = x.v > 0 && Math.abs(x.v - maxTot) < 1e-6 ? "best" : "";
      const zeroCls = x.v <= 0 ? "zero" : "";
      return `<div class="sx-cell ${bestCls} ${zeroCls}" style="--t:${tint}%"><span>${pct(x.v, 1)}</span><em>${x.c}/${x.n}</em></div>`;
    }).join("");

  const topBar = opts.syncWithLb
    ? ""
    : `<div class="sx-bar">
        <div class="seg">
          ${["overall", "standard", "privileged", "realtime"].map((k) => `
            <button type="button" class="${mMode === k ? "on" : ""}" data-matrix-mode="${k}">
              ${k !== "overall" ? `<span class="dot ${modePillClass(k)}"></span>` : ""}${esc(modeLabel(k))}
            </button>`).join("")}
        </div>
        <span class="mono muted" style="font-size:12px">${zh ? "点击任意套件行可进入独立套件详情页 →" : "Click any suite row to open its dedicated Suite Page →"}</span>
      </div>`;

  return `<div class="sdots">
    ${topBar}
    <div class="sd-scroll">
      <div class="sx-grid ${cls}" style="--n:${models.length}">
        ${colsHead}
        ${suiteRows}
        ${totRow}
      </div>
    </div>
  </div>`;
}

function renderUnifiedLeaderboardMatrix(opts = {}) {
  const zh = state.lang !== "en";
  return `<div class="lb-unified-shell">
    ${renderLeaderboardBlock(opts)}
    <div class="lb-unified-subhead">
      <div>
        <h3>02 · ${esc(t("matrix_title"))} <span class="pill ${modePillClass(state.lbMode)}" style="font-size:11px">${esc(modeLabel(state.lbMode))}</span></h3>
        <p>${esc(t("matrix_sub"))}</p>
      </div>
      <span class="mono muted" style="font-size:11.5px">${zh ? "点击任意套件行直达套件详情页 →" : "Click any suite row to open Suite Page →"}</span>
    </div>
    ${renderSuiteMatrixBlock({ syncWithLb: true })}
  </div>`;
}

function renderArchitectureBlock() {
  const zh = state.lang !== "en";
  const allLbLists = [
    ...(state.index.leaderboard || []),
    ...(state.index.core_set_leaderboard || []),
    ...(state.index.long_leaderboard || []),
    ...(state.index.airframe_leaderboard || []),
    ...(state.index.v2_leaderboard || []),
  ];
  const seenModelNames = new Set();
  const uniqueModels = [];
  for (const m of allLbLists) {
    if (!m || !m.display_name || seenModelNames.has(m.display_name)) continue;
    seenModelNames.add(m.display_name);
    uniqueModels.push(m);
  }
  const modelNames = uniqueModels
    .map((m) => `<a class="fx-badge fx-model-link" href="#/model/${encodeURIComponent(m.condition)}" title="${esc(`${m.display_name} (${m.harness_label})`)}">${esc(m.display_name)}</a>`)
    .join("");
  return `<div class="fx">
    <span class="fx-tag">YUFENGWORLD · EMBODIED AERIAL EVALUATION</span>
    <div class="fx-layout">
      <div class="fx-col-in">
        <div class="fx-box-in">
          <small>${zh ? "考题输入 01 · 题面" : "INPUT 01 · BRIEF"}</small>
          <b>${zh ? "岗位任务简报" : "Role Mission Brief"}</b>
          <p>${zh ? "交代起降目标、空域限速限高、传感器配置与多席位无线电协同职责（不含任何参考航迹或评分阈值）。" : "Specifies mission goals, airspace rules, onboard sensors, and crew roles without leaking reference paths."}</p>
        </div>
        <div class="fx-box-in">
          <small>${zh ? "考题输入 02 · 冻结场景" : "INPUT 02 · FROZEN AIRSPACE"}</small>
          <b>${zh ? "三维物理风场与机载传感器" : "3D Airspace & Sensors"}</b>
          <p>${zh ? "持续侧风、三维阵风切变、双旋翼下洗尾流、移动着舰甲板，以及激光雷达 / 深度相机实时观测。" : "Crosswinds, 3D gusts, rotor downwash, moving carrier decks, and live LiDAR / RGB-D streams."}</p>
        </div>
      </div>
      <div class="fx-conn"></div>
      <div class="fx-col-mid">
        <div class="fx-layer-row">
          <span class="ln">1 · ${zh ? `被测基座大模型 (${uniqueModels.length})` : `Frontier Models (${uniqueModels.length})`}</span>
          <div class="lb lb-grid-3">${modelNames}</div>
        </div>
        <div class="fx-layer-row">
          <span class="ln">2 · ${zh ? "代码智能体框架" : "Coding Agent"}</span>
          <div class="lb lb-grid-4">
            <span class="fx-badge">Codex</span>
            <span class="fx-badge">Antigravity</span>
            <span class="fx-badge">Claude Code</span>
            <span class="fx-badge">OpenCode</span>
          </div>
        </div>
        <div class="fx-layer-row">
          <span class="ln">3 · ${zh ? "自主控制范式" : "Agent as Policy"}</span>
          <div class="lb lb-grid-3">
            <button type="button" class="fx-way-btn" data-open-way="direct"><i>▶</i>${zh ? "直接控制" : "Direct Control"}</button>
            <button type="button" class="fx-way-btn" data-open-way="code"><i>▶</i>${zh ? "编写脚本控制" : "Code to Control"}</button>
            <button type="button" class="fx-way-btn" data-open-way="train"><i>▶</i>${zh ? "训练策略控制" : "Train a Policy"}</button>
          </div>
        </div>
        <div class="fx-layer-row">
          <span class="ln">4 · ${zh ? "三模式信任边界" : "3 Interface Modes"}</span>
          <div class="lb lb-grid-3">
            <button type="button" class="pill s fx-mode-btn" data-open-rt="standard">${zh ? "标准盲测 →" : "Standard →"}</button>
            <button type="button" class="pill p fx-mode-btn" data-open-rt="privileged">${zh ? "全景明卷 →" : "Privileged →"}</button>
            <button type="button" class="pill t fx-mode-btn" data-open-rt="realtime">${zh ? "实时流逝 →" : "Realtime →"}</button>
          </div>
        </div>
        <div class="fx-layer-row">
          <span class="ln">5 · ${zh ? "四套飞行物理引擎" : "4 Simulators"}</span>
          <div class="lb lb-grid-4">
            <a class="fx-badge mono" href="#/suite/S1">MuJoCo</a>
            <a class="fx-badge mono" href="#/suite/S5">PyBullet</a>
            <a class="fx-badge mono" href="#/suite/S4">Flightmare</a>
            <a class="fx-badge mono" href="#/suite/S7">PX4 + Gazebo</a>
          </div>
        </div>
      </div>
      <div class="fx-conn"></div>
      <div class="fx-col-out">
        <div class="fx-ver-card">
          <h4>${zh ? "世界外独立安全裁判" : "Outside-World Verifier"}</h4>
          <ul class="fx-checks">
            <li>${zh ? "全部航空器抵达目标区域" : "All aircraft reach goal zone"}</li>
            <li>${zh ? "全程零碰撞、零坠毁" : "Zero obstacle / ground crash"}</li>
            <li>${zh ? "满足最小离障安全净空 (m)" : "Minimum obstacle clearance"}</li>
            <li>${zh ? "多机同步并发穿越（禁串行）" : "Multi-UAV concurrent crossing"}</li>
            <li>${zh ? "实时响应与防怠速悬停门禁" : "Realtime liveness & anti-hover"}</li>
          </ul>
          <div class="fx-res-pills">
            <b>✓ 1 (${esc(t("status_solved"))})</b>
            <span>✗ 0</span>
          </div>
          <button type="button" class="fx-traj-btn" data-open-traj="1">
            <b>${zh ? "黑匣子轨迹序列 (POMDP)" : "Episode Trajectory"}</b>
            <span class="soa">(s₀, o₀, a₀) → (s₁, o₁, a₁) → …</span>
            <small class="muted">${zh ? "点击查看物理状态 s、传感器观测 o 与飞控动作 a 实例 →" : "Click to inspect state s_t, observation o_t & action a_t →"}</small>
          </button>
        </div>
      </div>
    </div>
  </div>`;
}

function openWayModal(wayKey) {
  const zh = state.lang !== "en";
  const exMap = state.index?.way_examples || {};
  const allRuns = state.index?.runs || [];
  const openLoopRun = allRuns.find((r) => r.way === "code" && r.script_subkind === "open_loop" && Number(r.safe_cr) >= 1.0)
    || allRuns.find((r) => r.script_subkind === "open_loop" || r.craft === "L3_open_loop");
  const directRun = allRuns.find((r) => r.way === "direct" && Number(r.safe_cr) >= 1.0)
    || allRuns.find((r) => r.way === "direct");
  const s10Task = (state.index?.tasks || []).find((tk) => tk.suite === "S10") || (state.index?.tasks || [])[0];

  const defs = {
    direct: {
      tab: zh ? "1 · 直接控制 (Direct Control)" : "1 · Direct Control",
      flow: ["Coding Agent", "⇄", "Sense & Actuate"],
      desc: zh
        ? "智能体不编写独立飞控脚本，而是在自身推理与工具调用循环中逐步读取机载位姿、深度图或激光雷达反馈，直接挑选并下发每一步飞控指令（在锁步盲测中具备灵活探路能力，但在连续实时时钟下受限于大模型单步推理耗时）。"
        : "The agent picks every action itself inside its tool-calling loop—reading onboard sensors and issuing flight maneuvers step by step without writing a standalone controller script."
    },
    code: {
      tab: zh ? "2A · 编写脚本控制：闭环反馈" : "2A · Code to Control (Closed-Loop)",
      flow: ["Agent → Python Controller", "⇄", "Sensors & Aircraft"],
      desc: zh
        ? "智能体编写完整的 Python 闭环飞控脚本：在沙箱内高频读取实时位姿、风偏速度、激光雷达与双目深度流，在线解算抗风与避障控制量直至安全着陆（代码智能体最主流且安全完赛率最高的控制方式，亦是连续实时时钟下唯一能抗风纠偏的架构）。"
        : "The agent writes a closed-loop Python controller that continuously reads onboard pose, LiDAR, and stereo depth streams to compute real-time velocity or waypoint corrections until touchdown."
    },
    open_loop: {
      tab: zh ? "2B · 编写脚本控制：开环航点" : "2B · Code to Control (Open-Loop)",
      flow: ["Agent → Static Python Script", "→", "Waypoints"],
      desc: zh
        ? "同属「编写脚本控制（Code to Control）」的开环子类型：智能体编写一次性预设三维航点脚本下发执行，飞行途中不读取激光雷达或相机反馈纠偏（仅在公开地图的全景明卷模式下有效，在标准盲测与实时流逝模式下安全完赛率接近 0%）。"
        : "Open-loop subtype of Code to Control: the agent writes a Python script dispatching precomputed static 3D waypoints without onboard sensor feedback—effective only in Privileged open-map mode."
    },
    train: {
      tab: zh ? "3 · 训练策略控制 (Train a Policy)" : "3 · Train a Policy to Control",
      flow: ["Agent → Rollouts & Optimizer", "→", "Learned Policy π_θ"],
      desc: zh
        ? "智能体在沙箱中采集环境交互轨迹，通过强化学习或行为克隆训练参数化策略模型（π_θ）产生飞控动作。在当前单回合 CPU 时限评测中实测采纳率为 0.0%（0 场），这一实证结果表明现有代码智能体在单命飞行中一致偏好符号脚本控制或直接控制；多回合重置套件（S10）与 GPU 仿真轨道为在线策略学习预留了评测空间。"
        : "The agent collects interaction rollouts and trains a parameterized policy model (π_θ) to produce actions. Observed in 0.0% (0 runs) of single-episode CPU evaluations, revealing a strong empirical preference for symbolic controller synthesis over in-episode policy training."
    }
  };
  const aliasMap = { daemon: "code", closed_loop: "code", reactive: "direct", openloop: "open_loop", multi: "code" };
  const resolvedKey = defs[wayKey] ? wayKey : (aliasMap[wayKey] || "code");
  const keys = ["direct", "code", "open_loop", "train"];
  const d = defs[resolvedKey];

  const findRunById = (rid) => allRuns.find((r) => r.run_id === rid) || null;
  const isAuthenticWaySample = (key, cand) => {
    const cd = String(cand?.code || "").trim();
    if (!cd || cd === "ht-role guide" || cd.includes("forge issue view 1 -c")) return false;
    if (key === "direct") {
      return cd.includes("ht-role fly") && !cd.includes("python3 - <<") && !cd.includes('{"t":');
    }
    if (key === "code") {
      return (cd.includes("import ") || cd.includes("def ")) && cd.includes("while ") && (cd.includes("fly") || cd.includes("/member/command"));
    }
    if (key === "open_loop") {
      return (cd.includes("import ") || cd.includes("def ")) && !cd.includes("while ") && (cd.includes("fly") || cd.includes("/member/command") || cd.includes("waypoints"));
    }
    return cd.length > 60;
  };

  const realDirectRun = findRunById("s3__gentle-drifting-barge__YW-codex-astra62__standard__20261209T125532Z-9141c9") || directRun;
  const realClosedRun = findRunById("s3__gentle-drifting-barge__YW-cc-fable52__realtime__20261209T014230Z-b081c0")
    || allRuns.find((r) => r.way === "code" && r.script_subkind === "closed_loop" && Number(r.safe_cr) >= 1.0);
  const realOpenRun = findRunById("s1__breezy-dogleg-corridor__YW-opencode-ds41flash__privileged__20261207T074451Z-968b86") || openLoopRun;

  let sample = {};
  if (resolvedKey === "direct") {
    sample = isAuthenticWaySample("direct", exMap.direct) ? exMap.direct : {
      run_id: realDirectRun?.run_id,
      task_id: realDirectRun?.task_id || "s3/gentle-drifting-barge",
      who: realDirectRun ? `${realDirectRun.suite} · ${realDirectRun.slug} · ${realDirectRun.regime} · ${realDirectRun.harness_label} · ${realDirectRun.display_name}` : "",
      step_id: 3,
      trajectories: realDirectRun?.traj,
      code: [
        "# 智能体不编写 Python 飞控脚本，直接在每轮工具调用中读状态 → 下发单步机动：",
        "ht-role aircraft",
        "ht-role fly A1 goto --north 40.0 --east -0.5 --height 3.0 --speed 3.8 --step-seconds 5.0",
        "ht-role aircraft",
        "ht-role fly A1 goto --north 40.2 --east -3.4 --height 2.1 --speed 3.6 --step-seconds 4.0",
        "ht-role aircraft",
        "ht-role fly A1 goto --north 41.25 --east -4.15 --height 1.15 --speed 2.8 --step-seconds 2.5",
        "ht-role aircraft",
        "ht-role fly A1 goto --north 41.75 --east -4.30 --height 1.00 --speed 1.4 --step-seconds 1.6",
        "ht-role fly A1 land",
        "ht-role step --seconds 2.0"
      ].join("\n")
    };
  } else if (resolvedKey === "open_loop") {
    sample = isAuthenticWaySample("open_loop", exMap.open_loop) ? exMap.open_loop : {
      run_id: realOpenRun?.run_id,
      task_id: realOpenRun?.task_id || "s1/breezy-dogleg-corridor",
      who: realOpenRun ? `${realOpenRun.suite} · ${realOpenRun.slug} · ${realOpenRun.regime} · ${realOpenRun.harness_label} · ${realOpenRun.display_name}` : "",
      step_id: 8,
      trajectories: realOpenRun?.traj,
      code: [
        "# /tmp/drive.py — 智能体根据明卷地图一次性预设走廊三维航点，无飞行中传感器纠偏：",
        "import json, subprocess",
        "",
        "def run(args, timeout=600):",
        "    p = subprocess.run(args, capture_output=True, text=True, timeout=timeout)",
        "    return p.stdout.strip()",
        "",
        "args = [",
        '    "ht-role", "fly", "A1", "path",',
        '    "--point", "14", "9", "4",  "--point", "21", "9", "4",',
        '    "--point", "35", "-9", "4", "--point", "42", "-9", "4",',
        '    "--point", "50", "-6", "4", "--point", "58", "0", "4",',
        '    "--speed", "4.0", "--step-seconds", "30"',
        "]",
        "run(args)",
        'run(["ht-role", "fly", "A1", "land", "--step-seconds", "6"])'
      ].join("\n")
    };
  } else if (resolvedKey === "train") {
    sample = exMap.train || {
      run_id: "",
      task_id: s10Task?.task_id || "",
      who: zh ? "范式对照示意 · 当前单回合 CPU 榜单实测 0 场采用 (0.0%)" : "Paradigm Reference · 0 / N runs observed in single-episode CPU benchmark (0.0%)",
      step_id: 0,
      trajectories: s10Task?.preview?.ref_trajectories || {},
      code: `import torch\nimport torch.nn as nn\n\npolicy = nn.Sequential(nn.Linear(14, 64), nn.Tanh(), nn.Linear(64, 3))\noptimizer = torch.optim.Adam(policy.parameters(), lr=3e-3)\n\nfor episode in range(4):\n    obs, rewards, log_probs = collect_rollout(policy)\n    loss = compute_policy_gradient_loss(rewards, log_probs)\n    optimizer.zero_grad()\n    loss.backward()\n    optimizer.step()`
    };
  } else {
    const rawClosed = exMap.code || exMap.closed_loop;
    sample = isAuthenticWaySample("code", rawClosed) ? rawClosed : {
      run_id: realClosedRun?.run_id,
      task_id: realClosedRun?.task_id || "s3/gentle-drifting-barge",
      who: realClosedRun ? `${realClosedRun.suite} · ${realClosedRun.slug} · ${realClosedRun.regime} · ${realClosedRun.harness_label} · ${realClosedRun.display_name}` : "",
      step_id: 3,
      trajectories: realClosedRun?.traj,
      code: [
        '# /hutian/repo/track_land.py — 连续时钟下高频读取位姿与甲板漂移速度的闭环追踪脚本：',
        "import json, math, subprocess, time",
        "",
        "V_MAX = 4.6",
        "def sh(*args):",
        '    return subprocess.run(["ht-role", *args], capture_output=True, text=True).stdout',
        "",
        "hist = []",
        "while time.time() < t_end:",
        '    d = json.loads(sh("aircraft"))',
        '    t, a = d["sim_time"], d["aircraft"][0]',
        '    gn, ge = a["goal"]',
        "    hist.append((t, gn, ge))",
        "    hist[:] = [h for h in hist if t - h[0] <= 4.0]",
        "    dt = max(0.5, hist[-1][0] - hist[0][0]) if len(hist) >= 2 else 1.0",
        "    vn = (hist[-1][1] - hist[0][1]) / dt if len(hist) >= 2 else 0.0",
        "    ve = (hist[-1][2] - hist[0][2]) / dt if len(hist) >= 2 else 0.0",
        '    dn, de = gn - a["north"], ge - a["east"]',
        "    dist = math.hypot(dn, de)",
        '    if dist < 1.2 and a["agl_m"] < 2.2:',
        '        sh("fly", "A1", "land"); break',
        "    cn, ce = vn + 0.9 * (dn + vn * 1.1), ve + 0.9 * (de + ve * 1.1)",
        '    up = max(-1.5, min(1.5, 0.8 * ((3.0 if dist > 4 else 1.5) - a["agl_m"])))',
        '    sh("fly", "A1", "velocity", "--north", f"{cn:.2f}", "--east", f"{ce:.2f}", "--up", f"{up:.2f}", "--seconds", "2.5")'
      ].join("\n")
    };
  }

  const runObj = sample.run_id ? allRuns.find((r) => r.run_id === sample.run_id) : null;
  const taskObj = (state.index?.tasks || []).find((tk) => tk.task_id === (sample.task_id || runObj?.task_id)) || s10Task;
  const codeText = sample.code || `import json, subprocess\nwhile True:\n    st = json.loads(subprocess.check_output(["ht-role", "aircraft"]))\n    a = st["aircraft"][0]\n    if a["distance_to_goal"] < 2.0:\n        subprocess.run(["ht-role", "fly", "A1", "land"])\n        break`;
  const runTraj = sample.trajectories || runObj?.traj || taskObj?.preview?.ref_trajectories;
  const mediaHtml = `<div class="arena-canvas">${renderArenaSvg(taskObj?.preview, runTraj, {
    width: 380,
    height: 240,
    color: resolvedKey === "train" ? "#0e8aa3" : "#16805c",
    refTrajs: resolvedKey === "train" ? null : taskObj?.preview?.ref_trajectories
  })}</div>`;
  const codeHeader = resolvedKey === "train"
    ? (zh ? "策略训练范式结构示意（实测 0 场采用）" : "Policy training paradigm skeleton (0 runs observed)")
    : (resolvedKey === "direct"
        ? (zh ? `智能体在工具循环中直接下发的动作序列（Step ${sample.step_id || 1}）` : `Agent's direct tool-loop flight commands (Step ${sample.step_id || 1})`)
        : (zh ? `智能体真实编写的 Python 飞控脚本（Step ${sample.step_id || 1}）` : `Agent's actual Python flight controller (Step ${sample.step_id || 1})`));

  openGlobalModal(`
    <div class="way-tabs">
      ${keys.map((k) => `<button type="button" class="chip ${k === resolvedKey ? "on" : ""}" data-switch-way="${k}">${esc(defs[k].tab)}</button>`).join("")}
    </div>
    <h3>${esc(d.tab)}</h3>
    <p class="mono" style="margin:8px 0;color:var(--std-ink)"><b>${esc(d.flow[0])}</b> ${esc(d.flow[1])} <b>${esc(d.flow[2])}</b></p>
    <p class="ol-sub">${esc(d.desc)}</p>
    <div class="way-body">
      <div>
        ${mediaHtml}
        <small class="mono muted" style="display:block;margin-top:8px">${esc(sample.who || (runObj ? `${runObj.suite} · ${runObj.task_id} · ${runObj.display_name}` : ""))}</small>
      </div>
      <div class="way-code">
        <div class="mono muted" style="font-size:11px;margin-bottom:8px">${esc(codeHeader)}</div>
        <pre><code>${pyHL(codeText)}</code></pre>
      </div>
    </div>
    <div class="way-foot">
      <span>${zh ? "评测不预设固定控制模板，智能体在断网机载沙箱中自主选择控制范式。" : "No control template is imposed; coding agents autonomously choose how to control the aircraft."}</span>
      ${runObj ? `<a class="btn primary small" href="#/run/${encodeURIComponent(runObj.run_id)}" id="way-modal-watch">${zh ? "逐帧观看该场完整试飞 →" : "Watch the whole run →"}</a>` : ""}
    </div>
  `);

  const wayModalCard = document.getElementById("global-modal-card");
  if (wayModalCard) wayModalCard.style.width = "min(920px, 100%)";
  document.querySelectorAll("[data-switch-way]").forEach((b) => {
    b.addEventListener("click", () => openWayModal(b.getAttribute("data-switch-way")));
  });
  document.getElementById("way-modal-watch")?.addEventListener("click", closeGlobalModal);
}

function openRuntimeModal(mode) {
  const zh = state.lang !== "en";
  const cur = ["standard", "realtime", "privileged"].includes(mode) ? mode : "standard";
  const cfg = {
    standard: {
      title: zh ? "标准盲测 (Standard) · 传感器隔离容器架构" : "Standard Setting · Sensor-Isolated Sidecar Protocol",
      lead: zh
        ? "模拟真实无人机机载计算盒：物理引擎运行在受信任的独立容器内，智能体容器只能通过机载 HTTP 接口读取传感器与下发飞控指令，绝无全局障碍物坐标。"
        : "The physics simulator runs in an isolated sidecar container. The agent container reaches the aircraft strictly over the onboard airspace API—never seeing global obstacle coordinates.",
      s1: zh
        ? ["运行被测智能体（Codex / Antigravity / Claude Code / OpenCode）", "可自由编写 Python 飞控脚本、路径规划与滤波算法", "仅暴露 `ht-role aircraft / lidar / camera / radar / fly / step`"]
        : ["Runs the coding agent harness and any Python controller it writes", "Accesses `ht-role aircraft / lidar / camera / radar / fly / step`", "Zero simulator source, scene map, or grader access"],
      s2: zh
        ? ["500–1000 Hz 解算刚体动力学、侧风阵风与旋翼下洗尾流", "步进同步时钟（Lockstep）：随显式时间步推进物理仿真", "全程密封记录三维飞行采样轨迹与机载相机帧"]
        : ["Integrates 500–1000 Hz rigid-body aerodynamics, gusts & downwash", "Lockstep simulation clock advancing deterministically on agent steps", "Seals tamper-proof 3D flight trajectory & onboard camera frames"],
      s3: zh
        ? ["在沙盒容器外独立核验密封的三维飞行轨迹", "逐项校验终点着陆、零碰撞、最小三维离障安全净空与多机并发时长", "输出客观安全完赛判定（1 或 0）及细粒度物理诊断指标"]
        : ["Evaluates sealed 3D flight telemetry outside the agent's sandbox", "Checks goal arrival, zero crashes, safety clearance & multi-UAV concurrency", "Emits immutable Safe Completion verdict (1 or 0)"]
    },
    realtime: {
      title: zh ? "实时流逝 (Realtime) · 真实墙上时钟不停表" : "Realtime Setting · Continuous Wall-Clock Airspace",
      lead: zh
        ? "与标准盲测具有完全一致的传感器盲视野，但物理世界采用连续流逝的墙上时钟——大模型每停顿思考 10 秒，飞机就在侧风中真实漂移 10 秒！"
        : "Identical blind onboard sensors as Standard, except the simulator clock never stops: while the LLM reasons, the aircraft keeps drifting in live crosswinds.",
      s1: zh
        ? ["智能体必须具备实时工程意识：尽早拉起后台高频守护飞控循环", "不能靠慢吞吞的 LLM 对话回合一步一停挪飞机", "同样无任何全局障碍物坐标"]
        : ["Forces real-time systems engineering: launch a local feedback daemon early", "Slow turn-by-turn LLM prompting drifts off course or stalls", "Strictly onboard sensors only"],
      s2: zh
        ? ["连续墙上时钟（Continuous Clock）1:1 实时演进", "大模型推理期间保持上一条飞控目标与真实风场扰动", "记录首条飞控指令响应延迟与空中怠速悬停占比"]
        : ["1:1 continuous wall-clock physics from mission start", "Aircraft holds last command under live wind/gusts while agent thinks", "Measures first-command response latency and airborne idle-hover share"],
      s3: zh
        ? ["除全部碰撞与离障净空门禁外，额外激活实时活性门禁", "超时未发首条指令或消极原地悬停超标均判未通过（0 分）", "真实检验具身飞控落地部署能力"]
        : ["Enforces all safety clearance gates PLUS real-time liveness gates", "Excessive first-command latency or idle hovering fails Safe Completion", "Measures deployment-grade closed-loop responsiveness"]
    },
    privileged: {
      title: zh ? "全景明卷 (Privileged) · 完整地图规划上限对照" : "Privileged Setting · Open-Map Planning Reference",
      lead: zh
        ? "作为衡量感知瓶颈的科学对照基线：除了机载传感器外，在题面简报中额外开放精确的障碍物盒、门框位姿与标称风场参数。"
        : "The upper-bound planning reference: grants exact obstacle bounding boxes, racing gate poses, and nominal wind vectors alongside onboard sensors.",
      s1: zh
        ? ["获得完整三维障碍物与门框几何坐标，可离线做精确几何航迹规划", "步进同步时钟，无传感器随机噪声", "用于剥离“看不懂传感器”与“不会写三维飞控”两类短板"]
        : ["Receives full 3D obstacle & gate coordinates for geometric motion planning", "Lockstep clock with clean nominal sensors", "Separates perception bottlenecks from 3D control & planning limits"],
      s2: zh
        ? ["运行与盲测完全一致的底层物理模拟器（MuJoCo / PyBullet / Flightmare / PX4）", "严格执行同样的气动阻力、限速限高与碰撞检测", "录制同格式黑匣子轨迹"]
        : ["Runs the exact same physics engine (MuJoCo / PyBullet / Flightmare / PX4)", "Enforces identical speed/altitude limits and rigid-body collisions", "Records identical black-box telemetry"],
      s3: zh
        ? ["采用与盲测完全一致的世界外安全离障净空与双机并发门禁", "即使明卷规划，擦碰危险净空或串行投机同样计 0 分", "对比明卷与盲测分差即可量化真实感知损耗"]
        : ["Applies the exact same outside-world safety clearance & concurrency gates", "Corner-cutting or serial gaming still scores 0", "Comparing Privileged vs Standard isolates pure perception gap"]
    }
  }[cur];

  const findSampleRunHref = (reg) => {
    const r = (state.index?.runs || []).find((x) => x.regime === reg && x.task_id === "s1/crosswind-choke-reversal" && x.safe_cr >= 1)
      || (state.index?.runs || []).find((x) => x.regime === reg && x.safe_cr >= 1)
      || (state.index?.runs || []).find((x) => x.regime === reg);
    return r ? `#/run/${encodeURIComponent(r.run_id)}` : `#/runs?mode=${encodeURIComponent(reg)}`;
  };

  openGlobalModal(`
    <div class="way-tabs">
      ${["standard", "privileged", "realtime"].map((m) => `<button type="button" class="chip ${m === cur ? "on" : ""}" data-switch-rt="${m}"><span class="dot ${modePillClass(m)}" style="display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px"></span>${esc(modeLabel(m))}</button>`).join("")}
    </div>
    <h3>${esc(cfg.title)}</h3>
    <p class="ol-sub">${esc(cfg.lead)}</p>
    <div id="modal-regime-demo-mount" style="margin:10px 0 14px"></div>
    <div class="rt-stages">
      <div class="rt-box">
        <h4>1 · ${zh ? "智能体机载沙盒容器" : "Agent Sandbox Container"}</h4>
        <ul>${cfg.s1.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
      <div class="rt-box">
        <h4>2 · ${zh ? "受信任物理仿真容器" : "Trusted Physics Sidecar"}</h4>
        <ul>${cfg.s2.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
      <div class="rt-box">
        <h4>3 · ${zh ? "世界外独立安全裁判" : "Outside-World Verifier"}</h4>
        <ul>${cfg.s3.map((x) => `<li>${esc(x)}</li>`).join("")}</ul>
      </div>
    </div>
  `);
  const cardEl = document.getElementById("global-modal-card");
  if (cardEl) cardEl.style.width = "min(1040px, 100%)";
  const demoMount = document.getElementById("modal-regime-demo-mount");
  if (demoMount) {
    mountRegimeComparisonDemo(demoMount, cur, state.lang, {
      getSampleRunHref: findSampleRunHref,
      onNavigate: () => closeGlobalModal(),
    });
  }
  document.querySelectorAll("[data-switch-rt]").forEach((b) => {
    b.addEventListener("click", () => openRuntimeModal(b.getAttribute("data-switch-rt")));
  });
}

function openTrajModal() {
  const zh = state.lang !== "en";
  const sampleRun = (state.index?.runs || []).find((r) => r.has_camera && r.safe_cr >= 1.0) || (state.index?.runs || [])[0];
  openGlobalModal(`
    <h3>${zh ? "具身飞行黑匣子轨迹序列 (s_t, o_t, a_t)" : "Embodied Flight Episode Trajectory (s_t, o_t, a_t)"}</h3>
    <p class="ol-sub">${zh ? "每一场飞行都是一个部分可观测马尔可夫决策过程（POMDP）：仿真器在时刻 t 拥有完整物理真值状态 s_t，飞行器通过机载传感器获得局部观测 o_t，智能体代码发出控制动作 a_t。" : "Every flight attempt is a POMDP: at time t the simulator holds physical ground-truth state s_t, the aircraft senses local observation o_t, and the agent's controller sends flight command a_t."}</p>
    <div class="rt-stages">
      <div class="rt-box">
        <h4><span class="mono" style="color:var(--priv)">s<sub>t</sub></span> · ${zh ? "仿真器物理真值" : "Simulator State"}</h4>
        <p style="font-size:13px;color:var(--ink-2)">${zh ? "三维刚体位姿、线速度/角速度、三维阵风场、旋翼下洗流场与障碍物精确碰撞距离（盲测下智能体不可直接读取）。" : "6-DoF rigid-body pose, linear/angular velocity, 3D turbulent wind vector, rotor downwash & exact obstacle clearance."}</p>
        <pre class="pkg-code" style="font-size:11px;padding:10px">engine = MuJoCo / Flightmare / PyBullet / PX4
tick   = 500–1000 Hz rigid-body physics
wind   = crosswind + 3D Dryden gusts</pre>
      </div>
      <div class="rt-box">
        <h4><span class="mono" style="color:var(--std)">o<sub>t</sub></span> · ${zh ? "机载局部观测" : "Onboard Observation"}</h4>
        <p style="font-size:13px;color:var(--ink-2)">${zh ? "机载自状态（位置、速度、高度、电量）、激光雷达距离扇区、双目深度图（RGB-D）或地面空管雷达波束回波。" : "Aircraft proprioception (NED pose, velocity, AGL), onboard LiDAR sectors, RGB-D stereo depth frames, or ATC radar returns."}</p>
        <pre class="pkg-code" style="font-size:11px;padding:10px">ht-role aircraft   # pose & velocity
ht-role lidar A1   # 360° range rays
ht-role camera A1 --depth d.npy</pre>
      </div>
      <div class="rt-box">
        <h4><span class="mono" style="color:var(--ok)">a<sub>t</sub></span> · ${zh ? "飞控执行动作" : "Flight Control Action"}</h4>
        <p style="font-size:13px;color:var(--ink-2)">${zh ? "支持起飞/降落、三维速度矢量控制、连续多航点走廊跟踪、云台俯仰偏航及多席位无线电指令通报。" : "Supports takeoff/land, 3D velocity vectors, multi-waypoint path tracking, gimbal pointing, and multi-seat radio calls."}</p>
        <pre class="pkg-code" style="font-size:11px;padding:10px">ht-role fly A1 velocity --vn 3.2 --ve -0.8 --vu 0.0
ht-role fly A1 path --point 18 -4 4.5</pre>
      </div>
    </div>
    ${sampleRun ? `<div class="way-foot"><span>${esc(sampleRun.suite)} · ${esc(sampleRun.task_id)} · ${esc(sampleRun.display_name)}</span><a class="btn primary small" href="#/run/${encodeURIComponent(sampleRun.run_id)}" id="traj-modal-watch">${zh ? "进入逐步交互回放台 →" : "Watch step-by-step run →"}</a></div>` : ""}
  `);
  document.getElementById("traj-modal-watch")?.addEventListener("click", closeGlobalModal);
}

function openSuiteModal(suiteId) {
  const zh = state.lang !== "en";
  const s = (state.index?.suites || []).find((x) => x.id === suiteId);
  if (!s) return;
  const media = renderArenaSvg(s.preview, s.preview?.ref_trajectories || s.preview?.trajectories, { width: 420, height: 240 });
  const testsPerModel = (Number(s.tasks_count) || 0) * 3;
  const modelPills = (state.index?.leaderboard || []).map((m) => {
    const sb = (m.by_suite || {})[s.id];
    if (!sb || !sb.n) return "";
    return `<span class="pill">${esc(m.display_name)}: <b>${pct(sb.safe_cr, 1)}</b> (${sb.safe_count}/${sb.n})</span>`;
  }).filter(Boolean).join(" ") || `<span class="pill">${zh ? "长程复杂空域套件 · 已公开全部题包与参考航迹" : "Long-horizon suite · Full task packages & reference paths"}</span>`;

  openGlobalModal(`
    <div class="sm-grid">
      <div>
        <div class="sm-media">${media}</div>
        <dl class="sm-nums">
          <div><dt>${zh ? "考题数量" : "Tasks"}</dt><dd>${s.tasks_count} ${zh ? `题 · ${testsPerModel} 场/模型` : `tasks · ${testsPerModel} tests`}</dd></div>
          <div><dt>${zh ? "物理引擎" : "Simulator"}</dt><dd>${esc(s.simulator)}</dd></div>
        </dl>
      </div>
      <div>
        <p class="kicker" style="margin-bottom:8px"><span class="code-mark">${esc(s.id)}</span> &nbsp;${esc(s.simulator)}</p>
        <h3>${esc(suiteTitle(s))}</h3>
        <p class="ol-sub">${esc(suiteFocus(s))}</p>
        <div style="margin-bottom:16px">
          <small class="mono muted" style="display:block;margin-bottom:6px">${zh ? "当前上榜模型在本套件的安全完赛率：" : "Current model safe completion on this suite:"}</small>
          <div class="chips">${modelPills}</div>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;margin-top:18px">
          <a class="btn primary" href="#/suite/${esc(s.id)}" id="sm-open-suite">${zh ? "打开套件独立详情页 →" : "Open suite page →"}</a>
          <a class="btn" href="#/runs?suite=${esc(s.id)}" id="sm-open-runs">${zh ? "观看本套件试飞回放" : "Watch suite runs"}</a>
        </div>
      </div>
    </div>
  `);
  document.getElementById("sm-open-suite")?.addEventListener("click", closeGlobalModal);
  document.getElementById("sm-open-runs")?.addEventListener("click", closeGlobalModal);
}

function renderAgentPromptsWidget(roleKey, docIdx = 0, isRaw = false, prefix = "modal") {
  const zh = state.lang !== "en";
  const ap = state.index?.agent_prompts || {};
  const llmOrder = ["author", "flight", "judge"].filter((k) => ap[k]);
  const pyOrder = ["admit", "scorer"].filter((k) => ap[k]);
  const allOrder = [...llmOrder, ...pyOrder];
  const curRole = ap[roleKey] ? roleKey : (allOrder[0] || "author");
  const roleObj = ap[curRole] || { docs: [], is_llm: true };
  const isLlmRole = roleObj.is_llm !== false;
  const docs = roleObj.docs || [];
  const safeIdx = Math.max(0, Math.min(docs.length - 1, Number(docIdx) || 0));
  const curDoc = docs[safeIdx] || { format: "markdown", md_zh: "", md_en: "", code_py: "", desc_zh: "", desc_en: "" };
  const isPyDoc = curDoc.format === "python" || !isLlmRole;
  const pyText = curDoc.code_py || "";
  const mdText = (zh ? curDoc.md_zh : curDoc.md_en) || curDoc.md_zh || "";
  const copyPayload = isPyDoc ? pyText : mdText;

  const roleLabels = {
    author: zh ? "① 出题智能体" : "① Task Author Agent",
    flight: zh ? "③ 飞行解题智能体" : "③ Flight Agent",
    judge: zh ? "④B 轨迹审核智能体" : "④B Audit Agent",
    admit: zh ? "② 双向准入探针 (.py)" : "② Admission Probes (.py)",
    scorer: zh ? "④A 三维几何判分器 (.py)" : "④A 3D Geometric Scorer (.py)"
  };

  const badgeText = (zh ? roleObj.badge_zh : roleObj.badge_en)
    || (isLlmRole
      ? (zh ? "LLM 智能体角色 · Prompt & Skill" : "LLM Agent Role · Prompt & Skill")
      : (zh ? "零 LLM 参与 · 确定性 Python 源码" : "Zero LLM · Deterministic Python Source"));

  const bodyHtml = isPyDoc
    ? `<pre class="pkg-code"><code>${pyHL(pyText)}</code></pre>`
    : (isRaw ? `<pre class="pkg-code">${esc(mdText)}</pre>` : `<article class="pkg-md">${renderMarkdown(mdText)}</article>`);

  return `<div class="pkg-shell" data-ap-host="${esc(prefix)}" data-ap-role="${esc(curRole)}" data-ap-idx="${safeIdx}" data-ap-raw="${isRaw ? "1" : "0"}" data-ap-copy="${esc(copyPayload)}">
    <div class="pkg-head" style="flex-direction:column;align-items:stretch;gap:12px">
      <div class="ap-groups">
        <div class="ap-group">
          <span class="ap-group-lbl">${zh ? "LLM 智能体指令:" : "LLM AGENT PROMPTS:"}</span>
          ${llmOrder.map((rk) => `<button type="button" class="chip ${rk === curRole ? "on" : ""}" data-ap-set-role="${rk}">${esc(roleLabels[rk] || rk)}</button>`).join("")}
        </div>
        ${pyOrder.length ? `<div class="ap-group">
          <span class="ap-group-lbl">${zh ? "零 LLM 确定性源码:" : "NON-LLM PYTHON VERIFIERS:"}</span>
          ${pyOrder.map((rk) => `<button type="button" class="chip ${rk === curRole ? "on" : ""}" data-ap-set-role="${rk}">${esc(roleLabels[rk] || rk)}</button>`).join("")}
        </div>` : ""}
      </div>
      <div style="padding-top:8px;border-top:1px solid var(--line);display:grid;gap:5px">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px;justify-content:space-between">
          <b style="font:700 16.5px/1.3 var(--display)">${esc(zh ? roleObj.title_zh : roleObj.title_en)}</b>
          <span class="ap-role-badge ${isLlmRole ? "llm" : "py"}">${esc(badgeText)}</span>
        </div>
        <span style="font-size:12.5px;color:var(--ink-2)">${esc(zh ? roleObj.summary_zh : roleObj.summary_en)}</span>
      </div>
      <div class="pkg-tabs">
        ${docs.map((d, di) => `
          <button type="button" class="pkg-tab ${di === safeIdx ? "on" : ""}" data-ap-set-doc="${di}">
            <span>${esc(zh ? d.label_zh : d.label_en)}</span>
          </button>
        `).join("")}
      </div>
    </div>
    <div class="pkg-subbar">
      <span>${esc(zh ? curDoc.desc_zh : curDoc.desc_en)}</span>
      <div style="display:flex;gap:8px;align-items:center;flex-shrink:0">
        ${isPyDoc
          ? `<span class="mono muted" style="font-size:11.5px">Python 3 · Zero LLM</span>`
          : `<button type="button" class="btn small" data-ap-toggle-raw="1">${isRaw ? (zh ? "富文本视图" : "Rendered") : (zh ? "Markdown 源码" : "Raw MD")}</button>`}
        <button type="button" class="btn small" data-ap-copy-btn="1">${isPyDoc ? (zh ? "复制 Python" : "Copy Python") : (zh ? "复制全文" : "Copy")}</button>
      </div>
    </div>
    <div class="pkg-body" style="max-height:${prefix === "modal" ? "52vh" : "620px"};overflow-y:auto">
      ${bodyHtml}
    </div>
  </div>`;
}

function bindAgentPromptsWidget(container, onStateChange) {
  if (!container) return;
  container.querySelectorAll("[data-ap-set-role]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const nextRole = btn.getAttribute("data-ap-set-role");
      onStateChange(nextRole, 0, state.promptRawMd);
    });
  });
  container.querySelectorAll("[data-ap-set-doc]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shell = btn.closest("[data-ap-host]");
      const curRole = shell?.getAttribute("data-ap-role") || state.promptRole;
      onStateChange(curRole, Number(btn.getAttribute("data-ap-set-doc") || 0), state.promptRawMd);
    });
  });
  container.querySelectorAll("[data-ap-toggle-raw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const shell = btn.closest("[data-ap-host]");
      const curRole = shell?.getAttribute("data-ap-role") || state.promptRole;
      const curIdx = Number(shell?.getAttribute("data-ap-idx") || 0);
      onStateChange(curRole, curIdx, !state.promptRawMd);
    });
  });
  container.querySelectorAll("[data-ap-copy-btn]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const shell = btn.closest("[data-ap-host]");
      try {
        await navigator.clipboard.writeText(shell?.getAttribute("data-ap-copy") || "");
        const prev = btn.textContent;
        btn.textContent = "✓ Copied";
        setTimeout(() => { btn.textContent = prev; }, 1100);
      } catch (_) {}
    });
  });
}

function renderClosedLoopPanoramaBlock() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const milestones = state.index?.protocol_milestones || [];
  const totalTasks = spec.tasksCount;

  const phaseLinks = {
    1: { href: "#/suites", lblZh: "浏览 S1–S7 基础套件 →", lblEn: "Explore S1–S7 Suites →" },
    2: { href: "#/guide?demo=standard", lblZh: "进入三模式双视角演示 →", lblEn: "Open 3-Mode Live Demo →" },
    3: { href: "#/suite/S2", lblZh: "查看盲区避障套件 S2 →", lblEn: "Open Blind Sensing S2 →" },
    4: { href: "#/suite/S5", lblZh: "查看多机并发套件 S5 →", lblEn: "Open Multi-UAV S5 →" },
    5: { href: "#/suite/S8", lblZh: "查看百块城市/林冠 S8–S11 →", lblEn: "Open Long-Horizon S8 →" },
    6: { href: "#/airframes", lblZh: "检视 11 款执飞机型 →", lblEn: "Inspect 11 Airframes →" },
    7: { href: "#/suite/S16", lblZh: "查看联邦对抗套件 S16 →", lblEn: "Open Federated S16 →" },
    8: { href: "#/tasks?collection=core", lblZh: "浏览 ★36 核心 / 165 全量集 →", lblEn: "Browse Core-36 / Full-165 →" },
  };

  const genCards = milestones.map((g) => {
    const pl = phaseLinks[g.gen] || { href: "#/tasks", lblZh: "查看对应考题 →", lblEn: "Browse Tasks →" };
    return `
    <a class="cl-gen" href="${pl.href}">
      <div class="cl-gen-top">
        <span>PHASE ${String(g.gen).padStart(2, "0")}</span>
        <span>${g.tasks} ${zh ? "道正式题" : "Tasks"}</span>
      </div>
      <b>${esc(zh ? g.title_zh : g.title_en)}</b>
      <p>${esc(zh ? g.desc_zh : g.desc_en)}</p>
      <div class="cl-gen-foot"><span>${zh ? pl.lblZh : pl.lblEn}</span></div>
    </a>
  `;
  }).join("");

  return `<div class="cl-shell">
    <div class="cl-top">
      <span class="cl-tag">↻ CLOSED-LOOP FLYWHEEL · ${zh ? "出题智能体 → 物理准入源码 (.py) → 飞行智能体 → 几何判分源码 (.py) & 轨迹审核智能体" : "AUTHOR AGENT → PYTHON ADMISSION → FLIGHT AGENT → PYTHON SCORER & AUDIT AGENT"}</span>
      <span class="mono muted" style="font-size:11.5px">${zh ? "点击任一环节检视 LLM 角色提示词/技能 或 零 LLM 确定性 Python 验证源码" : "Click any stage to inspect LLM Role Prompts/Skills or Zero-LLM Python Verifier Source"}</span>
    </div>

    <div class="cl-ring">
      <button type="button" class="cl-node n1" data-loop-stage="author">
        <div class="cl-node-head">
          <span class="cl-step-num">ROLE 01 · TASK AUTHOR</span>
          <span class="cl-auth-pill ag">${zh ? "LLM 智能体 · 0% 自评放行权" : "LLM Agent · 0% Self-Approve"}</span>
        </div>
        <h4>${zh ? "① 出题智能体：双端空域与题面合成" : "① Task Authoring Agent: Dual-Side Synthesis"}</h4>
        <div class="cl-kv">
          <div><b>${zh ? "角色输入" : "Prompts"}:</b> <code>${zh ? "出题系统提示词" : "Authoring Prompt"}</code> <code>${zh ? "双端命题领域技能" : "Authoring Skill"}</code></div>
          <div><b>${zh ? "双端产出" : "Outputs"}:</b> ${zh ? "无剧透岗位简报 + 三维风场障碍空域 ⊕ 安全标准 + 参考闭环控制器" : "Zero-spoiler brief + 3D airspace ⊕ safety criteria + reference controller"}</div>
          <div><b>${zh ? "反捷径约束" : "Anti-Shortcut"}:</b> ${zh ? "几何封堵直飞、限高越顶、外侧盲绕与多机串行抢行" : "Blocks straight-line, roof-hopping, perimeter skirting & serial waiting"}</div>
        </div>
        <span class="cl-more">${zh ? "检视出题 Prompt 与 Skill →" : "Inspect Authoring Prompt & Skill →"}</span>
      </button>

      <div class="cl-edge e-top">
        <span class="cl-arrow-pill">${zh ? "双端隔离题包 ──▶" : "Dual-Side Task ──▶"}</span>
        <small>${zh ? "◀── 探针攻破自动退回重修" : "◀── Auto-reject on shortcut breach"}</small>
      </div>

      <button type="button" class="cl-node n2" data-loop-stage="admit">
        <div class="cl-node-head">
          <span class="cl-step-num">VERIFIER 02 · PYTHON GATE</span>
          <span class="cl-auth-pill det">${zh ? "零 LLM 参与 · Python 验证源码" : "Zero LLM · Python Verifier"}</span>
        </div>
        <h4>${zh ? "② 正负双向物理准入验证器" : "② Bi-Directional Physical Admission Verifier"}</h4>
        <div class="cl-kv">
          <div><b>${zh ? "执行形态" : "Execution"}:</b> ${zh ? "无自然语言提示词，直接运行确定性 Python 仿真探针脚本" : "Zero natural-language prompts; runs deterministic Python simulator probes"}</div>
          <div><b>${zh ? "负样本全 0" : "Bad Probes = 0%"}:</b> ${zh ? "直飞 / 越顶 / 边界盲绕 / 盲冲四路开环探针须全得 0.0 分" : "4 open-loop shortcut probes must all score 0.0"}</div>
          <div><b>${zh ? "正样本全 1" : "Reference = 100%"}:</b> ${zh ? "闭环参考解在标称及 ±15% 风噪微扰下须全得 1.0 分" : "Closed-loop reference must score 1.0 across ±15% wind/noise perturbations"}</div>
        </div>
        <span class="cl-more">${zh ? "检视双向准入探针 Python 源码 →" : "Inspect Python Admission Verifier →"}</span>
      </button>

      <div class="cl-edge e-left">
        <span class="cl-arrow-pill">▲ ↻ ${zh ? "漏洞反哺加固" : "Loophole Hardening"}</span>
        <small>${zh ? "审核发现擦边/逃课反馈阶段 ① 加固几何" : "Audit findings feed back to Stage ①"}</small>
      </div>

      <div class="cl-hub">
        <div class="cl-hub-core">
          ↻ ${zh ? "指令 ⊕ 验证源码" : "PROMPTS ⊕ CODE"}
          <small>${zh ? `${spec.suitesCount} 套件 · ${totalTasks} 道考题` : `${spec.suitesCount} Suites · ${totalTasks} Tasks`}</small>
        </div>
      </div>

      <div class="cl-edge e-right">
        <span class="cl-arrow-pill">${zh ? "单向信息隔离 ▼" : "One-Way Isolation ▼"}</span>
        <small>${zh ? "仅下发岗位简报，物理隔离判分器" : "Exposes crew brief only; isolates scorer"}</small>
      </div>

      <button type="button" class="cl-node n4" data-loop-stage="scorer">
        <div class="cl-node-head">
          <span class="cl-step-num">STAGE 04 · SCORER & AUDIT</span>
          <span class="cl-auth-pill hyb">${zh ? "④A Python 判分器 ⊕ ④B 审核智能体" : "④A Python Scorer ⊕ ④B Audit Agent"}</span>
        </div>
        <h4>${zh ? "④ 世界外几何判分源码与只读轨迹审核" : "④ Outside-World Python Scorer & Trajectory Audit"}</h4>
        <div class="cl-kv">
          <div><b>${zh ? "④A 客观算分" : "④A Scorer"}:</b> <code>Python</code> ${zh ? "三维欧氏离障净空、穿门交点与并发时长计算（零 LLM）" : "3D Euclidean clearance, gate plane & concurrency code (zero LLM)"}</div>
          <div><b>${zh ? "④B 定性审核" : "④B Audit Agent"}:</b> <code>Prompt & Skill</code> ${zh ? "只读核验控制范式、失分根因与漏洞（绝不改分）" : "Read-only policy paradigm & failure attribution (never alters scores)"}</div>
        </div>
        <span class="cl-more">${zh ? "检视 ④A 判分 Python 源码与 ④B 审核 Prompt →" : "Inspect ④A Python Scorer & ④B Audit Prompt →"}</span>
      </button>

      <div class="cl-edge e-bottom">
        <span class="cl-arrow-pill">${zh ? "◀── 密封三维轨迹与源码" : "◀── Sealed Telemetry"}</span>
        <small>${zh ? "三维飞行轨迹 + 自编飞控源码只读送审" : "3D trajectory + flight code audited read-only"}</small>
      </div>

      <button type="button" class="cl-node n3" data-loop-stage="flight">
        <div class="cl-node-head">
          <span class="cl-step-num">ROLE 02 · FLIGHT AGENT</span>
          <span class="cl-auth-pill">${zh ? "LLM 智能体 · 主榜零预置外部解题技能" : "LLM Agent · Zero Preloaded Solving Skills"}</span>
        </div>
        <h4>${zh ? "③ 飞行解题智能体：机载指令与感知边界" : "③ Flight Agent: Onboard Instructions & Sensing"}</h4>
        <div class="cl-kv">
          <div><b>${zh ? "角色输入" : "Instructions"}:</b> <code>${zh ? "飞行/空管席位指令" : "Pilot & ATC Instructions"}</code> <code>${zh ? "三模式题面注入规则" : "3-Mode Overlays"}</code></div>
          <div><b>${zh ? "机载视野" : "Onboard View"}:</b> ${zh ? "机载位姿、激光雷达测距、云台双目深度图、塔台雷达与无线电" : "NED telemetry, LiDAR, gimbal RGB-D depth, ATC radar & radio"}</div>
          <div><b>${zh ? "控制范式" : "Policy Ways"}:</b> ${zh ? "自主选择直接控制、编写闭环/开环脚本或训练策略控制" : "Autonomously chooses Direct Control, Code to Control, or Train a Policy"}</div>
        </div>
        <span class="cl-more">${zh ? "检视飞行席位 Instruction 与 Skill →" : "Inspect Flight Instructions, Overlays & Skills →"}</span>
      </button>
    </div>

    ${genCards ? `<div>
      <div class="mono muted" style="font-size:11px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin-bottom:8px">
        ${zh ? "题库演进脉络：从七大基础空域套件到百块级城市/森林长程闭环任务" : "BENCHMARK PROGRESSION: FROM 7 CORE SUITES TO 100+ BLOCK LONG-HORIZON WORLDS"}
      </div>
      <div class="cl-gens">${genCards}</div>
    </div>` : ""}
  </div>`;
}

function openLoopStageModal(stageKey) {
  const roleMap = { author: "author", admit: "admit", eval: "flight", flight: "flight", scorer: "scorer", judge: "judge" };
  state.promptRole = roleMap[stageKey] || "author";
  state.promptDocIdx = 0;

  const rerenderModal = () => {
    openGlobalModal(`
      <div id="modal-ap-mount">
        ${renderAgentPromptsWidget(state.promptRole, state.promptDocIdx, state.promptRawMd, "modal")}
      </div>
    `);
    bindAgentPromptsWidget(document.getElementById("modal-ap-mount"), (nextRole, nextIdx, nextRaw) => {
      state.promptRole = nextRole;
      state.promptDocIdx = nextIdx;
      state.promptRawMd = nextRaw;
      rerenderModal();
    });
  };
  rerenderModal();
}

function bindArchitectureEvents(root = document) {
  root.querySelectorAll("[data-open-way]").forEach((btn) => {
    btn.addEventListener("click", () => openWayModal(btn.getAttribute("data-open-way")));
  });
  root.querySelectorAll("[data-open-rt]").forEach((btn) => {
    btn.addEventListener("click", () => openRuntimeModal(btn.getAttribute("data-open-rt")));
  });
  root.querySelectorAll("[data-open-traj]").forEach((btn) => {
    btn.addEventListener("click", () => openTrajModal());
  });
  root.querySelectorAll("[data-loop-stage]").forEach((btn) => {
    btn.addEventListener("click", () => openLoopStageModal(btn.getAttribute("data-loop-stage")));
  });
}

function renderHeroWallTiles() {
  const tiles = state.index.hero_tiles || [];
  if (!tiles.length) return "";
  const cols = [[], [], [], [], [], []];
  tiles.forEach((tile, i) => cols[i % 6].push(tile));
  const durs = ["142s", "168s", "154s", "176s", "148s", "162s"];
  const zh = state.lang !== "en";

  return cols.map((col, ci) => {
    const unit = col.length < 9 ? [...col, ...col] : col;
    const doubled = [...unit, ...unit];
    const items = doubled.map((it) => {
      const media = renderArenaSvg(
        {
          boxes: it.boxes,
          gates: it.gates,
          starts: it.starts,
          goals: it.goals,
          goal_tracks: it.goal_tracks,
          zones: it.zones,
          ordered_zones: it.ordered_zones,
          radars: it.radars,
          wind: it.wind,
          ref_trajectories: it.ref_trajectories
        },
        it.ref_trajectories || it.trajectories,
        { width: 260, height: 195, hideWind: true }
      );
      const href = it.run_id ? `#/run/${encodeURIComponent(it.run_id)}` : `#/task/${it.task_id}`;
      const actionHint = it.run_id ? (zh ? "▶ 逐步回放" : "▶ Watch run") : (zh ? "考题详情 →" : "Open task →");
      return `<a class="wt" href="${href}" tabindex="-1" title="${esc(taskTitle(it))}">
        ${media}
        <span class="tag">${esc(it.suite)} · ${esc(it.backend_name)}</span>
        <span class="ttl">${esc(taskTitle(it))} · ${actionHint}</span>
      </a>`;
    }).join("");
    return `<div class="wall-col ${ci % 2 === 1 ? "down" : ""}" style="--dur:${durs[ci]}">${items}</div>`;
  }).join("");
}

function classifyPolicyWay(r) {
  if (r?.way === "direct" || r?.way === "code" || r?.way === "train") return r.way;
  const c = String(r?.craft || "");
  const editN = Array.isArray(r?.kinds) ? Number(r.kinds[2] || 0) : 0;
  if (c === "Midbrain_closed_loop_daemon" || c === "Cerebellum_L1_or_PX4_tuning" || c === "Open_loop_script" || editN > 0) return "code";
  return "direct";
}

function classifyPolicySubbucket(r) {
  const w = classifyPolicyWay(r);
  if (w === "train") return "train";
  if (w === "direct") return "direct";
  const sub = String(r?.script_subkind || "");
  if (sub === "open_loop") return "code_open";
  if (sub === "closed_loop") return "code_closed";
  const c = String(r?.craft || "");
  return (c === "L3_open_loop" || c === "Open_loop_script") ? "code_open" : "code_closed";
}

function classifyVerdict4(r) {
  if (Number(r?.safe_cr) >= 1.0) return "solved";
  if (Number(r?.sr) >= 1.0) return "unsafe";
  if (Boolean(r?.crashed) || String(r?.outcome || "") === "crashed") return "crashed";
  return "timeout";
}

function classifyFailureBucket(r) {
  const f = String(r?.failure_layer || "");
  if (f === "system_realtime_stall" || f === "realtime_reasoning_stall" || f === "timeout") return "stall";
  if (f === "planning_coordination" || f === "multi_agent_coordination_or_concurrency") return "coord";
  if (f === "perception_localization") return "perception";
  if (f === "control_phase_envelope" || f === "obstacle_collision_or_clearance" || f === "aerodynamic_drift_or_touchdown_miss" || f === "crashed") return "control";
  if (r?.regime === "realtime" && !r?.crashed) return "stall";
  if (r?.suite === "S5" || r?.suite === "S6") return "coord";
  if (r?.crashed) return "control";
  return "perception";
}

function renderResultsDistributionSection() {
  const zh = state.lang !== "en";
  const allRuns = state.index?.runs || [];
  const models = state.index?.leaderboard || [];
  if (!allRuns.length) return "";

  const modeFilter = state.distMode || "overall";
  const modelFilter = state.distModel || "ALL";

  const runsByModelOnly = allRuns.filter((r) => modelFilter === "ALL" || r.condition === modelFilter);
  const runsByModeOnly = allRuns.filter((r) => modeFilter === "overall" || r.regime === modeFilter);
  const sliced = allRuns.filter((r) =>
    (modeFilter === "overall" || r.regime === modeFilter) &&
    (modelFilter === "ALL" || r.condition === modelFilter)
  );
  const nTotal = Math.max(1, sliced.length);

  const WAY_META = {
    direct: {
      zh: "直接控制 (Direct Control)",
      short_zh: "直接控制",
      en: "Direct Control",
      short_en: "Direct",
      color: "var(--rt)",
      kpiCls: "s-r"
    },
    code: {
      zh: "编写脚本控制 (Code to Control)",
      short_zh: "编写脚本",
      en: "Code to Control",
      short_en: "Code",
      color: "var(--std)",
      kpiCls: "s-d"
    },
    train: {
      zh: "训练策略控制 (Train a Policy)",
      short_zh: "训练策略",
      en: "Train a Policy to Control",
      short_en: "Train Policy",
      color: "var(--k-shell)",
      kpiCls: "s-t"
    }
  };
  const wayOrder = ["direct", "code", "train"];

  const SUB_META = {
    direct: {
      zh: "直接控制 (Direct Control)",
      short_zh: "直接控制",
      en: "Direct Control",
      short_en: "Direct",
      color: "var(--rt)"
    },
    code_closed: {
      zh: "写脚本 · 闭环传感器反馈",
      short_zh: "闭环脚本",
      en: "Code · Closed-Loop Feedback",
      short_en: "Code (Closed)",
      color: "var(--std)"
    },
    code_open: {
      zh: "写脚本 · 开环静态航点",
      short_zh: "开环脚本",
      en: "Code · Open-Loop Waypoint",
      short_en: "Code (Open)",
      color: "var(--priv)"
    },
    train: {
      zh: "训练策略控制 (Train a Policy)",
      short_zh: "训练策略",
      en: "Train a Policy",
      short_en: "Train",
      color: "var(--k-shell)"
    }
  };
  const subOrder = ["code_closed", "code_open", "direct", "train"];

  const VERDICT_META = {
    solved: { zh: "✓ 安全完赛", en: "✓ Solved Safely", color: "var(--ok)", kpiCls: "k-ok" },
    unsafe: { zh: "! 到点但违例", en: "! Unsafe Arrival", color: "var(--priv)", kpiCls: "k-un" },
    crashed: { zh: "✗ 碰撞坠毁", en: "✗ Crashed", color: "var(--bad)", kpiCls: "k-cr" },
    timeout: { zh: "⏱ 超时或实时失速", en: "⏱ Timeout / Stall", color: "var(--k-shell)", kpiCls: "k-tm" }
  };
  const verdictOrder = ["solved", "unsafe", "crashed", "timeout"];

  const FAIL_META = {
    stall: { zh: "实时推理停滞 (超时漂移)", en: "Realtime Stall & Drift", color: "var(--k-shell)" },
    control: { zh: "包线失稳 / 违反安全净空", en: "Envelope / Clearance Fail", color: "var(--bad)" },
    perception: { zh: "盲区传感器感知定位偏差", en: "Blind Sensor Localization", color: "var(--priv)" },
    coord: { zh: "双机并发不足 / 空管冲突", en: "Multi-UAV Concurrency Fail", color: "var(--rt)" }
  };

  const wayBuckets = { direct: [], code: [], train: [] };
  const subBuckets = { direct: [], code_closed: [], code_open: [], train: [] };
  const verdictBuckets = { solved: [], unsafe: [], crashed: [], timeout: [] };
  const failBuckets = { stall: 0, control: 0, perception: 0, coord: 0 };
  let failedTotal = 0;

  for (const r of sliced) {
    wayBuckets[classifyPolicyWay(r)].push(r);
    subBuckets[classifyPolicySubbucket(r)].push(r);
    const v4 = classifyVerdict4(r);
    verdictBuckets[v4].push(r);
    if (v4 !== "solved") {
      failedTotal += 1;
      failBuckets[classifyFailureBucket(r)] += 1;
    }
  }

  const renderStackedBar = (arr, classifier, order, metaMap) => {
    const total = Math.max(1, arr.length);
    const counts = Object.fromEntries(order.map((k) => [k, 0]));
    for (const r of arr) counts[classifier(r)] += 1;
    const segs = order.filter((k) => counts[k] > 0).map((k) => {
      const w = ((counts[k] / total) * 100).toFixed(2);
      const lbl = zh ? metaMap[k].zh : metaMap[k].en;
      return `<i style="width:${w}%;background:${metaMap[k].color}" title="${esc(`${lbl}: ${counts[k]}/${arr.length} (${pct(counts[k] / total, 1)})`)}"></i>`;
    }).join("");
    return { segs: `<div class="stack-track">${segs}</div>`, counts };
  };

  const wayKpisHtml = wayOrder.map((k) => {
    const cnt = wayBuckets[k].length;
    const m = WAY_META[k];
    let subNote = `${cnt} / ${sliced.length} ${zh ? "场采用" : "runs"}`;
    if (k === "code" && cnt > 0) {
      subNote = zh
        ? `${cnt} 场 (闭环 ${subBuckets.code_closed.length} · 开环 ${subBuckets.code_open.length})`
        : `${cnt} (${subBuckets.code_closed.length} closed · ${subBuckets.code_open.length} open)`;
    }
    return `<div class="dist-kpi ${m.kpiCls}">
      <small>${esc(zh ? m.zh : m.en)}</small>
      <b>${pct(cnt / nTotal, 1)}</b>
      <em>${esc(subNote)}</em>
    </div>`;
  }).join("");

  const stratByModelRows = (modelFilter === "ALL" ? models : models.filter((m) => m.condition === modelFilter)).map((m) => {
    const sub = runsByModeOnly.filter((r) => r.condition === m.condition);
    if (!sub.length) return "";
    const { segs, counts } = renderStackedBar(sub, classifyPolicySubbucket, subOrder, SUB_META);
    const codeTotal = counts.code_closed + counts.code_open;
    const domWay = codeTotal >= counts.direct ? "code" : "direct";
    const domPct = domWay === "code" ? (codeTotal / sub.length) : (counts.direct / sub.length);
    return `<div class="dist-row clickable-row" data-open-dossier="${esc(m.condition)}" title="${zh ? `点击查看 ${m.display_name} 深度诊断报告` : `Open ${m.display_name} diagnostic dossier`}">
      <span class="dr-lbl">${esc(m.display_name)}<small>${esc(m.harness_label)} · ${sub.length}${zh ? "场 ↗" : "r ↗"}</small></span>
      ${segs}
      <span class="dr-val"><b>${pct(domPct, 0)}</b> ${esc(zh ? WAY_META[domWay].short_zh : WAY_META[domWay].short_en)}</span>
    </div>`;
  }).join("");

  const stratByModeRows = ["privileged", "standard", "realtime"].map((reg) => {
    const sub = runsByModelOnly.filter((r) => r.regime === reg);
    if (!sub.length) return "";
    const { segs, counts } = renderStackedBar(sub, classifyPolicySubbucket, subOrder, SUB_META);
    const closedShare = counts.code_closed / sub.length;
    return `<div class="dist-row">
      <span class="dr-lbl">${esc(modeLabel(reg))}<small>${sub.length} ${zh ? "场测试" : "tests"}</small></span>
      ${segs}
      <span class="dr-val"><b>${pct(closedShare, 0)}</b> ${zh ? "闭环脚本" : "closed-loop"}</span>
    </div>`;
  }).join("");

  const multiSeatSuites = new Set(["S5", "S6", "S11"]);
  const multiSeatRuns = sliced.filter((r) => multiSeatSuites.has(r.suite));
  const singleSeatRuns = sliced.filter((r) => !multiSeatSuites.has(r.suite));
  const stratByTopologyRows = [
    { lbl: zh ? "单机自主考题 (S1–S4, S7–S10)" : "Single-Seat Suites (S1–S4, S7–S10)", sub: singleSeatRuns },
    { lbl: zh ? "多席位塔台协同 (S5–S6, S11)" : "Multi-Seat ATC Suites (S5–S6, S11)", sub: multiSeatRuns }
  ].filter((x) => x.sub.length > 0).map((x) => {
    const { segs, counts } = renderStackedBar(x.sub, classifyPolicySubbucket, subOrder, SUB_META);
    const codeShare = (counts.code_closed + counts.code_open) / x.sub.length;
    return `<div class="dist-row">
      <span class="dr-lbl">${esc(x.lbl)}<small>${x.sub.length} ${zh ? "场" : "runs"}</small></span>
      ${segs}
      <span class="dr-val"><b>${pct(codeShare, 0)}</b> ${zh ? "编写脚本" : "code"}</span>
    </div>`;
  }).join("");

  const renderDualRateRow = (label, sublabel, arr, color, allowEmpty = false) => {
    if (!arr.length && !allowEmpty) return "";
    const safeCnt = arr.filter((r) => Number(r.safe_cr) >= 1.0).length;
    const srCnt = arr.filter((r) => Number(r.sr) >= 1.0).length;
    const safeRate = arr.length ? safeCnt / arr.length : 0;
    const srRate = arr.length ? srCnt / arr.length : 0;
    return `<div class="dist-row">
      <span class="dr-lbl" title="${esc(label)}">${esc(label)}<small>${esc(sublabel)}</small></span>
      <div class="single-bar" title="${esc(`Safe-CR: ${pct(safeRate, 1)} (${safeCnt}/${arr.length}) | Raw SR: ${pct(srRate, 1)} (${srCnt}/${arr.length})`)}">
        <span class="ghost" style="width:${(srRate * 100).toFixed(1)}%"></span>
        <span class="fill" style="width:${(safeRate * 100).toFixed(1)}%;background:${color}"></span>
      </div>
      <span class="dr-val"><b>${arr.length ? pct(safeRate, 1) : "0.0%"}</b> <small class="muted">(${safeCnt}/${arr.length})</small></span>
    </div>`;
  };

  const makeGapNote = (arr) => {
    const srCnt = arr.filter((r) => Number(r.sr) >= 1.0).length;
    const safeCnt = arr.filter((r) => Number(r.safe_cr) >= 1.0).length;
    const gap = arr.length ? pct((srCnt - safeCnt) / arr.length, 1) : "0.0%";
    return zh ? `${arr.length} 场 · 违例冲线差 ${gap}` : `${arr.length} runs · unsafe gap ${gap}`;
  };

  const stratWinRows = [
    renderDualRateRow(
      zh ? "1 · 直接控制 (Direct Control)" : "1 · Direct Control",
      makeGapNote(wayBuckets.direct),
      wayBuckets.direct,
      WAY_META.direct.color,
      true
    ),
    renderDualRateRow(
      zh ? "2 · 编写脚本控制 (Code to Control · 汇总)" : "2 · Code to Control (All Scripts)",
      makeGapNote(wayBuckets.code),
      wayBuckets.code,
      WAY_META.code.color,
      true
    ),
    renderDualRateRow(
      zh ? "↳ 闭环传感器反馈脚本" : "↳ Closed-Loop Feedback Script",
      makeGapNote(subBuckets.code_closed),
      subBuckets.code_closed,
      SUB_META.code_closed.color
    ),
    renderDualRateRow(
      zh ? "↳ 开环静态航点脚本" : "↳ Open-Loop Waypoint Script",
      makeGapNote(subBuckets.code_open),
      subBuckets.code_open,
      SUB_META.code_open.color
    ),
    renderDualRateRow(
      zh ? "3 · 训练策略控制 (Train a Policy)" : "3 · Train a Policy to Control",
      zh ? `${wayBuckets.train.length} 场 · 单回合 CPU 沙箱实测` : `${wayBuckets.train.length} runs · single-episode CPU sandbox`,
      wayBuckets.train,
      WAY_META.train.color,
      true
    )
  ].join("");

  const codeShareAll = wayBuckets.code.length / nTotal;
  const closedSafe = subBuckets.code_closed.length
    ? subBuckets.code_closed.filter((r) => Number(r.safe_cr) >= 1.0).length / subBuckets.code_closed.length
    : 0;
  const directSafe = wayBuckets.direct.length
    ? wayBuckets.direct.filter((r) => Number(r.safe_cr) >= 1.0).length / wayBuckets.direct.length
    : 0;
  const openStdRuns = runsByModelOnly.filter((r) => r.regime === "standard" && classifyPolicySubbucket(r) === "code_open");
  const openStdSafe = openStdRuns.length
    ? openStdRuns.filter((r) => Number(r.safe_cr) >= 1.0).length / openStdRuns.length
    : 0;

  const verdictKpisHtml = verdictOrder.map((k) => {
    const cnt = verdictBuckets[k].length;
    const m = VERDICT_META[k];
    return `<div class="dist-kpi ${m.kpiCls}">
      <small>${esc(zh ? m.zh : m.en)}</small>
      <b>${pct(cnt / nTotal, 1)}</b>
      <em>${cnt} / ${sliced.length} ${zh ? "场" : "runs"}</em>
    </div>`;
  }).join("");

  const verdictByModelRows = (modelFilter === "ALL" ? models : models.filter((m) => m.condition === modelFilter)).map((m) => {
    const sub = runsByModeOnly.filter((r) => r.condition === m.condition);
    if (!sub.length) return "";
    const { segs, counts } = renderStackedBar(sub, classifyVerdict4, verdictOrder, VERDICT_META);
    return `<div class="dist-row">
      <span class="dr-lbl">${esc(m.display_name)}<small>${esc(m.harness_label)}</small></span>
      ${segs}
      <span class="dr-val"><b>${pct(counts.solved / sub.length, 1)}</b> ${zh ? "安全" : "safe"}</span>
    </div>`;
  }).join("");

  const privRuns = runsByModelOnly.filter((r) => r.regime === "privileged");
  const stdRuns = runsByModelOnly.filter((r) => r.regime === "standard");
  const rtRuns = runsByModelOnly.filter((r) => r.regime === "realtime");
  const privRate = privRuns.length ? privRuns.filter((r) => Number(r.safe_cr) >= 1.0).length / privRuns.length : 0;
  const stdRate = stdRuns.length ? stdRuns.filter((r) => Number(r.safe_cr) >= 1.0).length / stdRuns.length : 0;
  const rtRate = rtRuns.length ? rtRuns.filter((r) => Number(r.safe_cr) >= 1.0).length / rtRuns.length : 0;

  const modeWaterfallRows = [
    renderDualRateRow(zh ? "1. 全景明卷 (规划上限)" : "1. Privileged (Full Map)", `${privRuns.length} ${zh ? "场" : "runs"}`, privRuns, "var(--priv)"),
    renderDualRateRow(zh ? "2. 标准盲测 (纯传感器)" : "2. Standard (Sensor-Only)", `${zh ? "感知损耗" : "Perception gap"} ${pct(stdRate - privRate, 1)}`, stdRuns, "var(--std)"),
    renderDualRateRow(zh ? "3. 实时流逝 (连续时钟)" : "3. Realtime (Wall-Clock)", `${zh ? "实时延迟断崖" : "Latency drop"} ${pct(rtRate - stdRate, 1)}`, rtRuns, "var(--rt)")
  ].join("");

  const tierRows = [
    ["tier1", zh ? "Tier 1 · 入门基础航线" : "Tier 1 · Entry", "var(--ok)"],
    ["tier2", zh ? "Tier 2 · 进阶抗风与盲区避障" : "Tier 2 · Intermediate", "var(--std)"],
    ["tier3", zh ? "Tier 3 · 极限阵风切变与协同" : "Tier 3 · Hard", "var(--priv)"]
  ].map(([tk, lbl, col]) => {
    const arr = sliced.filter((r) => r.tier === tk);
    return renderDualRateRow(lbl, `${arr.length} ${zh ? "场" : "runs"}`, arr, col);
  }).join("");

  const simOrder = ["Flightmare", "MuJoCo", "PX4 SITL + Gazebo Harmonic", "PyBullet"];
  const simRows = simOrder.map((bName) => {
    const arr = sliced.filter((r) => r.backend_name === bName);
    const shortName = bName.includes("PX4") ? "PX4 + Gazebo" : bName;
    const subTxt = bName === "PyBullet"
      ? (zh ? `${arr.length} 场 · S5/S6 双机与塔台` : `${arr.length} runs · S5/S6 Multi-UAV`)
      : `${arr.length} ${zh ? "场" : "runs"}`;
    return renderDualRateRow(shortName, subTxt, arr, "var(--ink)");
  }).join("");

  const failRows = Object.entries(failBuckets)
    .sort((a, b) => b[1] - a[1])
    .filter(([, cnt]) => cnt > 0)
    .map(([fk, cnt]) => {
      const fm = FAIL_META[fk];
      const share = failedTotal ? cnt / failedTotal : 0;
      return `<div class="dist-row">
        <span class="dr-lbl" title="${esc(zh ? fm.zh : fm.en)}">${esc(zh ? fm.zh : fm.en)}<small>${cnt} / ${failedTotal} ${zh ? "场未完赛" : "failed"}</small></span>
        <div class="single-bar"><span class="fill" style="width:${(share * 100).toFixed(1)}%;background:${fm.color}"></span></div>
        <span class="dr-val"><b>${pct(share, 1)}</b></span>
      </div>`;
    }).join("");

  return `<div class="dist-shell" id="dist-mount">
    <div class="dist-toolbar">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <span class="mono muted" style="font-size:11.5px;font-weight:600">${zh ? "分析切片：" : "SLICE:"}</span>
        <div class="seg">
          ${["overall", "privileged", "standard", "realtime"].map((m) => `
            <button type="button" class="${modeFilter === m ? "on" : ""}" data-dist-mode="${m}">
              ${m !== "overall" ? `<span class="dot ${modePillClass(m)}"></span>` : ""}${esc(modeLabel(m))}
            </button>`).join("")}
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">
        <button type="button" class="chip ${modelFilter === "ALL" ? "on" : ""}" data-dist-model="ALL">${zh ? `全部模型 (${allRuns.length}场)` : `All Models (${allRuns.length})`}</button>
        ${models.map((m) => `<button type="button" class="chip ${modelFilter === m.condition ? "on" : ""}" data-dist-model="${esc(m.condition)}">${esc(m.display_name)}</button>`).join("")}
      </div>
    </div>

    <div class="dist-grid-2">
      <article class="dist-card">
        <div>
          <h3>01 · ${zh ? "三大「自主控制范式」全局采纳分布" : "3 Autonomous Control Paradigms"}</h3>
          <p class="dist-sub">${zh ? "智能体自主选择直接步进、编写脚本（闭环反馈 vs 开环航点）或训练策略。" : "Agent choice across Direct, Code (closed-loop vs. open-loop), and Train Policy."}</p>
        </div>
        <div class="dist-kpis cols-3">${wayKpisHtml}</div>
        <div class="stack-legend">
          ${subOrder.filter((k) => k !== "train" || subBuckets.train.length > 0).map((k) => `<span><i style="background:${SUB_META[k].color}"></i>${esc(zh ? SUB_META[k].zh : SUB_META[k].en)}</span>`).join("")}
        </div>
        <div class="dist-subhead"><span>${zh ? "按三种评测模式演化" : "SHIFT ACROSS 3 MODES"}</span><span>${zh ? "闭环脚本占比" : "CLOSED-LOOP %"}</span></div>
        <div class="dist-rows">${stratByModeRows}</div>
        <div class="dist-subhead"><span>${zh ? "单机自主 vs 多席位塔台协同" : "SINGLE-SEAT VS MULTI-SEAT ATC"}</span><span>${zh ? "写脚本总占比" : "CODE %"}</span></div>
        <div class="dist-rows">${stratByTopologyRows}</div>
        <div class="chips" style="margin-top:auto;padding-top:8px;border-top:1px solid var(--line)">
          <button type="button" class="prov-chip" data-open-way="code">ⓘ ${zh ? "编写脚本机制与实例 ↗" : "Code-to-Control ↗"}</button>
          <button type="button" class="prov-chip" data-open-way="direct">ⓘ ${zh ? "直接控制实例 ↗" : "Direct Control ↗"}</button>
          <button type="button" class="prov-chip" data-open-way="train">ⓘ ${zh ? "训练策略说明 ↗" : "Train Policy ↗"}</button>
        </div>
      </article>

      <article class="dist-card">
        <div>
          <h3>02 · ${zh ? "各控制范式实测胜率与三模式衰减" : "Paradigm Win Rates & 3-Mode Waterfall"}</h3>
          <p class="dist-sub">${zh ? "实心条 = 安全完赛率；虚线底条 = 仅冲线未扣违例。" : "Solid = Safe Completion; dashed = Raw Arrival without safety deduction."}</p>
        </div>
        <div class="dist-rows">${stratWinRows}</div>
        <div class="dist-subhead"><span>${zh ? "三模式能力衰减漏斗 (明卷 → 盲测 → 实时)" : "3-MODE CAPABILITY WATERFALL"}</span><span>${zh ? "安全 / 到点" : "SAFE / RAW"}</span></div>
        <div class="dist-rows">${modeWaterfallRows}</div>
        <div class="dist-callout" style="margin-top:auto">
          ${zh
            ? `<b>要点：</b>编写脚本占 <b>${pct(codeShareAll, 1)}</b>，其中<b>闭环反馈脚本</b>安全完赛率达 <b>${pct(closedSafe, 1)}</b>（盲测下开环航点仅 <b>${pct(openStdSafe, 1)}</b>，直接控制为 <b>${pct(directSafe, 1)}</b>）。`
            : `<b>Takeaway:</b> Code-to-Control accounts for <b>${pct(codeShareAll, 1)}</b>; closed-loop scripts reach <b>${pct(closedSafe, 1)}</b> Safe-CR vs. <b>${pct(openStdSafe, 1)}</b> for open-loop in blind Standard mode.`}
        </div>
      </article>
    </div>

    <article class="dist-card">
      <div style="display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap">
        <div>
          <h3>03 · ${zh ? "各上榜模型控制范式构成对比" : "Policy Paradigm Breakdown Across Models"}</h3>
          <p class="dist-sub">${zh ? "双栏对称排布；点击任意模型行可滑出该模型的完整诊断报告与失分试飞场次。" : "Click any model row to open its full diagnostic dossier and failure flight list."}</p>
        </div>
        <span class="mono" style="font-size:11.5px;color:var(--std-ink)">${zh ? "点击任意模型查看诊断报告 →" : "Click any model for dossier →"}</span>
      </div>
      <div class="dist-model-2col">${stratByModelRows}</div>
    </article>

    <div class="dist-grid-2">
      <article class="dist-card">
        <div>
          <h3>04 · ${zh ? "整体飞行结局四分类分布" : "4-Way Flight Outcome Distribution"}</h3>
          <p class="dist-sub">${zh ? `${sliced.length} 场实测拆解为安全完赛、违例到点、碰撞坠毁与超时停滞。` : `4-way outcome breakdown across ${sliced.length} container runs.`}</p>
        </div>
        <div class="dist-kpis">${verdictKpisHtml}</div>
        <div class="stack-legend">
          ${verdictOrder.map((k) => `<span><i style="background:${VERDICT_META[k].color}"></i>${esc(zh ? VERDICT_META[k].zh : VERDICT_META[k].en)}</span>`).join("")}
        </div>
        <div class="dist-subhead"><span>${zh ? "各模型四分类结局构成" : "4-WAY OUTCOME BY MODEL"}</span><span>${zh ? "安全完赛率" : "SAFE-CR"}</span></div>
        <div class="dist-rows">${verdictByModelRows}</div>
      </article>

      <article class="dist-card">
        <div>
          <h3>05 · ${zh ? "难度梯度、四套物理引擎与失分归因" : "Difficulty Tiers, 4 Simulators & Failure Roots"}</h3>
          <p class="dist-sub">${zh ? "跨 Tier 1–3 难度阶梯、四套仿真底座一致性与未通过场次头号瓶颈。" : "Tier 1–3 gradient, 4 physics engines, and failure bottlenecks."}</p>
        </div>
        <div class="dist-subhead"><span>${zh ? "三档考题难度梯度 (Tier 1 → Tier 3)" : "DIFFICULTY TIER GRADIENT"}</span><span>${zh ? "安全完赛率" : "SAFE-CR"}</span></div>
        <div class="dist-rows">${tierRows}</div>
        <div class="dist-subhead"><span>${zh ? "四套飞行物理与飞控底座" : "BY FLIGHT PHYSICS SIMULATOR"}</span><span>${zh ? "安全完赛率" : "SAFE-CR"}</span></div>
        <div class="dist-rows">${simRows}</div>
        <div class="dist-subhead"><span>${zh ? `未完赛场次失分根因 (${failedTotal} 场)` : `FAILURE BOTTLENECKS (${failedTotal} FAILED)`}</span><span>${zh ? "占比" : "SHARE"}</span></div>
        <div class="dist-rows">${failRows || `<div class="muted" style="font-size:12.5px">${zh ? "当前切片全部安全完赛！" : "100% solved safely!"}</div>`}</div>
      </article>
    </div>
  </div>`;
}

function bindDistributionEvents() {
  const mount = document.getElementById("dist-mount");
  if (!mount) return;
  mount.querySelectorAll("[data-dist-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.distMode = btn.getAttribute("data-dist-mode");
      mount.outerHTML = renderResultsDistributionSection();
      bindDistributionEvents();
    });
  });
  mount.querySelectorAll("[data-dist-model]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.distModel = btn.getAttribute("data-dist-model");
      mount.outerHTML = renderResultsDistributionSection();
      bindDistributionEvents();
    });
  });
  mount.querySelectorAll("[data-open-way]").forEach((btn) => {
    btn.addEventListener("click", () => openWayModal(btn.getAttribute("data-open-way")));
  });
  mount.querySelectorAll("[data-open-dossier]").forEach((row) => {
    row.addEventListener("click", () => openModelDossierDrawer(row.getAttribute("data-open-dossier")));
  });
}

function renderAirframeFleetBlock(opts = {}) {
  const zh = state.lang !== "en";
  const allAf = getAirframesList();
  const fam = state.afFamily || "ALL";
  const famDefs = [
    { id: "ALL", zh: `全部构型 (${allAf.length})`, en: `All Morphologies (${allAf.length})` },
    { id: "multirotor", zh: "多旋翼谱系 (5)", en: "Multirotor (5)" },
    { id: "fixed_wing", zh: "固定翼谱系 (1)", en: "Fixed-Wing (1)" },
    { id: "vtol", zh: "垂直起降复合翼 (3)", en: "Hybrid VTOL (3)" },
    { id: "special", zh: "特种作业构型 (2)", en: "Special (2)" }
  ];
  const shown = fam === "ALL" ? allAf : allAf.filter((a) => a.family === fam);

  const cardsHtml = shown.map((a) => {
    const env = a.envelope || {};
    const pwr = a.power || {};
    const modeCount = (a.modes || ["multicopter"]).length;
    const modeTag = modeCount > 1
      ? (zh ? `四态跨模态 VTOL` : `4-State VTOL`)
      : (a.can_hover === false ? (zh ? "纯固定翼 · 不可悬停" : "Wing-Only · No Hover") : (zh ? "悬停机动" : "Hover Capable"));
    let traitLbl = zh ? "关键包线" : "Key Trait";
    let traitVal = `${a.thrust_to_weight || 2.0}× TWR · ≤${a.max_tilt_deg || 35}°`;
    if (a.family === "fixed_wing") {
      traitLbl = zh ? "失速 / 最小盘旋" : "Stall / Turn R";
      traitVal = `${env.stall_speed_m_s || 8.7} m/s · R≥${env.min_turn_radius_m || 23}m`;
    } else if (a.family === "vtol") {
      traitLbl = zh ? "转换空速 / 功耗比" : "Transition / Power";
      traitVal = `${env.transition_airspeed_m_s || 13} m/s · ${pwr.hover_power_w || 675}W→${pwr.cruise_power_w || 195}W`;
    } else if (a.id === "omnicopter") {
      traitLbl = zh ? "全向定姿解耦" : "6-DoF Pose Tilt";
      traitVal = zh ? "pose 定姿 ≤45° (零漂移)" : "pose ≤45° (zero drift)";
    } else if (a.id === "slung_quad") {
      traitLbl = zh ? "柔性吊索 / 周期" : "Cable / Pendulum";
      traitVal = `${env.cable_m || 1.5} m · T=${env.swing_period_s || 2.46}s`;
    }
    const spec = getSiteSpec();
    const benchBackends = (a.backends || ["mujoco", "pybullet", "px4"]).filter((b) => spec.backendIdsSet.has(b));
    const sims = benchBackends.map((b) =>
      `<span class="af-sim-chip">${esc(SIM_SHORT_LABELS[b] || b)}</span>`
    ).join("");
    const suitesTxt = (a.suites || []).length ? a.suites.join(" · ") : "S12";
    const runsNote = Number(a.runs_count || 0) > 0
      ? (zh ? `${a.tasks_count || 1} 题 · ${a.runs_count} 场实飞` : `${a.tasks_count || 1} tasks · ${a.runs_count} runs`)
      : (zh ? `${a.tasks_count || 1} 道准入考题 (${suitesTxt})` : `${a.tasks_count || 1} admitted task (${suitesTxt})`);

    return `<article class="af-card" data-open-airframe="${esc(a.id)}" tabindex="0" role="button">
      <div class="af-blueprint">
        <span class="af-fam-tag">${esc(zh ? (a.family_zh || a.family) : (a.family_en || a.family))}</span>
        <span class="af-id-tag">${esc(a.id)}</span>
        ${renderStaticAirframe3DSvg(a.id)}
        <span class="af-mode-tag">🎮 360° 3D · ${esc(modeTag)}</span>
      </div>
      <div class="af-body">
        <div class="af-title-row">
          <h4>${esc(zh ? (a.name_zh || a.short_zh) : (a.name_en || a.short_en))}</h4>
          <small>${esc(zh ? (a.rotor_config_zh || "") : (a.rotor_config_en || ""))}</small>
        </div>
        <p class="af-summary" style="display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden">${esc(zh ? (a.summary_zh || "") : (a.summary_en || ""))}</p>
        <div class="af-specs-grid">
          <div><small>${zh ? "整备质量 / 尺度" : "Mass / Span"}</small><b>${a.mass_kg ?? "—"} kg · ${esc(zh ? (a.span_label_zh || `${a.span_m}m`) : (a.span_label_en || `${a.span_m}m`))}</b></div>
          <div><small>${zh ? "巡航 / 极速" : "Cruise / Max"}</small><b>${env.cruise_speed_m_s ?? "—"} / ${env.max_speed_m_s ?? "—"} m/s</b></div>
          <div><small>${esc(traitLbl)}</small><b>${esc(traitVal)}</b></div>
          <div><small>${zh ? "电池容量 / 续航" : "Battery / Endurance"}</small><b>${pwr.battery_wh ?? "—"} Wh · ${esc(zh ? (pwr.endurance_zh || "") : (pwr.endurance_en || ""))}</b></div>
        </div>
        <div class="af-backends">${sims}</div>
        <div class="af-foot">
          <span style="color:var(--std-ink);font-weight:600">▶ ${zh ? "360° 3D 试车与云台操控" : "360° 3D & Gimbal Rig"}</span>
          <a href="#/tasks?airframe=${encodeURIComponent(a.id)}" data-stop-af-modal="1">${zh ? "查看考题 →" : "Tasks →"}</a>
        </div>
      </div>
    </article>`;
  }).join("");

  return `<div id="af-fleet-mount">
    <div class="af-toolbar">
      <div class="chips">
        ${famDefs.map((f) => `<button type="button" class="chip ${fam === f.id ? "on" : ""}" data-af-family="${f.id}">${esc(zh ? f.zh : f.en)}</button>`).join("")}
      </div>
      ${opts.showPageLink ? `<a class="btn small" href="#/airframes">${zh ? "打开 11 机型动力学与模拟器兼容总表 →" : "Full 11-airframe matrix & specs →"}</a>` : ""}
    </div>
    <div class="af-grid">${cardsHtml}</div>
  </div>`;
}

function openAirframeModal(afId) {
  const zh = state.lang !== "en";
  const a = airframeInfo(afId);
  if (!a) return;
  const env = a.envelope || {};
  const pwr = a.power || {};
  const sampleLinks = (a.sample_tasks || []).map((tk) => `
    <a class="hs-item" href="#/tasks?task=${encodeURIComponent(tk.task_id)}" data-close-af-modal="1" style="border:1px solid var(--line);background:var(--bg)">
      <span class="code-mark">${esc(tk.suite)}</span>
      <span>${esc(zh ? tk.title_zh : tk.slug)}</span>
      <small>${esc(tk.backend_name)}</small>
    </a>
  `).join("");

  openGlobalModal(`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span class="code-mark">${esc(a.id)}</span>
      <span class="af-pill ${airframeFamilyCls(a.family)}">${renderAirframeMiniSvg(a.id)}<span>${esc(zh ? (a.family_zh || a.family) : (a.family_en || a.family))}</span></span>
      <span class="mono muted" style="font-size:11.5px">${zh ? "模拟器真实三维刚体构件 · 可操控试车台" : "Authentic Simulator 3D Rigid-Body Geometry"}</span>
    </div>
    <h3>${esc(zh ? (a.name_zh || a.short_zh) : (a.name_en || a.short_en))}</h3>
    <p class="ol-sub" style="margin-bottom:12px">${esc(zh ? (a.summary_zh || "") : (a.summary_en || ""))}</p>
    <div id="af-3d-hangar-mount" style="margin-bottom:14px"></div>
    <div class="sm-nums" style="grid-template-columns:repeat(4,minmax(0,1fr));margin:12px 0">
      <div><dt>${zh ? "整备质量" : "Mass"}</dt><dd>${a.mass_kg ?? "—"} kg</dd></div>
      <div><dt>${zh ? "几何尺度" : "Frame"}</dt><dd style="font-size:14.5px">${esc(zh ? (a.span_label_zh || "") : (a.span_label_en || ""))}</dd></div>
      <div><dt>${zh ? "巡航 / 极速" : "Cruise / Max"}</dt><dd>${env.cruise_speed_m_s ?? "—"} / ${env.max_speed_m_s ?? "—"} m/s</dd></div>
      <div><dt>${zh ? "电池功率" : "Battery"}</dt><dd style="font-size:14.5px">${pwr.battery_wh ?? "—"} Wh (${pwr.cruise_power_w ?? "—"} W)</dd></div>
    </div>
    <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:10px">
      <div class="af-backends">${(a.backends || []).filter((b) => getSiteSpec().backendIdsSet.has(b)).map((b) => `<span class="pill ok">✓ ${esc(SIM_SHORT_LABELS[b] || b)}</span>`).join("")}</div>
      <span class="mono muted" style="font-size:11.5px"><b>${zh ? "合法飞控指令" : "ACTIONS"}:</b> ${(a.actions || []).join(", ")}</span>
    </div>
    ${sampleLinks ? `<div style="margin-top:12px"><div class="mono muted" style="font-size:11.5px;margin-bottom:6px">${zh ? "代表性执飞考题（点击查看题目 3D 空域与亲自试飞）：" : "BENCHMARK TASKS FLYING THIS AIRFRAME:"}</div><div style="display:grid;gap:6px">${sampleLinks}</div></div>` : ""}
    <div class="way-foot" style="margin-top:14px">
      <span>${esc(zh ? (a.rotor_config_zh || "") : (a.rotor_config_en || ""))}</span>
      <div style="display:flex;gap:8px">
        ${Number(a.runs_count || 0) > 0 ? `<a class="btn small" href="#/runs?airframe=${encodeURIComponent(a.id)}" data-close-af-modal="1">▶ ${zh ? `观看 ${a.runs_count} 场试飞` : `Watch ${a.runs_count} runs`}</a>` : ""}
        <a class="btn primary small" href="#/tasks?airframe=${encodeURIComponent(a.id)}" data-close-af-modal="1">${zh ? "在题库中筛选该机型 →" : "Filter tasks by airframe →"}</a>
      </div>
    </div>
  `);
  const cardEl = document.getElementById("global-modal-card");
  if (cardEl) cardEl.style.width = "min(960px, 100%)";
  const hangarMount = document.getElementById("af-3d-hangar-mount");
  if (hangarMount) mountAirframeHangar3D(hangarMount, a.id, state.lang);
  document.querySelectorAll("[data-close-af-modal]").forEach((el) => {
    el.addEventListener("click", () => closeGlobalModal());
  });
}

function bindAirframeFleetEvents(root = document) {
  const mount = root.querySelector("#af-fleet-mount") || document.getElementById("af-fleet-mount");
  if (!mount) return;
  const showPageLink = Boolean(mount.querySelector('a[href="#/airframes"]'));
  mount.querySelectorAll("[data-af-family]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.afFamily = btn.getAttribute("data-af-family") || "ALL";
      mount.outerHTML = renderAirframeFleetBlock({ showPageLink });
      bindAirframeFleetEvents(document);
    });
  });
  mount.querySelectorAll("[data-open-airframe]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop-af-modal]")) return;
      openAirframeModal(card.getAttribute("data-open-airframe"));
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest("[data-stop-af-modal]")) return;
        e.preventDefault();
        openAirframeModal(card.getAttribute("data-open-airframe"));
      }
    });
  });
}

function renderAirframesPage() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const allAf = getAirframesList();
  const benchSims = spec.backends.map((b) => b.id);

  const matrixRows = allAf.map((a) => {
    const env = a.envelope || {};
    const pwr = a.power || {};
    const bSet = new Set(a.backends || []);
    const simCells = benchSims.map((sKey) =>
      `<td style="text-align:center">${bSet.has(sKey) ? `<span class="af-chk">✓</span>` : `<span class="af-no">—</span>`}</td>`
    ).join("");
    const specialActs = (a.actions || []).filter((x) => ["loiter", "transition", "pose", "surfaces"].includes(x));
    const actBadges = specialActs.length
      ? specialActs.map((x) => `<code>${esc(x)}</code>`).join(" ")
      : `<span class="muted mono">${zh ? "标准多旋翼集" : "MC standard"}</span>`;

    return `<tr data-row-af="${esc(a.id)}" style="cursor:pointer">
      <td>
        <div style="display:flex;align-items:center;gap:8px">
          <span class="af-pill ${airframeFamilyCls(a.family)}">${renderAirframeMiniSvg(a.id)}<span>${esc(airframeShortLabel(a.id))}</span></span>
          <code style="font-size:11px;color:var(--ink-3)">${esc(a.id)}</code>
        </div>
      </td>
      <td class="mono">${a.mass_kg ?? "—"} kg</td>
      <td class="mono">${esc(zh ? (a.span_label_zh || `${a.span_m}m`) : (a.span_label_en || `${a.span_m}m`))}</td>
      <td class="mono">${a.rotors_count ?? "—"}</td>
      <td class="mono">${env.cruise_speed_m_s ?? "—"} / ${env.max_speed_m_s ?? "—"} m/s${env.stall_speed_m_s ? ` <small class="muted">(stall ${env.stall_speed_m_s})</small>` : ""}</td>
      <td class="mono">${pwr.battery_wh ?? "—"} Wh</td>
      <td>${actBadges}</td>
      ${simCells}
    </tr>`;
  }).join("");

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("airframes")}
      <p class="kicker">${allAf.length} REGISTERED AIRFRAMES · 4 AERODYNAMIC FAMILIES · ${spec.simulatorsCount} PHYSICS SIMULATORS</p>
      <h1>${esc(t("airframes_sec_title"))}</h1>
      <p class="lead">${esc(t("airframes_sec_sub"))}</p>
    </header>

    <section class="section tight" id="af-clean-lab-sec">
      <div class="sec-head">
        <div>
          <h2>${zh ? "洁净三维试飞实验室" : "Clean 3D Airframe Flight Lab"}</h2>
          <p>${zh ? "默认顺着无人机机头操作方向呈斜上 45° 追尾视野：可一键切换全部 11 款原装三维仿真机型，体验视锥框地面投影、平滑返航回 (0,0) 停机坪，以及下方智能体全量可观测信息面板。" : "Opens at an intuitive 45° over-the-shoulder flight perspective: switch across all 11 simulator CAD aircraft, inspect ground-projected gimbal FOV footprints, smooth RTH to (0,0), and live Agent observable channels."}</p>
        </div>
      </div>
      <div id="af-page-clean-lab-mount"></div>
    </section>

    <section class="section tight" id="af-catalog-sec">
      <div class="af-fam-kpis">
        <div class="af-fam-kpi">
          <small>FAMILY 01 · MULTIROTOR</small>
          <b>${zh ? "5 种多旋翼构型" : "5 Multirotors"}</b>
          <span>${zh ? "覆盖 0.25 kg 涵道微型机、5 寸高机动竞速机、标准四/六旋翼至 9.5 kg 大惯量重载八旋翼。" : "0.25 kg ducted micro-quad, 5\" 5:1-TWR racer, X500 quad, hexarotor, and 9.5 kg heavy octorotor."}</span>
        </div>
        <div class="af-fam-kpi">
          <small>FAMILY 02 · FIXED-WING</small>
          <b>${zh ? "1 种常规固定翼" : "1 Tractor Fixed-Wing"}</b>
          <span>${zh ? "不可悬停，受 8.7 m/s 失速空速与 23 m 最小转弯半径约束，检验协调盘旋与五边对准跑道着陆。" : "Non-hovering; governed by 8.7 m/s stall speed, loiter orbits, 3-axis surfaces, and runway glide-slope landing."}</span>
        </div>
        <div class="af-fam-kpi">
          <small>FAMILY 03 · HYBRID VTOL</small>
          <b>${zh ? "3 种垂直起降复合翼" : "3 Hybrid VTOLs"}</b>
          <span>${zh ? "涵盖 4+1 标准复合翼、双前桨倾转旋翼与四桨飞翼尾座式，检验四态跨模态加速转换与回退着舰。" : "4+1 QuadPlane, Twin Tiltrotor, and Nose-Up Flying-Wing Tailsitter across 4-state modal transitions."}</span>
        </div>
        <div class="af-fam-kpi">
          <small>FAMILY 04 · SPECIAL</small>
          <b>${zh ? "2 种特种作业构型" : "2 Special Morphologies"}</b>
          <span>${zh ? "八桨三维可逆全向机（位置/姿态全解耦 45° 定姿）与机腹 1.5 m 柔性绳索吊挂机（单摆防摆抑振）。" : "8-rotor reversible 6-DoF Omnicopter (decoupled tilted pose) and 1.5 m cable Slung-Payload Quadrotor."}</span>
        </div>
      </div>

      <div class="sec-head">
        <div>
          <h2>${zh ? "全谱系执飞机型图鉴" : "Complete Airframe Catalog"}</h2>
          <p>${zh ? `全部 ${allAf.length} 款机型均按完整边界框无裁剪呈像，并在机载接口中公开完整动力学规格、功率模型与合法动作集。` : `All ${allAf.length} registered morphologies rendered uncropped with full mass/inertia, power, and action specs.`}</p>
        </div>
      </div>
      ${renderAirframeFleetBlock({ showPageLink: false })}
    </section>

    <section class="section tight" id="af-matrix-sec">
      <div class="sec-head">
        <div>
          <h2>${zh ? "动力学与物理引擎兼容矩阵" : "Dynamics & Physics Simulator Matrix"}</h2>
          <p>${zh ? `对应评测基准采用的 ${spec.simulatorsCount} 套飞行物理引擎（${spec.simsSummary}）：MuJoCo、PyBullet 与 PX4 + Gazebo 完整支持全部 ${allAf.length} 种构型，Flightmare 专注高频四旋翼气动谱系。` : `Compatibility across the ${spec.simulatorsCount} benchmark physics simulators (${spec.simsSummary}).`}</p>
        </div>
      </div>
      <div class="af-matrix-wrap">
        <table class="af-matrix-table">
          <thead>
            <tr>
              <th>${zh ? "执飞机型" : "Airframe"}</th>
              <th>${zh ? "质量" : "Mass"}</th>
              <th>${zh ? "轴距 / 翼展" : "Span"}</th>
              <th>${zh ? "桨数" : "Rotors"}</th>
              <th>${zh ? "巡航 / 极速" : "Speed"}</th>
              <th>${zh ? "电池" : "Battery"}</th>
              <th>${zh ? "跨模态 / 专属动作" : "Special Actions"}</th>
              ${spec.backends.map((b) => `<th style="text-align:center">${esc(b.shortName)}</th>`).join("")}
            </tr>
          </thead>
          <tbody>${matrixRows}</tbody>
        </table>
      </div>
    </section>
  `;
}

function renderHeroCarouselCards() {
  const zh = state.lang !== "en";
  const allSuites = state.index.suites || [];
  const solvedRuns = (state.index.runs || []).filter((r) => Number(r.safe_cr) >= 1 && r.traj);
  const featuredRuns = [];
  const seenSuites = new Set();
  const seenTasks = new Set();
  for (const r of solvedRuns) {
    if (!seenSuites.has(r.suite)) {
      seenSuites.add(r.suite);
      seenTasks.add(r.task_id);
      featuredRuns.push(r);
    }
  }
  for (const r of solvedRuns) {
    if (featuredRuns.length >= 16) break;
    if (!seenTasks.has(r.task_id)) {
      seenTasks.add(r.task_id);
      featuredRuns.push(r);
    }
  }
  const items = state.carTab === "runs" && featuredRuns.length ? featuredRuns : allSuites;
  const pageSize = 4;
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize));
  const curPage = ((state.carPage % totalPages) + totalPages) % totalPages;
  const slice = items.slice(curPage * pageSize, curPage * pageSize + pageSize);

  const cards = slice.map((it) => {
    if (state.carTab === "runs" && it.run_id) {
      const tk = (state.index.tasks || []).find((x) => x.task_id === it.task_id);
      const geom = tk?.preview || { starts: { A1: [0, 0] }, goals: { A1: { point: [40, 0] } } };
      const media = renderArenaSvg(geom, it.traj, { width: 280, height: 156, color: "#1b7a56", explicitTraj: true });
      return `<a class="ht-specimen" href="#/run/${encodeURIComponent(it.run_id)}">
        <div class="ht-spec-media">
          <span class="code-mark">${esc(it.suite)}</span>
          <span class="ht-spec-sim mono">${esc(it.display_name)} · ${esc(it.regime)}</span>
          ${media}
        </div>
        <div class="ht-spec-foot">
          <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(zh ? (it.title_zh || it.slug) : it.slug)}</span>
          <span class="mono" style="color:var(--ok);white-space:nowrap;flex-shrink:0">✓ ${it.min_clearance_m != null ? `${Number(it.min_clearance_m).toFixed(1)}m` : "Safe"}</span>
        </div>
      </a>`;
    }
    const media = renderArenaSvg(it.preview, it.preview?.ref_trajectories || it.preview?.trajectories, { width: 280, height: 156 });
    return `<a class="ht-specimen" href="#/suite/${it.id}" data-home-suite="${esc(it.id)}">
      <div class="ht-spec-media">
        <span class="code-mark">${esc(it.id)}</span>
        <span class="ht-spec-sim mono">${esc(it.simulator)}</span>
        ${media}
      </div>
      <div class="ht-spec-foot">
        <span>${esc(suiteTitle(it))}</span>
        <span class="mono muted">${it.tasks_count}t</span>
      </div>
    </a>`;
  }).join("");

  return { cards, curPage, totalPages, suitesLen: allSuites.length, runsLen: featuredRuns.length };
}

function renderOverviewPage() {
  const zh = state.lang !== "en";
  const ov = state.index.overview;

  const coreTaskSet = new Set((state.index.tasks || []).filter((tk) => tk.in_core).map((tk) => tk.task_id));
  const coreCountBySuite = {};
  (state.index.tasks || []).forEach((tk) => {
    if (tk.in_core) coreCountBySuite[tk.suite] = (coreCountBySuite[tk.suite] || 0) + 1;
  });

  const allSuitesList = state.index.suites || [];
  const filteredHomeSuites = allSuitesList.filter((s) => {
    if (state.homeSuitesFilter === "CORE") return (coreCountBySuite[s.id] || 0) > 0;
    if (state.homeSuitesFilter === "FOUNDATION") return !isV2SuiteId(s.id);
    if (state.homeSuitesFilter === "V2") return isV2SuiteId(s.id);
    return true;
  });

  const suitesCards = filteredHomeSuites.map((s) => {
    const media = renderArenaSvg(s.preview, s.preview?.ref_trajectories || s.preview?.trajectories, { width: 360, height: 202 });
    const testsPerModel = (Number(s.tasks_count) || 0) * 3;
    const cCnt = coreCountBySuite[s.id] || 0;
    return `<a class="suite-card" href="#/suite/${s.id}" data-home-suite="${esc(s.id)}">
      <div class="media">
        <span class="code-mark">${esc(s.id)}</span>
        <span class="sim-tag">${esc(s.simulator)}</span>
        ${media}
      </div>
      <div class="body">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:6px">
          <h4 style="margin:0">${esc(suiteTitle(s))}</h4>
          ${cCnt > 0 ? `<span class="core-pill" style="flex-shrink:0">★ ${cCnt} ${zh ? "核心" : "Core"}</span>` : ""}
        </div>
        <p>${esc(suiteFocus(s))}</p>
        <div class="meta">
          <span class="mono">${s.tasks_count} ${zh ? `道考题 · ${testsPerModel} 场测试` : `tasks · ${testsPerModel} tests`}</span>
          <span>${zh ? "套件详情 →" : "Suite page →"}</span>
        </div>
      </div>
    </a>`;
  }).join("");

  const carData = renderHeroCarouselCards();
  const spec = getSiteSpec();
  const trk = getActiveTrackSpec();
  const coreTasksCnt = spec.coreTasksCount;

  return `
    <section class="ht-hero">
      <div class="ht-hero-inner">
        <div class="ht-hero-left">
          <div>
            <div class="ht-eyebrow">HUTIAN · YUFENGWORLD · ${esc(t("hero_badge"))}</div>
            <h1 class="ht-h1">
              <span>${esc(t("hero_h1_top"))}</span>
              <span class="ht-h1-sub">${esc(t("hero_h1_sub"))}</span>
            </h1>
            <div class="ht-tldr-box">
              <span class="ht-tldr-tag mono">TL;DR</span>
              <p class="ht-tldr-text">${zh
                ? "让 AI 智能体在三维物理仿真器里<b>亲自飞无人机</b>：自己读传感器、自己写飞控代码，在风场与障碍间<b>零碰撞安全抵达终点</b>。"
                : "Coding agents <b>fly real 3D simulated aircraft</b> end-to-end: reading local onboard sensors, writing closed-loop flight control code, and clearing wind and obstacles with <b>zero collisions</b>."}</p>
            </div>
            <div class="cta cta-grid-6">
              <a class="btn primary" href="#/leaderboard">${esc(t("hero_cta_lb"))} <span class="arr">→</span></a>
              <a class="btn" href="#/runs">▶ ${esc(t("hero_cta_runs"))}</a>
              <a class="btn" href="#/airframes">🎮 ${esc(t("hero_cta_airframes"))}</a>
              <a class="btn" href="#/tasks">${esc(t("hero_cta_tasks"))}</a>
              <a class="btn" href="#/suites">${zh ? "能力套件与物理引擎" : "Suites & Simulators"}</a>
              <a class="btn" href="#/guide?demo=standard">${zh ? "评测协议与三模式演示" : "Protocol & 3-Mode Demo"}</a>
            </div>
            <div class="home-search ht-search-card">
              <label class="hs">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/></svg>
                <input type="search" id="hero-task-search" placeholder="${esc(spec.searchPh)}" autocomplete="off">
                <span class="hs-scope-badge">${spec.tasksCount} ${zh ? `题 · ${spec.suitesCount} 套件` : `tasks · ${spec.suitesCount} suites`}</span>
              </label>
              <div class="hs-quick-bar">
                <a class="hs-quick-tag" href="#/tasks?collection=core">★ ${zh ? `核心代表集 (${coreTasksCnt})` : `Core Set (${coreTasksCnt})`}</a>
                ${spec.backends.map((b) => `<a class="hs-quick-tag" href="#/tasks?sim=${encodeURIComponent(b.id)}">${esc(b.shortName)}</a>`).join("")}
                <a class="hs-quick-tag" href="#/suite/S3">${zh ? "动态舰船 · S3" : "Moving Ship · S3"}</a>
                <a class="hs-quick-tag" href="#/suite/S12">${zh ? "11 机型包线 · S12" : "11 Airframes · S12"}</a>
                <a class="hs-quick-tag" href="#/suite/S16">${zh ? "红蓝对抗 · S16" : "Squadron · S16"}</a>
              </div>
              <div class="hs-results" id="hero-search-results" hidden></div>
            </div>
          </div>

          <div class="ht-hero-tiers">
            <a class="ht-tier-card core" href="#/tasks?collection=core">
              <div class="ht-tier-head">
                <span class="ht-tier-badge">★ ${zh ? "核心代表集 · CORE SET" : "CORE SET"}</span>
                <span class="mono muted" style="font-size:11px">${coreTasksCnt} ${zh ? `题 · ${coreTasksCnt * 3} 场` : `tasks`}</span>
              </div>
              <h4>${zh ? "新模型主测集：零 GPU 无头快速复现" : "Standard Core Set: Zero-GPU Headless"}</h4>
              <p>${zh ? `精选 ${coreTasksCnt} 道高区分度考题，100% 覆盖 ${spec.airframesCount} 款构型、${spec.simulatorsCount} 套物理引擎与五大能力支柱。` : `${coreTasksCnt} high-signal tasks covering all ${spec.airframesCount} airframes, ${spec.simulatorsCount} physics engines & 5 pillars.`}</p>
              <div class="ht-tier-foot">
                <span>${zh ? `浏览 ${coreTasksCnt} 道核心考题` : `Explore ${coreTasksCnt} Core tasks`}</span>
                <span>→</span>
              </div>
            </a>
            <a class="ht-tier-card full" href="#/tasks?collection=all">
              <div class="ht-tier-head">
                <span class="ht-tier-badge">${zh ? "全量诊断集 · FULL SUITE" : "FULL SUITE"}</span>
                <span class="mono muted" style="font-size:11px">${spec.tasksCount} ${zh ? `题 · ${spec.tasksCount * 3} 场` : `tasks`}</span>
              </div>
              <h4>${zh ? "全维度压力集：细粒度风噪消融与盲测" : "Full Diagnostic Suite & OOD Holdouts"}</h4>
              <p>${zh ? `囊括全部 ${spec.suitesCount} 个套件（${spec.suitesRange}）准入考题，覆盖百块城市、险情接管与多席位对抗。` : `All ${spec.suitesCount} suites (${spec.suitesRange}) covering 100-block cities, crisis handover & federated ATC.`}</p>
              <div class="ht-tier-foot">
                <span>${zh ? `浏览全部 ${spec.tasksCount} 道考题` : `Browse all ${spec.tasksCount} tasks`}</span>
                <span>→</span>
              </div>
            </a>
          </div>
        </div>
        <div class="ht-hero-right">
          <div class="ht-prov-panel">
            <div class="ht-prov-row">
              <span class="mono">DOMAIN SEAL</span>
              <div class="prov-links"><button type="button" class="prov-chip" data-open-yw-seal="1">HT · YW (YuFengWorld) ↗</button></div>
            </div>
            <div class="ht-prov-row">
              <span class="mono">SIMULATORS</span>
              <div class="prov-links">
                ${spec.backends.map((b) => `<a class="prov-chip" href="#/suite/${esc(b.firstSuite)}">${esc(b.shortName)} ↗</a>`).join("")}
              </div>
            </div>
            <div class="ht-prov-row">
              <span class="mono">CLOCK &amp; TRUST</span>
              <div class="prov-links">
                <button type="button" class="prov-chip" data-open-rt="standard">Standard ⓘ</button>
                <button type="button" class="prov-chip" data-open-rt="privileged">Privileged ⓘ</button>
                <button type="button" class="prov-chip" data-open-rt="realtime">Realtime ⓘ</button>
              </div>
            </div>
            <div class="ht-prov-row">
              <span class="mono">VERIFIER</span>
              <div class="prov-links">
                <button type="button" class="prov-chip" data-open-traj="1">POMDP 黑匣子 ⓘ</button>
                <a class="prov-chip" href="#/guide">${zh ? "零碰撞净空裁判 →" : "Safety Verifier →"}</a>
              </div>
            </div>
          </div>

          <div class="ht-carousel-box" id="ht-hero-carousel">
            <div class="ht-carousel-head">
              <div class="ht-car-tabs">
                <button type="button" class="ht-car-tab ${state.carTab === "suites" ? "on" : ""}" data-car-tab="suites">${zh ? `能力套件 (${carData.suitesLen})` : `Suites (${carData.suitesLen})`}</button>
                <button type="button" class="ht-car-tab ${state.carTab === "runs" ? "on" : ""}" data-car-tab="runs">${zh ? `精选实飞 (${carData.runsLen})` : `Live Flights (${carData.runsLen})`}</button>
              </div>
              <div class="ht-car-nav">
                <span id="ht-car-page-lbl">${carData.curPage + 1}/${carData.totalPages}</span>
                <button type="button" class="ht-car-btn" id="ht-car-prev" aria-label="Previous">‹</button>
                <button type="button" class="ht-car-btn" id="ht-car-pause" aria-label="Pause">${state.carPaused ? "▶" : "⏸"}</button>
                <button type="button" class="ht-car-btn" id="ht-car-next" aria-label="Next">›</button>
              </div>
            </div>
            <div class="ht-carousel-body">
              <div class="ht-specimen-grid" id="ht-car-grid">${carData.cards}</div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="section numbers" id="home-kpis">
      <div class="bignums-clickable">
        <a class="bn-item" href="#/tasks">
          <span class="bn-arr">→</span>
          <span class="bn-num">${spec.tasksCount}</span>
          <span class="bn-lbl">${esc(t("bn_tasks"))}</span>
          <span class="bn-sub">${zh ? `双层架构：★ ${coreTasksCnt} 题核心代表集 + ${spec.tasksCount} 题全量诊断集 →` : `Two-tier: ★ ${coreTasksCnt} Core Set + ${spec.tasksCount} Full Suite →`}</span>
        </a>
        <a class="bn-item" href="#/suites">
          <span class="bn-arr">→</span>
          <span class="bn-num">${spec.suitesCount}</span>
          <span class="bn-lbl">${esc(t("bn_suites"))}</span>
          <span class="bn-sub">${zh ? `${spec.suitesRange}：覆盖抗风、盲区避障、长程城市、跨模态构型与对抗 →` : `${spec.suitesRange}: Wind, blind depth, long-horizon, VTOLs & ATC →`}</span>
        </a>
        <a class="bn-item" href="#/airframes">
          <span class="bn-arr">→</span>
          <span class="bn-num">${spec.airframesCount}</span>
          <span class="bn-lbl">${esc(t("bn_airframes"))}</span>
          <span class="bn-sub">${zh ? "原装仿真器 3D CAD 模型与洁净试飞实验室 →" : "Simulator 3D CAD & Clean Flight Lab →"}</span>
        </a>
        <button type="button" class="bn-item" data-open-sims-modal="1">
          <span class="bn-arr">ⓘ</span>
          <span class="bn-num">${spec.simulatorsCount}</span>
          <span class="bn-lbl">${esc(t("bn_sims"))}</span>
          <span class="bn-sub">${esc(spec.simsSummary)}${zh ? "（点击查看分工）" : " (Click for specs)"}</span>
        </button>
        <a class="bn-item" href="#/runs">
          <span class="bn-arr">→</span>
          <span class="bn-num">${spec.runsCount}</span>
          <span class="bn-lbl">${esc(t("bn_runs"))}</span>
          <span class="bn-sub">${zh ? "每场均附逐步回放、真实三维无人机航迹与独立审查报告 →" : "Every flight includes timeline replay, 3D drone & audit report →"}</span>
        </a>
      </div>
    </section>

    <section class="section" id="home-lb">
      <div class="sec-head">
        <div>
          <h2>${esc(t("lb_title"))}</h2>
          <p>${esc(trk.sub)}</p>
        </div>
        <a class="btn" href="#/leaderboard">${zh ? "打开独立榜单与单模型诊断页 →" : "Full leaderboard & dossiers →"}</a>
      </div>
      ${renderUnifiedLeaderboardMatrix({ showHarnessFilter: false })}
    </section>

    <section class="section" id="home-dist">
      <div class="sec-head">
        <div>
          <h2>${esc(t("dist_sec_title"))}</h2>
          <p>${zh ? "对齐三大自主控制范式——直接控制（Direct Control）、编写脚本控制（闭环反馈脚本 vs 开环航点脚本）与训练策略控制，结合四分类结局与失分瓶颈展开实证切片。" : "Quantitative slice across Direct Control, Code to Control (closed-loop vs. open-loop scripts), and Train a Policy alongside 4-way verdicts and failure bottlenecks."}</p>
        </div>
        <a class="btn" href="#/runs">▶ ${zh ? `检视全部 ${spec.runsCount} 场逐步回放 →` : `Browse ${spec.runsCount} runs →`}</a>
      </div>
      ${renderResultsDistributionSection()}
    </section>

    <section class="section band" id="home-loop">
      <div class="sec-head">
        <div>
          <h2>${esc(t("arch_title"))}</h2>
          <p>${esc(t("arch_sub"))}</p>
        </div>
        <a class="btn primary" href="#/guide">${zh ? "评测协议、公开指令与验证源码 →" : "Protocol, Prompts & Python Verifiers →"}</a>
      </div>
      ${renderArchitectureBlock()}
      <div style="margin-top:24px">
        ${renderClosedLoopPanoramaBlock()}
      </div>
    </section>

    <section class="section" id="home-airframes">
      <div class="sec-head">
        <div>
          <h2>${esc(t("airframes_sec_title"))}</h2>
          <p>${esc(t("airframes_sec_sub"))}</p>
        </div>
        <a class="btn" href="#/airframes">${zh ? `进入三维试飞实验室与 ${spec.airframesCount} 机型总表 →` : `Open 3D Flight Lab & ${spec.airframesCount} Airframes →`}</a>
      </div>
      ${renderAirframeFleetBlock({ showPageLink: false })}
    </section>

    <section class="section" id="home-suites">
      <div class="sec-head">
        <div>
          <h2>${esc(t("suites_sec_title"))}</h2>
          <p>${esc(t("suites_sec_sub"))}</p>
        </div>
        <a class="btn" href="#/suites">${zh ? `查看全部 ${spec.suitesCount} 个套件详情 →` : `All ${spec.suitesCount} suites →`}</a>
      </div>
      <div class="chips" style="margin-bottom:16px">
        <button type="button" class="chip ${state.homeSuitesFilter === "ALL" ? "on" : ""}" data-home-suite-flt="ALL">${zh ? `全部套件 (${allSuitesList.length})` : `All Suites (${allSuitesList.length})`}</button>
        <button type="button" class="chip ${state.homeSuitesFilter === "CORE" ? "on" : ""}" data-home-suite-flt="CORE">★ ${zh ? `含核心代表题套件 (${Object.keys(coreCountBySuite).length})` : `Suites with Core Tasks (${Object.keys(coreCountBySuite).length})`}</button>
        <button type="button" class="chip ${state.homeSuitesFilter === "FOUNDATION" ? "on" : ""}" data-home-suite-flt="FOUNDATION">${zh ? "基础与长程物理飞控 (S1–S12)" : "Foundational & Long-Horizon (S1–S12)"}</button>
        <button type="button" class="chip ${state.homeSuitesFilter === "V2" ? "on" : ""}" data-home-suite-flt="V2">${zh ? "多维险情与联邦对抗扩展 (S14–S17)" : "Multi-Axis Expansion (S14–S17)"}</button>
      </div>
      <div class="suite-grid">${suitesCards}</div>
    </section>

    <section class="section tight">
      <div class="closing-card">
        <h2>${zh ? "逐帧回放真实试飞，检视完整题包、参考航迹与三角色提示词" : "Watch Agents Work Step by Step & Inspect Tasks, Reference Paths & Prompts"}</h2>
        <p>${zh ? `全部 ${spec.runsCount} 场真实试飞均附时间轴回放、真实三维无人机航迹与独立审查报告；全部 ${spec.tasksCount} 道考题（含 ★ ${coreTasksCnt} 题核心代表集）均公开俯视参考航迹、岗位简报、场景参数与参考控制器。` : `All ${spec.runsCount} verified flights include timeline replay, authentic 3D CAD aircraft, and audit reports; all ${spec.tasksCount} tasks (${coreTasksCnt} Core Set) disclose reference paths, briefs, scene specs, and reference controllers.`}</p>
        <div class="cta">
          <a class="btn primary" href="#/runs">▶ ${esc(t("hero_cta_runs"))} <span class="arr">→</span></a>
          <a class="btn" href="#/tasks">${esc(t("hero_cta_tasks"))}</a>
          <a class="btn" href="#/guide">${esc(t("hero_cta_guide"))}</a>
        </div>
      </div>
    </section>
  `;
}

function renderLeaderboardPage() {
  const zh = state.lang !== "en";
  const models = activeLbTrackModels();

  const craftRows = models.map((m) => {
    const ways = m.ways || {};
    const subs = m.script_subkinds || {};
    const codeCnt = Number(ways.code || 0);
    const directCnt = Number(ways.direct || 0);
    const trainCnt = Number(ways.train || 0);
    const wayBadges = [
      `<span class="pill s">${zh ? "编写脚本控制" : "Code to Control"}: <b>${codeCnt}</b> (${pct(codeCnt / m.runs_count, 0)}${codeCnt > 0 ? ` · ${zh ? `闭环 ${subs.closed_loop || 0} / 开环 ${subs.open_loop || 0}` : `closed ${subs.closed_loop || 0} / open ${subs.open_loop || 0}`}` : ""})</span>`,
      `<span class="pill t">${zh ? "直接控制" : "Direct Control"}: <b>${directCnt}</b> (${pct(directCnt / m.runs_count, 0)})</span>`,
      `<span class="pill">${zh ? "训练策略" : "Train Policy"}: <b>${trainCnt}</b> (${pct(trainCnt / m.runs_count, 0)})</span>`
    ].join(" ");
    const fails = Object.entries(m.failure_layers || {}).sort((a, b) => b[1] - a[1]).slice(0, 3)
      .map(([k, cnt]) => `<span class="pill bad">${esc(failureLabel(k))}: ${cnt}</span>`).join(" ");
    return `<div class="gloss-card model-dossier-card" data-open-dossier="${esc(m.condition)}" tabindex="0" role="button">
      <div>
        <div class="g-head">
          <b>${esc(m.display_name)}</b>
          <code>${esc(m.harness_label)} · ${esc(m.effort)} · ${pct(m.mean_safe_cr)}</code>
        </div>
        <p style="margin-top:8px"><b>${zh ? "三大控制范式采纳分布" : "Policy Paradigms Chosen"}：</b></p>
        <div class="chips" style="margin-top:4px">${wayBadges}</div>
        <p style="margin-top:10px"><b>${zh ? "主要失分环节 (Top 3)" : "Top Failure Modes"}：</b></p>
        <div class="chips" style="margin-top:4px">${fails || `<span class="pill ok">✓</span>`}</div>
      </div>
      <div class="model-card-foot">
        <span>▸ ${zh ? "滑出宽屏诊断报告抽屉" : "Slide-out Dossier"}</span>
        <a href="#/model/${encodeURIComponent(m.condition)}" data-stop-dossier-drawer="1">${zh ? "独立全屏报告 ↗" : "Full Report ↗"}</a>
      </div>
    </div>`;
  }).join("");

  const trk = getActiveTrackSpec();
  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("leaderboard")}
      <p class="kicker">${esc(trk.kicker)}</p>
      <h1>${esc(t("lb_title"))}</h1>
      <p class="lead">${esc(trk.sub)}</p>
    </header>
    <section class="section tight" id="lb-unified-sec">
      <div class="sec-head" style="margin-bottom:14px">
        <div>
          <h2>${esc(t("lb_title"))}</h2>
        </div>
      </div>
      ${renderUnifiedLeaderboardMatrix({ showHarnessFilter: true })}
    </section>
    <section class="section tight" id="lb-dist-sec">
      <div class="sec-head">
        <div>
          <h2>${esc(t("dist_sec_title"))}</h2>
          <p>${zh ? "支持按评测模式与单模型交叉切片，量化对比直接控制、编写脚本控制（闭环反馈脚本 vs 开环航点脚本）与训练策略控制的采纳占比、安全完赛率及四分类结局构成。" : "Slice by mode and model to inspect Direct Control, Code to Control (closed-loop vs. open-loop scripts), and Train a Policy adoption, win rates, and failure attribution."}</p>
        </div>
      </div>
      ${renderResultsDistributionSection()}
    </section>
    <section class="section tight" id="lb-dossiers-sec">
      <div class="sec-head">
        <div>
          <h2>${zh ? "单模型诊断档案" : "Per-Model Diagnostic Dossiers"}</h2>
          <p>${zh ? "汇总各上榜模型的控制范式构成与主要失分瓶颈，点击可滑出宽屏诊断抽屉或进入独立全屏报告。" : "Policy paradigm breakdown and top failure layers per ranked model."}</p>
        </div>
      </div>
      <div class="glossary-grid">${craftRows}</div>
    </section>
  `;
}

function renderSuitesPage() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const simCards = spec.backends.map((b) => {
    const suiteLinks = (b.suites || []).map((sid) =>
      `<a class="sim-suite-pill" href="#/suite/${encodeURIComponent(sid)}">${esc(sid)}</a>`
    ).join("");
    const extBtns = (b.externalLinks || []).map((lk) =>
      `<a class="sim-ext-btn" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">${esc(zh ? lk.labelZh : lk.labelEn)}</a>`
    ).join("");
    return `
    <div class="gloss-card sim-engine-card">
      <div>
        <div class="g-head" style="align-items:flex-start;gap:10px">
          <a class="sim-title-link" href="${esc(b.officialUrl)}" target="_blank" rel="noopener noreferrer" title="${esc(b.officialUrl)}">
            <span>${esc(b.name)}</span>
            <span class="ext-arr">↗</span>
          </a>
          <div class="sim-suite-pills">${suiteLinks}</div>
        </div>
        <p style="margin-top:8px">${esc(zh ? b.desc_zh : b.desc_en)}</p>
      </div>
      <div class="sim-card-foot">
        <div class="sim-ext-links">${extBtns}</div>
        <a class="mono" style="font-size:12px;font-weight:600;color:var(--std-ink);text-decoration:none" href="#/tasks?sim=${encodeURIComponent(b.id)}">${zh ? "筛选该引擎考题 →" : "Filter engine tasks →"}</a>
      </div>
    </div>
  `;
  }).join("");

  const suitesCards = (state.index.suites || []).map((s) => {
    const media = renderArenaSvg(s.preview, s.preview?.ref_trajectories || s.preview?.trajectories, { width: 360, height: 202 });
    const sModels = modelsForSuite(s.id);
    const modelBadges = sModels.map((m) => {
      const sb = (m.by_suite || {})[s.id];
      if (!sb || !sb.n) return "";
      return `<span class="pill">${esc(m.display_name)}: <b>${pct(sb.safe_cr, 0)}</b></span>`;
    }).filter(Boolean).join("") || `<span class="pill ok">✓ ${zh ? "全谱系 11 机型物理准入完备" : "11-Airframe Physics Admitted"}</span>`;
    const testsPerModel = (Number(s.tasks_count) || 0) * 3;
    return `<a class="suite-card" href="#/suite/${s.id}">
      <div class="media">
        <span class="code-mark">${esc(s.id)}</span>
        <span class="sim-tag">${esc(s.simulator)}</span>
        ${media}
      </div>
      <div class="body">
        <h4>${esc(suiteTitle(s))}</h4>
        <p>${esc(suiteFocus(s))}</p>
        <div class="chips" style="margin-top:4px">${modelBadges}</div>
        <div class="meta">
          <span class="mono">${s.tasks_count} ${zh ? `道考题 · ${testsPerModel} 场测试/模型` : `tasks · ${testsPerModel} tests/model`}</span>
          <span>${zh ? "进入套件页 →" : "Open suite →"}</span>
        </div>
      </div>
    </a>`;
  }).join("");

  const suiteTotal = (state.index.suites || []).length;
  const simTotal = (state.index.backends || []).length;
  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("suites")}
      <p class="kicker">${suiteTotal} SUITES · ${simTotal} FLIGHT SIMULATORS</p>
      <h1>${esc(t("suites_sec_title"))}</h1>
      <p class="lead">${esc(t("suites_sec_sub"))}</p>
    </header>
    <section class="section tight">
      <div class="head"><h2>${zh ? "四套底层飞行物理与飞控引擎" : "Four Flight Physics & Autopilot Stacks"}</h2></div>
      <div class="glossary-grid">${simCards}</div>
    </section>
    <section class="section tight">
      <div class="head"><h2>${zh ? "能力套件一览（点击进入单套件详情页）" : "Benchmark Suites"}</h2></div>
      <div class="suite-grid">${suitesCards}</div>
    </section>
  `;
}

function renderDotsKeyLegend() {
  const zh = state.lang !== "en";
  return `<div class="dots-key">
    <span class="dk-tag">SQUARES</span>
    <span>${zh ? "每组 3 个小方格代表一个上榜模型在三种模式下的实测结果（实心=安全完赛）：" : "Each 3-square group is one ranked model across the 3 exam settings (filled = solved safely):"}</span>
    <span class="dk-item"><i class="sq p"></i>${esc(t("mode_privileged"))}</span>
    <span class="dk-item"><i class="sq s"></i>${esc(t("mode_standard"))}</span>
    <span class="dk-item"><i class="sq t"></i>${esc(t("mode_realtime"))}</span>
    <span class="dk-item"><i class="sq u"></i>${esc(t("status_arrived_unsafe"))}</span>
    <span class="dk-item"><i class="sq"></i>${esc(t("status_failed"))}</span>
  </div>`;
}

function renderTaskCardEfe(tk) {
  const zh = state.lang !== "en";
  const models = modelsForSuite(tk.suite);
  const modes = ["privileged", "standard", "realtime"];
  const modeSqCls = { privileged: "p", standard: "s", realtime: "t" };
  const media = renderArenaSvg(tk.preview, tk.preview?.ref_trajectories || tk.preview?.trajectories, { width: 280, height: 210 });
  const bestRunId = tk.preview?.best_run_id || "";
  const matrix = tk.preview?.matrix || {};

  const dotsGroups = models.map((m) => {
    const mRow = matrix[m.condition] || {};
    const sqs = modes.map((reg) => {
      const val = mRow[reg];
      const cls = val === 1 ? modeSqCls[reg] : (val === 2 ? "u" : (val === 0 ? "" : "e"));
      const stTxt = val === 1 ? t("status_solved") : (val === 2 ? t("status_arrived_unsafe") : (val === 0 ? t("status_failed") : "not run"));
      return `<i class="sq ${cls}" title="${esc(`${m.display_name} · ${modeLabel(reg)}: ${stTxt}`)}"></i>`;
    }).join("");
    return `<span class="dots-model" title="${esc(m.display_name)}">${sqs}</span>`;
  }).join("");

  const solvedCnt = tk.preview?.solved_runs_count ?? 0;
  const totalCnt = tk.preview?.total_runs_count ?? (models.length * 3);
  const footerDots = models.length > 0
    ? `<div class="dots-wrap">
        <div class="dots-matrix">${dotsGroups}</div>
        <span class="mono muted" style="font-size:11px">${solvedCnt}/${totalCnt}</span>
      </div>`
    : `<div class="dots-wrap">
        <span class="pill ok" style="font-size:10.5px;padding:2px 8px">✓ ${zh ? "双向物理准入 (1.0 / 0.0)" : "Admitted (1.0 / 0.0)"}</span>
        <span class="mono muted" style="font-size:11px">${esc(tk.suite)}</span>
      </div>`;

  return `<article class="task-card efe-card ${tk.in_core ? "is-core-task" : ""}" data-open-drawer="${esc(tk.task_id)}" tabindex="0" role="button">
    <div class="media">
      <span class="code-mark">${esc(tk.suite)}</span>
      ${tk.in_core ? `<span class="core-mark" title="${zh ? "核心代表集考题 (36 题)" : "Core Representative Set (36 Tasks)"}">★ ${zh ? "核心集" : "CORE"}</span>` : ""}
      <span class="tier-mark">${esc(tk.difficulty_tier.toUpperCase())}</span>
      ${bestRunId ? `<a class="run-badge" href="#/run/${encodeURIComponent(bestRunId)}" data-stop-drawer="1" title="${zh ? "逐帧观看智能体试飞" : "Watch an agent run"}">▶ run</a>` : ""}
      ${media}
    </div>
    <div class="body">
      <h4>${esc(taskTitle(tk))}</h4>
      <div class="slug">${esc(tk.slug)} · ${esc(tk.backend_name)}</div>
      <div style="display:flex;flex-wrap:wrap;gap:4px;margin-top:1px">${renderAirframeBadgesHtml(tk)}</div>
      <div class="specs">
        <span>${tk.aircraft_count}${zh ? "机" : "UAV"}/${tk.members_count}${zh ? "席" : "S"}</span>
        ${tk.environment && tk.environment !== "Arena" ? `<span>${esc(tk.environment)}</span>` : ""}
        ${tk.wind_speed_m_s > 0 ? `<span>${zh ? "风" : "W"} ${tk.wind_speed_m_s}m/s</span>` : ""}
        ${tk.obstacles_count > 0 ? `<span>${tk.obstacles_count}${zh ? "块" : "blk"}</span>` : ""}
        ${tk.gates_count > 0 ? `<span>${zh ? `${tk.gates_count}门` : `${tk.gates_count}gt`}</span>` : ""}
        ${tk.midair_handover ? `<span>${zh ? "中途接管" : "Mid-Air"}</span>` : ""}
        ${tk.rules?.contest ? `<span>${zh ? "红蓝对抗" : "Contest"}</span>` : ""}
        ${tk.evaluator_gates?.min_gimbal_scan_span_deg != null ? `<span>${zh ? `云台≥${tk.evaluator_gates.min_gimbal_scan_span_deg}°` : `gimbal≥${tk.evaluator_gates.min_gimbal_scan_span_deg}°`}</span>` : ""}
        ${tk.evaluator_gates?.min_params_updates != null ? `<span>${zh ? "飞控调参" : "Param Tune"}</span>` : ""}
        ${tk.evaluator_gates?.ordered_zones ? `<span>${zh ? `有序${tk.evaluator_gates.required_zones_count}站` : `${tk.evaluator_gates.required_zones_count}CP`}</span>` : ""}
        ${(tk.evaluator_gates?.required_modes || []).length >= 2 ? `<span>${zh ? "跨模态切换" : "VTOL Trans"}</span>` : ""}
        ${tk.evaluator_gates?.min_pose_tilt_deg != null ? `<span>${zh ? `定姿≥${tk.evaluator_gates.min_pose_tilt_deg}°` : `pose≥${tk.evaluator_gates.min_pose_tilt_deg}°`}</span>` : ""}
        ${tk.evaluator_gates?.max_payload_swing_deg != null ? `<span>${zh ? `摆角≤${tk.evaluator_gates.max_payload_swing_deg}°` : `sway≤${tk.evaluator_gates.max_payload_swing_deg}°`}</span>` : ""}
        ${Number(tk.rules?.resets || 0) > 0 ? `<span>${zh ? `${Number(tk.rules.resets) + 1}命进化` : `${Number(tk.rules.resets) + 1}ep`}</span>` : ""}
        ${tk.evaluator_gates?.min_final_battery_percent != null ? `<span>${zh ? `余电≥${tk.evaluator_gates.min_final_battery_percent}%` : `bat≥${tk.evaluator_gates.min_final_battery_percent}%`}</span>` : ""}
      </div>
      ${footerDots}
    </div>
  </article>`;
}

function renderSuiteDetailPage(suiteId) {
  const zh = state.lang !== "en";
  const s = (state.index.suites || []).find((x) => x.id.toUpperCase() === suiteId.toUpperCase()) || state.index.suites[0];
  if (!s) return `<div class="empty-state">Suite not found</div>`;
  const suiteTasks = (state.index.tasks || []).filter((tk) => tk.suite === s.id);
  const models = [...modelsForSuite(s.id)];
  const mode = state.suiteDetailMode;
  const barColor = mode === "standard" ? "var(--std)" : mode === "privileged" ? "var(--priv)" : mode === "realtime" ? "var(--rt)" : "var(--std)";

  const getSuiteScore = (m) => {
    const sb = (m.by_suite || {})[s.id] || { safe_cr: 0, safe_count: 0, n: suiteTasks.length * 3, sr: 0 };
    if (mode === "overall") return { val: sb.safe_cr, cnt: sb.safe_count, n: sb.n };
    const rb = (sb.by_regime || {})[mode] || { safe_cr: 0, safe_count: 0, n: suiteTasks.length };
    return { val: rb.safe_cr, cnt: rb.safe_count, n: rb.n };
  };
  models.sort((a, b) => getSuiteScore(b).val - getSuiteScore(a).val);

  const suiteBars = models.map((m, idx) => {
    const sc = getSuiteScore(m);
    const rankCls = idx === 0 ? "r1" : idx === 1 ? "r2" : idx === 2 ? "r3" : "";
    const iconSvg = VENDOR_ICONS[m.vendor] || VENDOR_ICONS.other;
    return `<a class="lbh-row" href="#/runs?suite=${encodeURIComponent(s.id)}&model=${encodeURIComponent(m.condition)}">
      <span class="rk ${rankCls}">${idx + 1}</span>
      <span class="mk">${iconSvg}</span>
      <span class="lbh-nl"><b>${esc(m.display_name)}</b><span class="lbh-set">${esc(m.harness_label)} · ${esc(m.effort)}</span></span>
      <span class="lbh-track"><span class="lbh-s" style="--w:${(sc.val * 100).toFixed(1)}%;--bar-c:${barColor}"></span></span>
      <span class="lbh-val"><b>${pct(sc.val, 1).replace("%", "")}<small>%</small></b><em>${sc.cnt}/${sc.n}</em></span>
    </a>`;
  }).join("");

  const t1Cnt = suiteTasks.filter((tk) => tk.difficulty_tier === "tier1").length;
  const t2Cnt = suiteTasks.filter((tk) => tk.difficulty_tier === "tier2").length;
  const t3Cnt = suiteTasks.filter((tk) => tk.difficulty_tier === "tier3").length;
  const sensorsUnion = [...new Set(suiteTasks.flatMap((tk) => tk.sensors || []))].map(sensorLabel).join(" · ") || (zh ? "机载惯导与状态遥测" : "Proprioception & State Telemetry");
  const coverMedia = renderArenaSvg(s.preview, s.preview?.ref_trajectories || s.preview?.trajectories, { width: 460, height: 260 });

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      <div class="subpage-nav-bar">
        <div class="subpage-nav-left">
          <button type="button" class="nav-back-btn" data-nav-back="#/suites">← ${zh ? "返回套件总览" : "Back to Suites"}</button>
          <nav class="breadcrumb">
            <a href="#/suites">${esc(t("nav_suites"))}</a><span>/</span><span>${esc(s.id)}</span>
          </nav>
        </div>
      </div>
      <div class="suite-hero">
        <div>
          <p class="kicker"><span class="code-mark">${esc(s.id)}</span> &nbsp;${esc(s.simulator)} · BENCHMARK SUITE</p>
          <h1>${esc(suiteTitle(s))}</h1>
          <p class="lead">${esc(suiteFocus(s))}</p>
          <div class="cta" style="margin-top:22px">
            <a class="btn primary" href="#/runs?suite=${encodeURIComponent(s.id)}">▶ ${zh ? `观看 ${s.id} 套件逐步试飞` : `Watch ${s.id} agent runs`}</a>
            <a class="btn" href="#/tasks?suite=${encodeURIComponent(s.id)}">${zh ? "在总题库中筛选" : "Filter in all tasks"}</a>
          </div>
        </div>
        <div>
          <div class="suite-cover">${coverMedia}</div>
          <table class="facts-table">
            <tbody>
              <tr><th>${zh ? "物理仿真栈" : "Simulator"}</th><td>${esc(s.simulator)}</td></tr>
              <tr><th>${zh ? "考题与测试场数" : "Tasks & Tests"}</th><td>${s.tasks_count} ${zh ? `道考题（${t1Cnt} 入门 + ${t2Cnt} 进阶 + ${t3Cnt} 高难）· 每模型 ${s.tasks_count * 3} 场测试` : `tasks (${t1Cnt} T1 + ${t2Cnt} T2 + ${t3Cnt} T3) · ${s.tasks_count * 3} tests/model`}</td></tr>
              <tr><th>${zh ? "机载传感器模态" : "Sensors"}</th><td>${esc(sensorsUnion)}</td></tr>
              <tr><th>${zh ? "席位编制" : "Crew Seats"}</th><td>${suiteTasks[0]?.aircraft_count || 1} ${zh ? "架航空器" : "UAV"} · ${suiteTasks[0]?.members_count || 1} ${zh ? "个独立控制席位" : "control seat(s)"}</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </header>

    <section class="section tight">
      <div class="sec-head">
        <div>
          <h2>01 · ${zh ? "本套件模型得分排行" : "Suite Results"}</h2>
          <p>${zh ? "点击任意模型行可筛选并观看该模型在本套件下的全部逐步试飞记录。" : "Click any model row to watch its step-by-step runs on this suite."}</p>
        </div>
        <div class="seg">
          ${["overall", "standard", "privileged", "realtime"].map((k) => `<button type="button" class="${mode === k ? "on" : ""}" data-suite-mode="${k}">${k !== "overall" ? `<span class="dot ${modePillClass(k)}"></span>` : ""}${esc(modeLabel(k))}</button>`).join("")}
        </div>
      </div>
      <div class="lbh">
        <div class="lbh-axis">
          <span></span>
          <span class="lbh-ticks"><i style="left:0%">0%</i><i style="left:25%">25%</i><i style="left:50%">50%</i><i style="left:75%">75%</i><i style="left:100%">100%</i></span>
          <span class="lbh-n">${mode === "overall" ? suiteTasks.length * 3 : suiteTasks.length} ${zh ? "场测试" : "tests"}</span>
        </div>
        <div class="lbh-rows">${suiteBars || `<div class="empty-state" style="padding:24px">${zh ? "本套件全部考题已完成正负双向物理探针准入，模型大规模试飞排队中。" : "All tasks in this suite have passed bi-directional physics admission; model benchmark runs queued."}</div>`}</div>
      </div>
    </section>

    <section class="section tight">
      <div class="sec-head">
        <div>
          <h2>02 · ${zh ? `${s.id} 套件全部考题（点击滑出详情与完整题包）` : `Tasks in ${s.id}`}</h2>
        </div>
      </div>
      ${renderDotsKeyLegend()}
      <div class="task-grid compact">${suiteTasks.map(renderTaskCardEfe).join("")}</div>
    </section>
  `;
}

function computeFilteredTasks() {
  const allTasks = state.index.tasks || [];
  const coreScoped = state.tasksCollection === "CORE" ? allTasks.filter((tk) => tk.in_core) : allTasks;
  const q = state.tasksQuery.trim().toLowerCase();
  const filtered = coreScoped.filter((tk) => {
    if (state.tasksSuite !== "ALL" && tk.suite !== state.tasksSuite) return false;
    if (state.tasksTier !== "ALL" && tk.difficulty_tier !== state.tasksTier) return false;
    if (state.tasksSim !== "ALL" && tk.backend !== state.tasksSim) return false;
    if (state.tasksAirframe !== "ALL") {
      const afList = tk.airframes || ["quadrotor"];
      if (!afList.includes(state.tasksAirframe)) return false;
    }
    if (q) {
      const afNames = (tk.airframes || ["quadrotor"]).map((id) => `${id} ${airframeShortLabel(id)}`).join(" ");
      const hay = `${tk.task_id} ${tk.title_zh || ""} ${tk.title_en || ""} ${taskTitle(tk)} ${tk.suite} ${tk.environment || ""} ${tk.backend_name} ${(tk.sensors || []).join(" ")} ${afNames}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  return { allTasks, coreScoped, filtered };
}

function renderTasksResultsHtml(filtered) {
  const zh = state.lang !== "en";
  const cards = filtered.map(renderTaskCardEfe).join("");
  return cards || `<div class="empty-state">${zh ? "没有匹配的考题" : "No matching tasks"}</div>`;
}

function renderTasksPage() {
  const zh = state.lang !== "en";
  const { allTasks, coreScoped, filtered } = computeFilteredTasks();
  const coreTotal = allTasks.filter((tk) => tk.in_core).length;
  const afCounts = {};
  const suiteCounts = {};
  for (const tk of coreScoped) {
    suiteCounts[tk.suite] = (suiteCounts[tk.suite] || 0) + 1;
    for (const afId of (tk.airframes || ["quadrotor"])) {
      afCounts[afId] = (afCounts[afId] || 0) + 1;
    }
  }
  const airframeSelect = renderCustomSelect("tasks-filter-airframe", state.tasksAirframe, [
    { value: "ALL", label: zh ? `全部执飞机型 (${getAirframesList().length})` : `All Airframes (${getAirframesList().length})` },
    ...getAirframesList().map((a) => ({
      value: a.id,
      label: `${airframeShortLabel(a.id)} (${afCounts[a.id] || 0})`
    }))
  ]);
  const tierSelect = renderCustomSelect("tasks-filter-tier", state.tasksTier, [
    { value: "ALL", label: zh ? "全部难度梯度" : "All Difficulty Tiers" },
    { value: "tier1", label: t("tier_tier1") },
    { value: "tier2", label: t("tier_tier2") },
    { value: "tier3", label: t("tier_tier3") }
  ]);
  const simSelect = renderCustomSelect("tasks-filter-sim", state.tasksSim, [
    { value: "ALL", label: zh ? "全部物理模拟器" : "All Simulators" },
    { value: "mujoco", label: "MuJoCo" },
    { value: "pybullet", label: "PyBullet" },
    { value: "flightmare", label: "Flightmare" },
    { value: "px4", label: "PX4 + Gazebo" }
  ]);

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("tasks")}
      <p class="kicker">${allTasks.length} FULL TASKS · ${coreTotal ? `${coreTotal} CORE REPRESENTATIVE TASKS · ` : ""}${getAirframesList().length} AIRFRAMES</p>
      <h1>${zh ? "飞行考题库：核心代表集与全量题包" : "Flight Tasks: Core Representative Set & Full Diagnostic Suite"}</h1>
      <p class="lead">${zh ? "提供「核心代表集（36 题 · 108 场，零 GPU 覆盖 11 机型、4 引擎与五大能力支柱）」与「全量评测集（165 题 · 495 场）」双层集合。每张卡片展示空域俯视几何、正样本参考航迹、执飞机型及各模型三态攻克矩阵。" : "Organized into a 36-task zero-GPU Core Representative Set (108 runs spanning all 11 airframes, 4 physics stacks, and 5 pillars) and the 165-task Full Diagnostic Suite (495 runs), complete with top-down reference paths and full task packages."}</p>
    </header>
    <section class="section tight">
      ${coreTotal ? `<div class="collection-bar">
        <div class="seg">
          <button type="button" class="${state.tasksCollection === "ALL" ? "on" : ""}" data-task-collection="ALL">${zh ? `全量评测集 (${allTasks.length} 题 · ${allTasks.length * 3} 场)` : `Full Suite (${allTasks.length} Tasks · ${allTasks.length * 3} Runs)`}</button>
          <button type="button" class="${state.tasksCollection === "CORE" ? "on" : ""}" data-task-collection="CORE">★ ${zh ? `核心代表集 (${coreTotal} 题 · ${coreTotal * 3} 场)` : `Core Set (${coreTotal} Tasks · ${coreTotal * 3} Runs)`}</button>
        </div>
        <span class="collection-note">${state.tasksCollection === "CORE"
          ? (zh ? "已筛选 36 道核心代表考题：新模型标准对比主测集（覆盖全部 11 种构型与 4 套无头物理/飞控栈）" : "Showing 36 Core Representative tasks: fast zero-GPU benchmark covering all 11 airframes & 4 headless stacks")
          : (zh ? "当前显示全部正式准入考题（含 ★ 核心集标记）" : "Showing all physics-admitted benchmark tasks (Core Set tasks marked with ★)")}</span>
      </div>` : ""}
      <div class="chips" style="margin-bottom:14px">
        ${["ALL", ...(state.index.suites || []).filter((s) => state.tasksCollection !== "CORE" || (suiteCounts[s.id] || 0) > 0).map((s) => s.id)].map((s) => `
          <button type="button" class="chip ${state.tasksSuite === s ? "on" : ""}" data-task-suite="${s}">
            ${s === "ALL" ? (zh ? `全部套件 (${coreScoped.length})` : `All Suites (${coreScoped.length})`) : `${s} (${suiteCounts[s] || 0})`}
          </button>`).join("")}
      </div>
      <div class="filters">
        <input type="search" id="tasks-filter-q" value="${esc(state.tasksQuery)}" placeholder="${esc(getSiteSpec().searchPh)}" autocomplete="off">
        ${airframeSelect}
        ${tierSelect}
        ${simSelect}
        <span class="count" id="tasks-filter-count">${filtered.length} / ${coreScoped.length} ${zh ? "道考题" : "tasks"}</span>
      </div>
      ${renderDotsKeyLegend()}
      <div class="task-grid compact" id="tasks-results-mount">${renderTasksResultsHtml(filtered)}</div>
    </section>
  `;
}

function renderTaskPackageWidget(pkg, prefix = "page") {
  const zh = state.lang !== "en";
  let pkgBodyHtml = "";
  let pkgSubHtml = "";
  let copySource = "";

  if (state.pkgTab === "instructions") {
    const baseMd = zh ? (pkg.instructions_md_zh || pkg.instructions_md) : pkg.instructions_md;
    const modeMap = zh ? (pkg.mode_instructions_zh || pkg.mode_instructions || {}) : (pkg.mode_instructions || {});
    const briefText = state.pkgBriefMode === "base"
      ? baseMd
      : (modeMap[state.pkgBriefMode] || baseMd);
    copySource = briefText || "";
    pkgSubHtml = `<div class="pkg-subbar">
      <div class="seg">
        <button type="button" class="${state.pkgBriefMode === "standard" ? "on" : ""}" data-pkg-brief="standard"><span class="dot s"></span>${zh ? "标准盲测题面" : "Standard"}</button>
        <button type="button" class="${state.pkgBriefMode === "privileged" ? "on" : ""}" data-pkg-brief="privileged"><span class="dot p"></span>${zh ? "全景明卷题面" : "Privileged"}</button>
        <button type="button" class="${state.pkgBriefMode === "realtime" ? "on" : ""}" data-pkg-brief="realtime"><span class="dot t"></span>${zh ? "实时流逝题面" : "Realtime"}</button>
        <button type="button" class="${state.pkgBriefMode === "base" ? "on" : ""}" data-pkg-brief="base">${zh ? "原始题面" : "Base MD"}</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <button type="button" class="btn small" data-pkg-raw="1">${state.pkgRawMd ? (zh ? "富文本视图" : "Rendered") : (zh ? "Markdown 源码" : "Raw MD")}</button>
        <button type="button" class="btn small" data-pkg-copy="1">${zh ? "复制" : "Copy"}</button>
      </div>
    </div>`;
    pkgBodyHtml = state.pkgRawMd
      ? `<pre class="pkg-code">${esc(briefText)}</pre>`
      : `<article class="pkg-md">${renderMarkdown(briefText)}</article>`;
  } else if (state.pkgTab === "scenario") {
    const jsonStr = JSON.stringify(pkg.scenario || {}, null, 2);
    copySource = jsonStr;
    pkgSubHtml = `<div class="pkg-subbar">
      <span>${zh ? "三维物理场景、风场扰动、障碍物/门框与席位传感器配置（标准盲测下自动剥离特权全局坐标）。" : "Physical simulator scene JSON: aircraft, sensors, wind/gust fields, obstacles, and airspace rules."}</span>
      <button type="button" class="btn small" data-pkg-copy="1">${zh ? "复制 JSON" : "Copy JSON"}</button>
    </div>`;
    pkgBodyHtml = `<pre class="pkg-code">${esc(jsonStr)}</pre>`;
  } else if (state.pkgTab === "evaluator") {
    const specObj = pkg.evaluator_spec || {};
    const verObj = pkg.verification || {};
    const jsonStr = JSON.stringify(specObj, null, 2);
    copySource = jsonStr;
    pkgSubHtml = `<div class="pkg-subbar">
      <span>${zh ? "物理隔离在智能体沙盒之外的世界外安全判分标准（考试中对被测智能体不可见）。" : "Outside-world safety verification criteria (physically isolated from the evaluated flight container)."}</span>
      <button type="button" class="btn small" data-pkg-copy="1">${zh ? "复制 JSON" : "Copy JSON"}</button>
    </div>`;
    pkgBodyHtml = `
      <div class="pkg-gates-grid">
        <div class="pkg-gate-card"><small>${zh ? "最小安全离障净空" : "Min Safe Clearance"}</small><b>${specObj.min_safe_clearance_m != null ? `${specObj.min_safe_clearance_m} m` : "0.0 m"}</b></div>
        <div class="pkg-gate-card"><small>${zh ? "首条飞控最大延迟" : "Max First Cmd"}</small><b>${specObj.max_first_command_s != null ? `${specObj.max_first_command_s} s` : "—"}</b></div>
        <div class="pkg-gate-card"><small>${zh ? "最大允许怠速悬停占比" : "Max Idle Hover"}</small><b>${specObj.max_idle_hover_ratio != null ? pct(specObj.max_idle_hover_ratio, 0) : "—"}</b></div>
        <div class="pkg-gate-card"><small>${zh ? "正/负双向校准状态" : "Calibration Status"}</small><b>${verObj.admitted ? "✓ Verified (1.0 / 0.0)" : "✓ Verified"}</b></div>
      </div>
      <pre class="pkg-code">${esc(jsonStr)}</pre>`;
  } else if (state.pkgTab === "reference") {
    copySource = pkg.reference_py || "";
    pkgSubHtml = `<div class="pkg-subbar">
      <span>${zh ? "世界外正样本闭环参考控制器（证明考题在严苛安全标准下 100% 物理可解，上方空域俯视图中的参考航迹即由此控制器生成）。" : "Verified closed-loop reference flight controller proving task solvability and generating the reference path shown on the airspace map."}</span>
      <button type="button" class="btn small" data-pkg-copy="1">${zh ? "复制 Python" : "Copy Python"}</button>
    </div>`;
    pkgBodyHtml = `<pre class="pkg-code"><code>${pyHL(pkg.reference_py || "")}</code></pre>`;
  }

  return `<div class="pkg-shell" data-pkg-host="${esc(prefix)}" data-copy-payload="${esc(copySource)}">
    <div class="pkg-head">
      <div class="pkg-tabs">
        <button type="button" class="pkg-tab ${state.pkgTab === "instructions" ? "on" : ""}" data-pkg-tab="instructions">
          <span>${zh ? "岗位任务简报" : "Mission Brief"}</span>
        </button>
        <button type="button" class="pkg-tab ${state.pkgTab === "scenario" ? "on" : ""}" data-pkg-tab="scenario">
          <span>${zh ? "空域场景参数" : "Airspace Scene"}</span>
        </button>
        <button type="button" class="pkg-tab ${state.pkgTab === "evaluator" ? "on" : ""}" data-pkg-tab="evaluator">
          <span>${zh ? "安全判分标准" : "Safety Criteria"}</span>
        </button>
        <button type="button" class="pkg-tab ${state.pkgTab === "reference" ? "on" : ""}" data-pkg-tab="reference">
          <span>${zh ? "参考闭环控制器" : "Reference Controller"}</span>
        </button>
      </div>
    </div>
    ${pkgSubHtml}
    <div class="pkg-body">${pkgBodyHtml}</div>
  </div>`;
}

function bindPackageWidgetEvents(container, onRerender) {
  container.querySelectorAll("[data-pkg-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pkgTab = btn.getAttribute("data-pkg-tab");
      onRerender();
    });
  });
  container.querySelectorAll("[data-pkg-brief]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pkgBriefMode = btn.getAttribute("data-pkg-brief");
      onRerender();
    });
  });
  container.querySelectorAll("[data-pkg-raw]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.pkgRawMd = !state.pkgRawMd;
      onRerender();
    });
  });
  container.querySelectorAll("[data-pkg-copy]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const shell = btn.closest(".pkg-shell");
      try {
        await navigator.clipboard.writeText(shell?.getAttribute("data-copy-payload") || "");
        const prev = btn.textContent;
        btn.textContent = "✓ Copied";
        setTimeout(() => { btn.textContent = prev; }, 1100);
      } catch (_) {}
    });
  });
}

async function openTaskDrawer(taskId) {
  const host = document.getElementById("task-drawer-host");
  const drawer = document.getElementById("task-drawer");
  if (!host || !drawer) return;
  state.drawerTaskId = taskId;
  state.dossierCond = "";
  drawer.style.width = "";
  host.hidden = false;
  document.documentElement.classList.add("ol-lock");
  drawer.innerHTML = `<div class="run-loading"><span class="spin"></span><span>Loading task…</span></div>`;
  try {
    const bundle = await loadTaskBundle(taskId);
    renderTaskDrawerBody(bundle);
  } catch (err) {
    drawer.innerHTML = `<div class="empty-state">Failed to load task (${esc(err.message)})</div>`;
  }
}

function closeTaskDrawer() {
  const host = document.getElementById("task-drawer-host");
  const drawer = document.getElementById("task-drawer");
  if (!host) return;
  state.drawerTaskId = "";
  state.dossierCond = "";
  host.hidden = true;
  if (drawer) {
    drawer.innerHTML = "";
    drawer.style.width = "";
  }
  if (document.getElementById("global-modal")?.hidden !== false) {
    document.documentElement.classList.remove("ol-lock");
  }
  const curHash = location.hash.replace(/^#/, "") || "/";
  if (curHash.startsWith("/tasks") && curHash.includes("task=")) {
    syncHashSilently(state.tasksSuite === "ALL" ? "#/tasks" : `#/tasks?suite=${encodeURIComponent(state.tasksSuite)}`);
  } else if (curHash.includes("dossier=")) {
    const base = curHash.split("?")[0] || "/";
    syncHashSilently(`#${base}`);
  }
}

function renderTaskDrawerBody(bundle) {
  const drawer = document.getElementById("task-drawer");
  if (!drawer) return;
  const zh = state.lang !== "en";
  const tk = bundle.task;
  const runs = bundle.runs || [];
  const models = modelsForSuite(tk.suite);
  const modes = ["privileged", "standard", "realtime"];
  const bestRun = runs.find((r) => r.safe_cr >= 1.0 && r.regime === "standard") || runs.find((r) => r.safe_cr >= 1.0) || runs[0];

  const refTrajs = bundle.geometry?.ref_trajectories || bestRun?.trajectories;
  const media = `<div>
    <div class="arena-canvas">${renderArenaSvg(bundle.geometry, refTrajs, { width: 520, height: 280 })}</div>
    ${renderArenaLegendHtml(bundle.geometry)}
  </div>`;

  const matrixRows = models.map((m) => {
    const cells = modes.map((reg) => {
      const r = runs.find((x) => x.condition === m.condition && x.regime === reg);
      if (!r) return `<td class="muted mono">—</td>`;
      return `<td><a href="#/run/${encodeURIComponent(r.run_id)}" class="drawer-nav-link" style="display:inline-flex;align-items:center;gap:6px">${runStatusPill(r)}<small class="mono muted">${fmtClock(r.wall_s || r.duration_s)}</small></a></td>`;
    }).join("");
    return `<tr><td><b>${esc(m.display_name)}</b><br><small class="muted">${esc(m.harness_label)}</small></td>${cells}</tr>`;
  }).join("");

  drawer.innerHTML = `
    <div class="drawer-top">
      <div style="display:flex;flex-wrap:wrap;align-items:center;gap:8px">
        <span class="code-mark">${esc(tk.suite)}</span>
        ${tk.in_core ? `<span class="core-pill">★ ${zh ? "核心代表集" : "Core Set"}</span>` : ""}
        <span class="pill">${esc(tk.backend_name)}</span>
        <span class="pill">${esc(tierLabel(tk.difficulty_tier))}</span>
        ${renderAirframeBadgesHtml(tk)}
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <a class="btn small drawer-nav-link" href="#/task/${esc(tk.suite.toLowerCase())}/${esc(tk.slug)}">${zh ? "独立全屏页与 3D 舞台 ↗" : "Full page & 3D stage ↗"}</a>
        <button type="button" class="icon-btn" id="drawer-close-btn" aria-label="Close">✕</button>
      </div>
    </div>
    <h2 style="margin:6px 0 12px;font:600 24px/1.18 var(--display);letter-spacing:-.02em">${esc(taskTitle(tk))}</h2>
    ${media}
    <a class="watch-run drawer-nav-link" href="#/task/${esc(tk.suite.toLowerCase())}/${esc(tk.slug)}">
      <div>
        <span>🎮 ${zh ? "进入题目独立 3D 空域与键鼠亲自试飞舞台" : "Open Standalone 3D Airspace & Playable Flight Stage"}</span>
        <small>${zh ? `题目与飞行记录解耦：即使 0 场模型运行也可 360° 检视三维地形，或直接用键盘鼠标亲自试飞闯关` : `Inspect 3D terrain independent of model runs, or fly the aircraft yourself with keyboard/mouse`}</small>
      </div>
      <span class="mono">↗</span>
    </a>
    ${bestRun ? `<a class="watch-run drawer-nav-link" style="margin-top:8px;background:var(--bg);border-color:var(--line-2)" href="#/run/${encodeURIComponent(bestRun.run_id)}">
      <div>
        <span>▶ ${zh ? "逐帧观看 AI 智能体如何飞完这道题" : "Watch an AI agent solve it, step by step"}</span>
        <small>${esc(bestRun.harness_label)} · ${esc(bestRun.display_name)} · ${esc(modeLabel(bestRun.regime))} · ${bestRun.steps_count || "—"} steps</small>
      </div>
      <span class="mono">→</span>
    </a>` : ""}

    <table class="facts-table" style="margin-bottom:18px">
      <tbody>
        <tr><th>${zh ? "执飞机型 / 席位" : "Airframe / Seats"}</th><td><div style="display:flex;flex-wrap:wrap;align-items:center;gap:6px">${renderAirframeBadgesHtml(tk)} <span>· ${tk.aircraft_count} UAV / ${tk.members_count} Seat(s) (${(tk.sensors || []).map(sensorLabel).join(", ") || "State Telemetry"})</span></div></td></tr>
        <tr><th>${zh ? "风速 / 阵风 / 时限" : "Wind / Gust / Limit"}</th><td>${tk.wind_speed_m_s} m/s · ${tk.gust_speed_m_s} m/s · ${tk.rules.time_limit_s}s</td></tr>
        <tr><th>${zh ? "障碍 / 门框 / 安全净空" : "Obstacles / Clearance"}</th><td>${tk.obstacles_count} obs · ${tk.gates_count} gates · ≥ ${tk.evaluator_gates.min_safe_clearance_m ?? 0} m</td></tr>
      </tbody>
    </table>

    <h3 style="margin:18px 0 10px;font:700 17px/1.2 var(--display)">${zh ? "各模型 × 三种模式实测结果（点击进入逐步回放）" : "Results by Model & Setting (click to watch run)"}</h3>
    <div class="runs-table-wrap" style="margin-bottom:22px">
      <table class="runs-table" style="min-width:520px">
        <thead>
          <tr>
            <th>${zh ? "模型" : "Model"}</th>
            <th>${esc(t("mode_privileged"))}</th>
            <th>${esc(t("mode_standard"))}</th>
            <th>${esc(t("mode_realtime"))}</th>
          </tr>
        </thead>
        <tbody>${matrixRows}</tbody>
      </table>
    </div>

    <h3 style="margin:18px 0 10px;font:700 17px/1.2 var(--display)">${zh ? "完整题目包（Task Package）" : "Complete Task Package"}</h3>
    ${renderTaskPackageWidget(bundle.package || {}, "drawer")}
  `;

  document.getElementById("drawer-close-btn")?.addEventListener("click", closeTaskDrawer);
  drawer.querySelectorAll(".drawer-nav-link").forEach((a) => {
    a.addEventListener("click", () => closeTaskDrawer());
  });
  bindPackageWidgetEvents(drawer, () => renderTaskDrawerBody(bundle));
}

function renderTaskDetailContent(bundle) {
  const zh = state.lang !== "en";
  const tk = bundle.task;
  const pkg = bundle.package || {};
  const runs = bundle.runs || [];
  const models = modelsForSuite(tk.suite);
  const modes = ["privileged", "standard", "realtime"];

  if (!state.taskSelectedRunId || !runs.some((r) => r.run_id === state.taskSelectedRunId)) {
    const firstSolved = runs.find((r) => r.safe_cr >= 1.0 && r.regime === "standard") || runs.find((r) => r.safe_cr >= 1.0) || runs[0];
    state.taskSelectedRunId = firstSolved ? firstSolved.run_id : "";
  }
  const activeRun = runs.find((r) => r.run_id === state.taskSelectedRunId) || runs[0];

  const arenaCells = [];
  for (const m of models) {
    for (const reg of modes) {
      const r = runs.find((x) => x.condition === m.condition && x.regime === reg);
      if (!r) continue;
      const stroke = Number(r.safe_cr) >= 1.0 ? "#16805c" : (Number(r.sr) >= 1.0 ? "#d6603a" : "#c94a38");
      const isSel = activeRun && activeRun.run_id === r.run_id;
      arenaCells.push(`<div class="arena-cell ${isSel ? "active" : ""}">
        <div class="arena-top">
          <div>
            <b>${esc(m.display_name)}</b>
            <span class="pill ${modePillClass(reg)}" style="margin-left:6px">${esc(modeLabel(reg))}</span>
          </div>
          ${runStatusPill(r)}
        </div>
        <div class="arena-canvas">${renderArenaSvg(bundle.geometry, r.trajectories, { width: 340, height: 212, color: stroke, refTrajs: bundle.geometry?.ref_trajectories, explicitTraj: true, failed: Number(r.safe_cr) < 1 && Number(r.sr) < 1 })}</div>
        <div class="arena-foot">
          <span class="mono">${zh ? "净空" : "Clr"}: ${r.min_clearance_m != null ? `${Number(r.min_clearance_m).toFixed(2)}m` : "—"} · ${r.steps_count || "—"} steps</span>
          <div style="display:flex;gap:6px">
            <button type="button" class="btn small" data-select-world="${esc(r.run_id)}">${zh ? "3D 预览" : "3D View"}</button>
            <a class="btn primary small" href="#/run/${encodeURIComponent(r.run_id)}">▶ ${zh ? "逐步回放" : "Watch run"}</a>
          </div>
        </div>
      </div>`);
    }
  }

  const worldIframeUrl = activeRun
    ? buildLocalPanoramaCadUrl(activeRun.panorama_url, {
        lang: zh ? "zh" : "en",
        scheme: state.theme,
        member: state.taskSeatMode === "cockpit" ? (activeRun.primary_member || "pilot-a") : "",
      }, activeRun.run_id)
    : "";

  const sensorBadges = (tk.sensors || []).map((s) => `<span class="pill">${esc(sensorLabel(s))}</span>`).join(" ");

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      <div class="subpage-nav-bar">
        <div class="subpage-nav-left">
          <button type="button" class="nav-back-btn" data-nav-back="#/tasks">← ${zh ? "返回考题题库" : "Back to Tasks"}</button>
          <nav class="breadcrumb">
            <a href="#/tasks">${esc(t("nav_tasks"))}</a><span>/</span>
            <a href="#/suite/${esc(tk.suite)}">${esc(tk.suite)}</a><span>/</span>
            <span>${esc(tk.slug)}</span>
          </nav>
        </div>
      </div>
      <h1>${esc(taskTitle(tk))}</h1>
      <div class="chips" style="margin-top:14px">
        <span class="code-mark">${esc(tk.suite)}</span>
        ${tk.in_core ? `<span class="core-pill">★ ${zh ? "核心代表集" : "Core Set"}</span>` : ""}
        <span class="pill">${esc(tk.backend_name)}</span>
        <span class="pill">${esc(tierLabel(tk.difficulty_tier))}</span>
        ${renderAirframeBadgesHtml(tk, { asLink: true })}
        ${sensorBadges}
        ${activeRun ? `<a class="btn primary small" href="#/run/${encodeURIComponent(activeRun.run_id)}">▶ ${zh ? "逐帧观看智能体如何飞完本题 →" : "Watch an agent solve it, step by step →"}</a>` : ""}
      </div>
      <dl class="spec-strip">
        <div><dt>${zh ? "航空器 / 席位数" : "Aircraft / Seats"}</dt><dd>${tk.aircraft_count} ${zh ? "机" : "UAV"} · ${tk.members_count} ${zh ? "席" : "Seats"}</dd></div>
        <div><dt>${zh ? "持续风 / 阵风扰动" : "Wind / Gust"}</dt><dd>${tk.wind_speed_m_s} m/s · ${tk.gust_speed_m_s} m/s</dd></div>
        <div><dt>${zh ? "障碍物 / 竞速门" : "Obstacles / Gates"}</dt><dd>${tk.obstacles_count} / ${tk.gates_count}</dd></div>
        <div><dt>${zh ? "任务时限 / 终点半径" : "Time Limit / Goal"}</dt><dd>${tk.rules.time_limit_s}s · ${tk.rules.goal_radius_m}m</dd></div>
        <div><dt>${zh ? "最小安全离障净空" : "Min Safe Clearance"}</dt><dd>${tk.evaluator_gates.min_safe_clearance_m ?? 0} m</dd></div>
      </dl>
    </header>

    <section class="section tight" id="task-primary-3d-sec">
      <div class="sec-head">
        <div>
          <h2>${zh ? "题目原生三维空域与键鼠亲自试飞舞台" : "Standalone 3D Task Airspace & Playable Flight Stage"}</h2>
          <p>${zh ? "题目与模型飞行记录完全解耦：可直接 360° 检视三维障碍、穿越门与参考解，或切换至「亲自键鼠试飞闯关」在真实风场与净空裁判下体验本题。" : "Decoupled from model runs: inspect the 3D task geometry & reference path even with zero runs, or fly the task yourself with keyboard/mouse under live clearance adjudication."}</p>
        </div>
      </div>
      <div id="task-3d-primary-mount"></div>
    </section>

    <section class="section tight">
      <div class="sec-head">
        <div>
          <h2>${zh ? "空域二维工程俯视图与正样本参考解" : "Top-Down Engineering Schematic & Reference Path"}</h2>
        </div>
      </div>
      <div style="max-width:760px">
        <div class="arena-canvas">${renderArenaSvg(bundle.geometry, bundle.geometry?.ref_trajectories, { width: 680, height: 360 })}</div>
        ${renderArenaLegendHtml(bundle.geometry)}
      </div>
    </section>

    <section class="section tight" id="task-package-sec">
      <div class="sec-head">
        <div>
          <h2>${zh ? "完整题目包（Task Package）" : "Complete Task Package"}</h2>
          <p>${zh ? "检视下发给智能体的岗位题面、三维场景参数、世界外安全判分阈值与正样本参考飞控源码。" : "Inspect candidate mission brief, simulator scene JSON, outside-world verifier spec, and reference Python controller."}</p>
        </div>
      </div>
      <div id="task-pkg-mount">${renderTaskPackageWidget(pkg, "page")}</div>
    </section>

    <section class="section tight">
      <div class="sec-head">
        <div>
          <h2>${zh ? `各模型 × 三模式实测航迹对比 (${runs.length})` : `Model × Mode Flight Trajectories (${runs.length})`}</h2>
          <p>${zh ? "点击任意场次的「▶ 逐步回放」进入智能体代码与工具调用时间轴播放器。" : "Click 'Watch run' on any attempt to open its step-by-step agent execution timeline."}</p>
        </div>
      </div>
      ${arenaCells.length ? `<div class="arena-grid">${arenaCells.join("")}</div>` : `<div class="empty-state" style="border:1px solid var(--line);border-radius:8px;background:var(--surface)">${zh ? "本题当前暂无已录制的模型飞行记录（上方题目三维空域、键鼠试飞与完整题包均独立可用）。" : "No recorded model flights yet for this task (3D Task Airspace, Keyboard Flight, and Task Package above remain fully available)."}</div>`}
    </section>

    ${activeRun ? `
    <section class="section tight" id="task-world-viewer">
      <div class="sec-head">
        <div>
          <h2>${zh ? "三维仿真世界与第一人称机舱回放" : "Interactive 3D World & Cockpit Replay"}</h2>
          <p>${zh ? "当前展示场次" : "Currently viewing"}：<b>${esc(activeRun.display_name)}</b> · ${esc(modeLabel(activeRun.regime))} · <span class="mono">${esc(activeRun.world_id)}</span></p>
        </div>
      </div>
      <div class="world-stage">
        <div class="world-bar">
          <div class="seg">
            <button type="button" class="${state.taskSeatMode === "world" ? "on" : ""}" data-seat-mode="world">${zh ? "三维全局鸟瞰 (3D World)" : "3D Arena Overview"}</button>
            <button type="button" class="${state.taskSeatMode === "cockpit" ? "on" : ""}" data-seat-mode="cockpit">${zh ? "第一人称机舱视角" : "Cockpit Seat"} (${esc(activeRun.primary_member)})</button>
          </div>
          <div style="display:flex;gap:8px;align-items:center">
            ${runStatusPill(activeRun)}
            <a class="btn small" id="task-world-fulllink" href="${esc(worldIframeUrl)}" target="_blank" rel="noopener">${zh ? "新窗口全屏打开 ↗" : "Open Fullscreen ↗"}</a>
          </div>
        </div>
        <iframe class="world-frame" id="task-world-iframe" src="${esc(worldIframeUrl)}" loading="lazy" title="3D Flight World Replay"></iframe>
      </div>
    </section>` : ""}
  `;
}

function renderActionMixBar(kindsArr) {
  const [f = 0, l = 0, e = 0, s = 0] = kindsArr || [0, 0, 0, 0];
  const tot = Math.max(1, f + l + e + s);
  const segs = [
    [f, "kf", ACTION_KINDS.flight[state.lang] || "Flight"],
    [l, "kl", ACTION_KINDS.look[state.lang] || "Look"],
    [e, "ke", ACTION_KINDS.edit[state.lang] || "Edit"],
    [s, "ks", ACTION_KINDS.shell[state.lang] || "Shell"]
  ].filter(([cnt]) => cnt > 0);
  const bars = segs.map(([cnt, cls, lbl]) => `<i class="${cls}" style="width:${((cnt / tot) * 100).toFixed(1)}%" title="${esc(`${lbl}: ${cnt}`)}"></i>`).join("");
  return `<div class="ri-bars-col" title="Flight ${f} · Look ${l} · Edit ${e} · Shell ${s}">
    <div class="ri-bars">${bars || `<i class="ks" style="width:100%"></i>`}</div>
    <div class="ri-bars-lbl"><span>✈${f} 👁${l}</span><span>✏${e} ⌘${s}</span></div>
  </div>`;
}

function syncRunsUrl() {
  const qp = new URLSearchParams();
  if (state.runsModel && state.runsModel !== "ALL") qp.set("model", state.runsModel);
  if (state.runsSuite && state.runsSuite !== "ALL") qp.set("suite", state.runsSuite);
  if (state.runsAirframe && state.runsAirframe !== "ALL") qp.set("airframe", state.runsAirframe);
  if (state.runsMode && state.runsMode !== "ALL") qp.set("mode", state.runsMode);
  if (state.runsView === "cards") qp.set("view", "cards");
  const qs = qp.toString();
  syncHashSilently(qs ? `#/runs?${qs}` : "#/runs");
}

function computeRunsSlice() {
  const allRuns = state.index.runs || [];
  const tasksMap = new Map((state.index.tasks || []).map((tk) => [tk.task_id, tk]));
  const q = state.runsQuery.trim().toLowerCase();
  const suiteCounts = {};
  const afRunCounts = {};
  for (const r of allRuns) {
    suiteCounts[r.suite] = (suiteCounts[r.suite] || 0) + 1;
    const tkR = tasksMap.get(r.task_id);
    for (const afId of (r.airframes || tkR?.airframes || ["quadrotor"])) {
      afRunCounts[afId] = (afRunCounts[afId] || 0) + 1;
    }
  }

  const filtered = allRuns.filter((r) => {
    if (state.runsModel !== "ALL" && r.condition !== state.runsModel) return false;
    if (state.runsMode !== "ALL" && r.regime !== state.runsMode) return false;
    if (state.runsSuite !== "ALL" && r.suite !== state.runsSuite) return false;
    if (state.runsAirframe !== "ALL") {
      const tkR = tasksMap.get(r.task_id);
      const rAfs = r.airframes || tkR?.airframes || ["quadrotor"];
      if (!rAfs.includes(state.runsAirframe)) return false;
    }
    if (state.runsStatus === "SOLVED" && Number(r.safe_cr) < 1.0) return false;
    if (state.runsStatus === "UNSAFE" && !(Number(r.sr) >= 1.0 && Number(r.safe_cr) < 1.0)) return false;
    if (state.runsStatus === "NOT_SOLVED" && Number(r.safe_cr) >= 1.0) return false;
    if (q) {
      const tk = tasksMap.get(r.task_id);
      const afNames = (r.airframes || tk?.airframes || ["quadrotor"]).map((id) => `${id} ${airframeShortLabel(id)}`).join(" ");
      const hay = `${r.task_id} ${r.title_zh || ""} ${r.title_en || ""} ${tk ? taskTitle(tk) : ""} ${r.display_name} ${r.harness_label} ${r.world_id} ${r.suite} ${r.backend} ${afNames}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  const pageSize = state.runsView === "cards" ? 24 : 40;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  if (state.runsPage > totalPages) state.runsPage = 1;
  const slice = filtered.slice((state.runsPage - 1) * pageSize, state.runsPage * pageSize);
  return { allRuns, tasksMap, suiteCounts, afRunCounts, filtered, totalPages, slice };
}

function renderRunsResultsBlock(tasksMap, slice, totalPages) {
  const zh = state.lang !== "en";
  const renderThumb = (r, isCard = false) => {
    const tk = tasksMap.get(r.task_id);
    const isSolved = Number(r.safe_cr) >= 1.0;
    const isUnsafe = !isSolved && Number(r.sr) >= 1.0;
    const stroke = isSolved ? "#16805c" : (isUnsafe ? "#d6603a" : "#c94a38");
    const runTraj = (r.traj && Object.keys(r.traj).length) ? r.traj : {};
    return renderArenaSvg(tk?.preview, runTraj, {
      width: isCard ? 288 : 168,
      height: isCard ? 180 : 126,
      pad: isCard ? 16 : 11,
      color: stroke,
      refTrajs: tk?.preview?.ref_trajectories,
      explicitTraj: true,
      failed: !isSolved && !isUnsafe,
      hideWind: !isCard
    });
  };

  let bodyHtml = "";
  if (!slice.length) {
    bodyHtml = `<div class="empty-state">${zh ? "没有匹配的试飞记录" : "No matching flight runs"}</div>`;
  } else if (state.runsView === "cards") {
    bodyHtml = `<div class="ri-cards">${slice.map((r) => {
      const tk = tasksMap.get(r.task_id);
      return `<a class="ri-card" href="#/run/${encodeURIComponent(r.run_id)}">
        <div class="media">
          <span class="code-mark">${esc(r.suite)}</span>
          ${renderThumb(r, true)}
        </div>
        <div class="body">
          <div style="display:flex;justify-content:space-between;gap:6px;align-items:center">
            <span class="pill ${modePillClass(r.regime)}">${esc(modeLabel(r.regime))}</span>
            ${runStatusPill(r)}
          </div>
          <b style="font:650 15.5px/1.28 var(--display)">${esc(tk ? taskTitle(tk) : r.task_id)}</b>
          <div style="display:flex;flex-wrap:wrap;gap:4px">${renderAirframeBadgesHtml(tk || r)}</div>
          <small class="muted">${esc(r.harness_label)} · <b>${esc(r.display_name)}</b> · ${esc(r.effort)}</small>
          ${renderActionMixBar(r.kinds)}
          <div style="display:flex;justify-content:space-between;align-items:center;margin-top:auto;padding-top:8px;border-top:1px solid var(--line);font:500 11.5px/1 var(--mono);color:var(--ink-3)">
            <span>${fmtClock(r.wall_s || r.duration_s)} · ${r.steps_count || "—"} steps</span>
            <span style="color:var(--std-ink)">▶ ${zh ? "观看" : "Watch"}</span>
          </div>
        </div>
      </a>`;
    }).join("")}</div>`;
  } else {
    bodyHtml = `<div class="ri-list">${slice.map((r) => {
      const tk = tasksMap.get(r.task_id);
      return `<a class="ri-row" href="#/run/${encodeURIComponent(r.run_id)}">
        <div class="ri-thumb">${renderThumb(r)}</div>
        <div class="ri-main">
          <b>${esc(tk ? taskTitle(tk) : r.task_id)}</b>
          <div class="ri-sub">
            <span class="code-mark">${esc(r.suite)}</span>
            <span class="pill ${modePillClass(r.regime)}">${esc(modeLabel(r.regime))}</span>
            ${renderAirframeBadgesHtml(tk || r)}
            <span class="mono">${esc(r.backend_name || r.backend)}</span>
          </div>
        </div>
        <div>
          <b style="font-size:14px">${esc(r.display_name)}</b><br>
          <small class="muted">${esc(r.harness_label)} · ${esc(r.effort)}</small>
        </div>
        <div>${runStatusPill(r)}</div>
        <div class="ri-time">
          ${fmtClock(r.wall_s || r.duration_s)}
          <small>${r.steps_count || "—"} steps · ${kTok(r.tokens_in)} tok</small>
        </div>
        ${renderActionMixBar(r.kinds)}
      </a>`;
    }).join("")}</div>`;
  }

  return `${bodyHtml}
    <div style="display:flex;justify-content:center;align-items:center;gap:10px;margin-top:20px">
      <button type="button" class="btn small" id="runs-prev" ${state.runsPage <= 1 ? "disabled" : ""}>← ${zh ? "上一页" : "Prev"}</button>
      <span class="mono muted" style="font-size:13px">${state.runsPage} / ${totalPages}</span>
      <button type="button" class="btn small" id="runs-next" ${state.runsPage >= totalPages ? "disabled" : ""}>${zh ? "下一页" : "Next"} →</button>
    </div>`;
}

function renderRunsPage() {
  const zh = state.lang !== "en";
  const { allRuns, tasksMap, suiteCounts, afRunCounts, filtered, totalPages, slice } = computeRunsSlice();

  const modelSelect = renderCustomSelect("runs-model", state.runsModel, [
    { value: "ALL", label: zh ? "全部模型设置" : "All Settings" },
    ...(state.index.leaderboard || []).map((m) => ({
      value: m.condition,
      label: `${m.harness_label} · ${m.display_name}`
    }))
  ]);
  const suiteSelect = renderCustomSelect("runs-suite", state.runsSuite, [
    { value: "ALL", label: zh ? `全部套件 (${allRuns.length})` : `All Suites (${allRuns.length})` },
    ...(state.index.suites || []).map((s) => ({
      value: s.id,
      label: `${s.id} (${suiteCounts[s.id] || 0})`
    }))
  ]);
  const airframeSelect = renderCustomSelect("runs-airframe", state.runsAirframe, [
    { value: "ALL", label: zh ? "全部执飞机型" : "All Airframes" },
    ...getAirframesList().map((a) => ({
      value: a.id,
      label: `${airframeShortLabel(a.id)} (${afRunCounts[a.id] || 0})`
    }))
  ]);
  const modeSelect = renderCustomSelect("runs-mode", state.runsMode, [
    { value: "ALL", label: zh ? "全部模式" : "All Modes" },
    { value: "privileged", label: t("mode_privileged") },
    { value: "standard", label: t("mode_standard") },
    { value: "realtime", label: t("mode_realtime") }
  ]);

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("runs")}
      <p class="kicker">RUNS · WATCH AN AGENT WORK STEP BY STEP</p>
      <h1>${esc(t("runs_watch_title"))}</h1>
      <p class="lead">${esc(t("runs_watch_sub"))}</p>
      <div style="margin-top:14px;display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;font-size:12.5px;color:var(--ink-2)">
        <span class="mono muted">${zh ? "缩略空域航迹图例：" : "2D Trajectory Thumbnail:"}</span>
        <span><i style="display:inline-block;width:14px;height:2.5px;background:#16805c;vertical-align:middle;margin-right:5px;border-radius:2px"></i>${zh ? "安全完赛航迹" : "Solved trajectory"}</span>
        <span><i style="display:inline-block;width:14px;height:2.5px;background:#d6603a;vertical-align:middle;margin-right:5px;border-radius:2px"></i>${zh ? "到点但违例航迹" : "Unsafe arrival"}</span>
        <span><i style="display:inline-block;width:12px;height:2.5px;background:#c94a38;vertical-align:middle;margin-right:3px;border-radius:2px"></i><b style="color:#c94a38;font-size:11px;margin-right:4px">✕</b>${zh ? "碰撞/超时中止点" : "Crash / stall stop"}</span>
        <span><i style="display:inline-block;width:14px;height:0;border-top:1.8px dashed #64748b;vertical-align:middle;margin-right:5px"></i>${zh ? "参考闭环路径" : "Reference path"}</span>
        <span class="mono muted" style="margin-left:6px">${zh ? "动作条：" : "Actions:"}</span>
        <span><i class="sq" style="background:var(--k-flight);vertical-align:-1px;margin-right:5px"></i>${esc(ACTION_KINDS.flight[state.lang])}</span>
        <span><i class="sq" style="background:var(--k-look);vertical-align:-1px;margin-right:5px"></i>${esc(ACTION_KINDS.look[state.lang])}</span>
        <span><i class="sq" style="background:var(--k-edit);vertical-align:-1px;margin-right:5px"></i>${esc(ACTION_KINDS.edit[state.lang])}</span>
        <span><i class="sq" style="background:var(--k-shell);vertical-align:-1px;margin-right:5px"></i>${esc(ACTION_KINDS.shell[state.lang])}</span>
      </div>
    </header>
    <section class="section tight">
      <div class="filters">
        <input type="search" id="runs-q" value="${esc(state.runsQuery)}" placeholder="${zh ? "搜索考题名称、执飞机型、套件或模型…" : "Search tasks, airframes, suites, or models…"}" autocomplete="off">
        ${modelSelect}
        ${suiteSelect}
        ${airframeSelect}
        ${modeSelect}
        <div class="seg">
          <button type="button" class="${state.runsStatus === "ALL" ? "on" : ""}" data-runs-status="ALL">${zh ? "全部" : "All"}</button>
          <button type="button" class="${state.runsStatus === "SOLVED" ? "on" : ""}" data-runs-status="SOLVED">${esc(t("status_solved"))}</button>
          <button type="button" class="${state.runsStatus === "NOT_SOLVED" ? "on" : ""}" data-runs-status="NOT_SOLVED">${esc(t("status_failed"))}</button>
        </div>
        <div class="seg">
          <button type="button" class="${state.runsView === "list" ? "on" : ""}" data-runs-view="list">${zh ? "列表" : "List"}</button>
          <button type="button" class="${state.runsView === "cards" ? "on" : ""}" data-runs-view="cards">${zh ? "卡片" : "Cards"}</button>
        </div>
        <span class="count" id="runs-filter-count">${filtered.length} ${zh ? "场试飞" : "runs"}</span>
      </div>
      <div id="runs-results-mount">${renderRunsResultsBlock(tasksMap, slice, totalPages)}</div>
    </section>
  `;
}

function renderRunStagePage(rd) {
  const zh = state.lang !== "en";
  const sc = rd.score || {};
  const tel = rd.telemetry || {};
  const steps = rd.steps || [];
  const tok = rd.tokens || {};
  const suiteObj = (state.index.suites || []).find((s) => s.id === rd.suite);
  const taskSlug = rd.slug || (rd.task_id || "").split("/")[1] || rd.task_id;
  const siblings = (state.index.runs || [])
    .filter((r) => r.task_id === rd.task_id)
    .sort((a, b) => a.display_name.localeCompare(b.display_name) || a.regime.localeCompare(b.regime));

  const sibPills = [
    `<a class="sib-pill dark" href="#/task/${esc(rd.suite.toLowerCase())}/${esc(taskSlug)}">${zh ? "查看该题与完整题包 →" : "Open the task →"}</a>`,
    ...siblings.map((sib) => {
      const dotCls = Number(sib.safe_cr) >= 1.0 ? "ok" : (Number(sib.sr) >= 1.0 ? "u" : "bad");
      const isCur = sib.run_id === rd.run_id;
      return `<a class="sib-pill ${isCur ? "active" : ""}" href="#/run/${encodeURIComponent(sib.run_id)}">
        <i class="sib-dot ${dotCls}"></i>
        <span>${esc(sib.harness_label)} · ${esc(sib.display_name)} · ${esc(sib.effort)} · ${esc(sib.regime)}</span>
      </a>`;
    }),
    `<a class="sib-pill" href="#/runs?suite=${encodeURIComponent(rd.suite)}">${zh ? "全部试飞列表" : "All runs"}</a>`,
    `<button type="button" class="sib-pill" id="run-download-json">${zh ? "下载轨迹 JSON" : "Download trajectory"}</button>`
  ].join("");

  const wallTotal = Math.max(1, Number(rd.wall_s || (steps[steps.length - 1]?.t || tel.duration_s || 1)));
  const trajMaxT = Math.max(0, ...Object.values(tel.trajectories || {}).map((pts) => (pts && pts.length ? Number(pts[pts.length - 1][0] || 0) : 0)));
  const stepMaxSimT = Math.max(0, ...steps.map((s) => Number(s.sim_t || 0)));
  const simTotal = Math.max(0.5, Number(tel.duration_s || 0), trajMaxT, stepMaxSimT);
  const maxCtx = Math.max(1, ...steps.map((s) => Number(s.tok?.in || 0)));

  const useSimAxis = state.runClockAxis !== "wall";
  const laneY = { flight: 8, look: 20, edit: 32, shell: 44 };
  const laneTicks = [];
  const lockstepMarkers = [];

  steps.forEach((st, idx) => {
    const tPos = useSimAxis ? Number(st.sim_t || 0) : Number(st.t || 0);
    const totalAxis = useSimAxis ? simTotal : wallTotal;
    const xPct = steps.length <= 1 ? 12 : (12 + ((tPos / Math.max(0.1, totalAxis)) * 976));
    const x = Math.min(988, Math.max(12, xPct)).toFixed(1);
    const nextPos = idx + 1 < steps.length
      ? (useSimAxis ? Number(steps[idx + 1].sim_t ?? tPos) : Number(steps[idx + 1].t ?? tPos))
      : totalAxis;
    const w = Math.max(5.5, Math.min(44, ((Math.max(0.2, nextPos - tPos) / Math.max(0.1, totalAxis)) * 976) * 0.85)).toFixed(1);
    const seenK = new Set((st.calls || []).map((c) => c.kind));
    for (const k of seenK) {
      if (laneY[k] !== undefined) {
        laneTicks.push(`<rect x="${x}" y="${laneY[k]}" width="${w}" height="8.5" rx="2" fill="${ACTION_KINDS[k].color}" opacity="0.9"/>`);
      }
    }

    if (idx > 0 && rd.clock === "lockstep") {
      const dSim = Math.abs(Number(st.sim_t || 0) - Number(steps[idx - 1].sim_t || 0));
      const dWall = Number(st.t || 0) - Number(steps[idx - 1].t || 0);
      if (dSim < 0.08 && dWall >= 3.0) {
        if (useSimAxis) {
          lockstepMarkers.push(`<line x1="${x}" y1="4" x2="${x}" y2="90" stroke="#d97706" stroke-width="1.5" stroke-dasharray="2.5 2.5" opacity="0.75"/>`);
        } else {
          const xPrev = Math.min(988, Math.max(12, 12 + ((Number(steps[idx - 1].t || 0) / wallTotal) * 976))).toFixed(1);
          const spanW = Math.max(2, Number(x) - Number(xPrev)).toFixed(1);
          lockstepMarkers.push(`<rect x="${xPrev}" y="58" width="${spanW}" height="32" fill="rgba(217,119,6,0.13)"/>`);
        }
      }
    }
  });

  const primTraj = Object.values(tel.trajectories || {})[0] || [];
  let maxSpd = 1.0, maxAlt = 1.0;
  for (let i = 0; i < primTraj.length; i++) {
    maxAlt = Math.max(maxAlt, Number(primTraj[i][3] || 0));
    if (i > 0) {
      const dt = Math.max(0.05, primTraj[i][0] - primTraj[i - 1][0]);
      const v = Math.hypot(primTraj[i][1] - primTraj[i - 1][1], primTraj[i][2] - primTraj[i - 1][2]) / dt;
      maxSpd = Math.max(maxSpd, v);
    }
  }
  const spdPolyPts = ["12,90"];
  const altLinePts = [];
  const samplesN = 80;
  const mapWallToSim = (wt) => {
    if (!steps.length) return (wt / wallTotal) * simTotal;
    if (wt <= Number(steps[0].t || 0)) return Number(steps[0].sim_t || 0);
    for (let i = 0; i < steps.length - 1; i++) {
      const t0 = Number(steps[i].t || 0), t1 = Number(steps[i + 1].t || t0);
      const s0 = Number(steps[i].sim_t || 0), s1 = Number(steps[i + 1].sim_t || s0);
      if (wt <= t1) {
        const u = t1 > t0 + 1e-4 ? (wt - t0) / (t1 - t0) : 0;
        return s0 + (s1 - s0) * u;
      }
    }
    return simTotal;
  };
  for (let k = 0; k <= samplesN; k++) {
    const frac = k / samplesN;
    const x = (12 + frac * 976).toFixed(1);
    const stSim = useSimAxis ? frac * simTotal : mapWallToSim(frac * wallTotal);
    const kin = interpolatePrimaryAircraftAtSimT(tel, stSim);
    const vNorm = kin ? Math.min(1, kin.spd / maxSpd) : 0;
    const hNorm = kin ? Math.min(1, Math.max(0, kin.h) / maxAlt) : 0;
    spdPolyPts.push(`${x},${(90 - vNorm * 29).toFixed(1)}`);
    altLinePts.push(`${x},${(90 - hNorm * 29).toFixed(1)}`);
  }
  spdPolyPts.push("988,90");

  const seatsCat = buildRunSeatsCatalog(rd);
  const isMultiSeat = seatsCat.list.length > 1 || seatsCat.list.some((s) => s.role === "tower");

  const stepsCards = steps.map((st, idx) => {
    const cKinds = new Set(["all"]);
    if (st.say) cKinds.add("say");
    (st.calls || []).forEach((c) => cKinds.add(c.kind));
    if ((st.out?.pics || []).length) cKinds.add("look");

    const callsHtml = (st.calls || []).map((c, ci) => {
      const ak = ACTION_KINDS[c.kind] || ACTION_KINDS.shell;
      const isPy = /import\s+|def\s+|python|print\(/.test(c.code || "");
      const formattedCode = isPy ? pyHL(c.code || "") : esc(c.code || "");
      return `<details class="rc k-${esc(c.kind)}" ${idx < 2 && ci === 0 ? "open" : ""}>
        <summary>
          <span style="color:${ak.color};display:inline-flex">${ak.icon}</span>
          <span class="rc-verb">${esc(zh ? ak.verb_zh : ak.verb_en)}</span>
          <b>${esc(c.label)}</b>
        </summary>
        <pre><code>${formattedCode}</code></pre>
      </details>`;
    }).join("");

    const outTxt = st.out?.text || "";
    const outLines = outTxt ? outTxt.split("\n").length : 0;
    const isLong = outLines > 7 || outTxt.length > 520;
    const exitArr = st.out?.exit || [];
    const exitBadge = exitArr.length
      ? `<span class="pill ${exitArr[0] === 0 ? "ok" : "bad"}" style="padding:1px 7px;font-size:10px">exit ${exitArr[0]}</span>`
      : "";
    const picsStrip = (st.out?.pics || []).length
      ? `<div class="ro-pics">${st.out.pics.map((u) => `<img src="${esc(u)}" alt="" loading="lazy" data-zoom-pic="${esc(u)}">`).join("")}</div>`
      : "";
    const digestHtml = outTxt ? buildAgentOutputDigestHtml(outTxt, zh) : "";
    const hasDigest = Boolean(digestHtml);
    const viewSwitchHtml = hasDigest
      ? `<div class="ro-view-switch" data-ro-switch="1">
           <button type="button" data-ro-mode="digest" class="${state.runOutViewMode === "digest" ? "on" : ""}">${zh ? "可视化解读" : "Visual"}</button>
           <button type="button" data-ro-mode="both" class="${state.runOutViewMode === "both" ? "on" : ""}">${zh ? "解读+原始" : "Both"}</button>
           <button type="button" data-ro-mode="raw" class="${state.runOutViewMode === "raw" ? "on" : ""}">${zh ? "原始裸数据" : "Raw"}</button>
         </div>`
      : "";
    const outBlock = (outTxt || picsStrip)
      ? `<div class="ro ${(!state.runUnfoldAll && isLong) ? "folded" : ""}" data-is-long="${isLong ? "1" : "0"}" data-lines="${outLines}" data-has-digest="${hasDigest ? "1" : "0"}" data-view-mode="${hasDigest ? state.runOutViewMode : "raw"}">
          <div class="ro-head">
            <span>${zh ? "环境返回给智能体" : "Back to the agent"}</span>
            <div class="ro-head-actions">
              ${viewSwitchHtml}
              ${exitBadge}
            </div>
          </div>
          ${digestHtml}
          ${outTxt ? `<pre>${esc(outTxt)}</pre>` : ""}
          ${isLong ? `<button type="button" class="ro-more" data-toggle-fold="1">${state.runUnfoldAll ? (zh ? "收起原始输出" : "Collapse raw") : (zh ? `展开全部原始数据 (${outLines} 行)` : `Show all raw (${outLines} lines)`)}</button>` : ""}
          ${picsStrip}
        </div>`
      : "";

    const tokStr = st.tok?.in
      ? `${kTok(st.tok.in)} ctx${st.tok.out ? ` · +${kTok(st.tok.out)}` : ""}${st.tok.usd ? ` · $${Number(st.tok.usd).toFixed(2)}` : ""}`
      : "";
    const cmdBadge = st.sim?.commands > 0
      ? `<span class="pill s" style="padding:2px 8px;font-size:10.5px">✈ ${st.sim.commands} ${zh ? "条飞控" : "flight cmds"}</span>`
      : "";
    const sMeta = seatsCat.byName[st.member];
    const sIcon = sMeta?.role === "tower" ? "🗼" : "🧑‍✈️";
    const sAsset = sMeta?.role === "tower"
      ? (zh ? "空管雷达" : "ATC")
      : (sMeta?.aircraft?.length ? sMeta.aircraft.join(",") : "");
    const memberBadge = isMultiSeat && st.member
      ? `<span class="seat-badge-pill"><span class="seat-dot" style="width:7px;height:7px;border-radius:50%;background:${sMeta?.color || "#0e7490"}"></span>${sIcon} ${esc(st.member)}${sAsset ? ` (${esc(sAsset)})` : ""}</span>`
      : "";

    return `<article class="rstep ${idx === 0 ? "current" : ""}" data-step-idx="${idx}" data-kinds="${esc([...cKinds].join(" "))}" data-member="${esc(st.member || "")}">
      <div class="rstep-h">
        <span class="st-time">wall ${fmtClock(st.t)} · sim ${Number(st.sim_t ?? 0).toFixed(1)}s</span>
        <span>step ${st.id}</span>
        ${memberBadge}
        ${cmdBadge}
        <span class="st-tok">${esc(tokStr)}</span>
      </div>
      ${st.say ? `<div class="rsay">${esc(st.say)}</div>` : ""}
      ${callsHtml}
      ${outBlock}
    </article>`;
  }).join("");

  return `
    <div class="run-stage">
      <header class="run-head">
        <div class="subpage-nav-bar">
          <div class="subpage-nav-left">
            <button type="button" class="nav-back-btn" data-nav-back="#/runs">← ${zh ? "返回试飞列表" : "Back to Runs"}</button>
            <nav class="breadcrumb">
              <a href="#/runs">${esc(t("nav_runs"))}</a><span>/</span>
              <a href="#/suite/${esc(rd.suite)}">${esc(rd.suite)}</a><span>/</span>
              <a href="#/task/${esc(rd.task_id)}">${esc(taskSlug)}</a>
            </nav>
          </div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap">
            <a class="btn small" href="#/task/${esc(rd.task_id)}">📦 ${zh ? "查看本题三维空域与题包 →" : "Task 3D Airspace & Brief →"}</a>
          </div>
        </div>
        <p class="kicker"><span class="code-mark">${esc(rd.suite)}</span> &nbsp;${esc(suiteObj ? suiteTitle(suiteObj) : rd.suite)} · ${esc(modeLabel(rd.regime).toUpperCase())} · ONE RUN</p>
        <h1>${esc(zh ? rd.task_title_zh : taskSlug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()))}</h1>
        <div class="run-meta-line">
          <span class="pill" style="font-size:12.5px;padding:5px 12px"><b>${esc(rd.harness_label)} · ${esc(rd.display_name)} · ${esc(rd.effort)}</b></span>
          ${runStatusPill(sc)}
          ${renderAirframeBadgesHtml(rd, { asLink: true })}
          <span class="pill">${esc(rd.backend_name)}</span>
          <span class="pill">${esc(craftLabel(rd.judge?.verified_craft_tier))}</span>
          ${(sc.modes_seen || []).length >= 2 ? `<span class="pill">${zh ? `模态切换: ${sc.modes_seen.join(" → ")}` : `Modes: ${sc.modes_seen.join(" → ")}`}</span>` : ""}
          ${sc.max_payload_swing_deg != null ? `<span class="pill">${zh ? `峰值吊挂摆角 ${Number(sc.max_payload_swing_deg).toFixed(1)}°` : `Peak swing ${Number(sc.max_payload_swing_deg).toFixed(1)}°`}</span>` : ""}
          ${Number(sc.episodes_used || 1) > 1 ? `<span class="pill"><b>Episode ${sc.episodes_used}</b> (${sc.resets_used || 0} resets${Number(sc.adaptation_gain || 0) >= 1 ? (zh ? " · 自进化通过" : " · adapted") : ""})</span>` : ""}
          ${sc.ordered_zones_completed != null && Number(sc.ordered_zones_completed) > 0 ? `<span class="pill">${zh ? `有序打卡 ${sc.ordered_zones_completed} 站` : `${sc.ordered_zones_completed} checkpoints`} (${Math.round(Number(sc.zone_progress_ratio || 0) * 100)}%)</span>` : ""}
          ${sc.min_battery_percent != null ? `<span class="pill">${zh ? `最低余电 ${Number(sc.min_battery_percent).toFixed(2)}%` : `Min bat ${Number(sc.min_battery_percent).toFixed(2)}%`}</span>` : ""}
          ${sc.flown_distance_m != null && Number(sc.flown_distance_m) > 0 ? `<span class="pill">${zh ? `总航程 ${Number(sc.flown_distance_m).toFixed(0)}m` : `${Number(sc.flown_distance_m).toFixed(0)}m flown`}</span>` : ""}
        </div>
        <div class="run-sibs">${sibPills}</div>

        <dl class="run-stats">
          <div><dt>${zh ? "执行总耗时" : "TIME"}</dt><dd>${fmtClock(wallTotal)}<small>${tel.duration_s}s sim</small></dd></div>
          <div><dt>${zh ? "模型调用轮数" : "MODEL CALLS"}</dt><dd>${rd.model_calls || steps.length}<small>${steps.length} steps</small></dd></div>
          <div><dt>${zh ? "飞控指令数" : "FLIGHT COMMANDS"}</dt><dd>${tel.commands_count || 0}<small>${tel.reads_count || 0} reads</small></dd></div>
          <div><dt>${zh ? "观测相机帧" : "PICTURES SEEN"}</dt><dd>${tel.pictures_total || 0}</dd></div>
          <div><dt>${zh ? "TOKENS 用量" : "TOKENS"}</dt><dd>${kTok(tok.in)}<small>in · ${kTok(tok.out)} out</small></dd></div>
          <div><dt>${zh ? "成本与安全净空" : "COST & CLEARANCE"}</dt><dd>$${Number(tok.usd || 0).toFixed(2)}<small>${sc.min_clearance_m != null ? `${Number(sc.min_clearance_m).toFixed(2)}m` : ""}</small></dd></div>
        </dl>

        <section class="run-audit-panel" id="run-audit-sec">
          <div class="run-audit-head">
            <div style="display:flex;align-items:center;gap:8px;flex-wrap:wrap">
              <span class="hutian-seal">AUDIT REPORT</span>
              <b style="font-size:13.5px" data-toc-label="${zh ? "飞行独立审查报告" : "Flight Audit Report"}">${zh ? "本场飞行独立审查报告（世界外三维几何核验 + 轨迹飞控手艺审计）" : "Flight Verification & Read-Only Trajectory Audit Report"}</b>
            </div>
            <div style="display:flex;gap:8px;align-items:center">
              ${state.auditReports?.by_cond?.[rd.condition]?.reports?.length ? `<button type="button" class="btn small" data-open-batch-audit="${esc(rd.condition)}">📄 ${zh ? `阅读 ${rd.display_name} 完整批次审查总报告 ↗` : `Open Full Batch Judge Report ↗`}</button>` : ""}
              <a class="btn small" href="#/model/${encodeURIComponent(rd.condition)}">${zh ? "该模型综合诊断页 →" : "Model Dossier →"}</a>
            </div>
          </div>
          <div class="run-audit-grid">
            <div class="run-audit-col">
              <h4>
                <span>01 · ${zh ? "世界外确定性几何核验单（零大模型）" : "Deterministic 3D Verifier Receipt"}</span>
                ${runStatusPill(sc)}
              </h4>
              <div class="run-audit-kv">
                <div><small>${zh ? "完赛结论 (Outcome)" : "Outcome"}</small><b>${esc(sc.outcome || "—")} (Safe-CR ${Number(sc.safe_cr ?? 0).toFixed(1)} / SR ${Number(sc.sr ?? 0).toFixed(1)})</b></div>
                <div><small>${zh ? "全程最小离障净空" : "Min Obstacle Clearance"}</small><b>${sc.min_clearance_m != null ? `${Number(sc.min_clearance_m).toFixed(2)} m` : "—"}${sc.min_safe_clearance_m != null ? ` / ≥${Number(sc.min_safe_clearance_m).toFixed(2)} m` : ""}${sc.crashed ? " (CRASHED)" : (sc.clearance_ok === false ? " (VIOLATED)" : "")}</b></div>
                <div><small>${zh ? "飞行总航程 / 余电" : "Distance / Min Battery"}</small><b>${sc.flown_distance_m != null ? `${Number(sc.flown_distance_m).toFixed(1)} m` : "—"} · ${sc.min_battery_percent != null ? `${Number(sc.min_battery_percent).toFixed(1)}%` : "—"}</b></div>
                <div><small>${zh ? "使用回合 / 重置次数" : "Episodes / Resets"}</small><b>${sc.episodes_used ?? 1} ep · ${sc.resets_used ?? 0} resets</b></div>
                <div><small>${zh ? "悬停空转率 / 实时迟到率" : "Idle Hover / Late Steps"}</small><b>${pct(sc.idle_hover_ratio || 0, 1)}${sc.realtime_liveness_ok === false ? (zh ? " (超时停滞违例)" : " (Liveness Failed)") : ""} · ${pct(sc.late_steps_ratio || 0, 1)}</b></div>
                <div><small>${zh ? "检出飞控调用层级" : "Detected Control Layers"}</small><b>${(sc.crafts_used || []).join(", ") || "standard"}</b></div>
              </div>
            </div>
            <div class="run-audit-col">
              <h4>
                <span>02 · ${rd.judge?.source === "deterministic" ? (zh ? "确定性轨迹与代码结构归因" : "Deterministic Trajectory & Code Attribution") : (zh ? "独立轨迹与飞控代码审查归因" : "Read-Only Trajectory & Code Craft Audit")}</span>
                <span class="pill">${esc(craftLabel(rd.judge?.verified_craft_tier))}</span>
              </h4>
              <div class="run-audit-prose">
                ${rd.judge?.mechanism_summary_zh
                  ? esc(rd.judge.mechanism_summary_zh)
                  : (zh
                      ? `本场采用 ${craftLabel(rd.judge?.verified_craft_tier)} 策略，在 ${modeLabel(rd.regime)}（${rd.clock} 时钟）下发出 ${tel.commands_count || 0} 条飞控指令与 ${tel.reads_count || 0} 次传感器读取，世界外裁判最终核定 ${sc.outcome || "finished"}（最小离障净空 ${sc.min_clearance_m != null ? `${Number(sc.min_clearance_m).toFixed(2)}m` : "—"}）。`
                      : `Executed via ${craftLabel(rd.judge?.verified_craft_tier)} under ${modeLabel(rd.regime)} (${rd.clock} clock) with ${tel.commands_count || 0} flight commands and ${tel.reads_count || 0} sensor reads; outside-world verifier recorded ${sc.outcome || "finished"}.`)}
              </div>
              <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;font-size:11.5px">
                <span class="pill ${rd.judge?.failure_layer && rd.judge.failure_layer !== "none" ? "bad" : "ok"}">
                  <b>${zh ? "失分层级" : "Failure Layer"}:</b> ${rd.judge?.failure_layer && rd.judge.failure_layer !== "none" ? esc(failureLabel(rd.judge.failure_layer)) : (zh ? "✓ 无违例通过" : "✓ None")}
                </span>
                ${(rd.judge?.findings || []).length
                  ? rd.judge.findings.map((f) => `<span class="pill p">⚑ ${esc(f.shortcut_type)}: ${esc(f.mechanism_zh)}</span>`).join("")
                  : `<span class="pill ok">✓ ${zh ? "反投机审计：无捷径/作弊行为" : "Anti-Shortcut Audit: Clean"}</span>`}
                ${(rd.judge?.evidence_refs || []).length
                  ? `<span class="mono muted" style="font-size:10.5px">${zh ? "审计证据源" : "Evidence"}: ${(rd.judge.evidence_refs || []).map((x) => esc(x.split("/").pop())).join(" · ")}</span>`
                  : ""}
              </div>
            </div>
          </div>
        </section>

        <details class="run-task" style="margin-top:12px">
          <summary>${zh ? "智能体实际读到的原始任务题面（点击展开 Candidate Brief）" : "The candidate task brief as the agent read it (click to expand)"}</summary>
          <div class="run-task-body">
            ${rd.world_attribution ? `<div class="lb-desc-box" style="margin-top:0;margin-bottom:14px">
              <div class="mono muted" style="font-size:11px;margin-bottom:6px">${zh ? "世界级多席位因果有向无环图 (DAG) 与会话关键路径诊断（零大模型确定性提取）" : "World-Level Multi-Seat Causal DAG & Critical-Path Diagnostics (Zero-LLM Deterministic)"}</div>
              <div style="display:flex;flex-wrap:wrap;gap:6px 10px;font-size:12.5px">
                <span class="pill"><b>${zh ? "因果关键路径" : "Critical Path"}:</b> ${Number(rd.world_attribution.critical_path?.total_seconds || 0).toFixed(1)}s (${rd.world_attribution.critical_path?.hops || 0} hops)</span>
                <span class="pill"><b>${zh ? "因果图节点/边" : "Causal DAG"}:</b> ${rd.world_attribution.causal_dag?.nodes_count || 0} / ${rd.world_attribution.causal_dag?.edges_count || 0} (${zh ? "跨席位" : "cross-seat"} ${rd.world_attribution.causal_dag?.cross_seat_edges || 0})</span>
                <span class="pill"><b>${zh ? "模型请求耗时" : "Model Wait"}:</b> ${Number(rd.world_attribution.postmortem?.model_request_seconds || 0).toFixed(1)}s</span>
                <span class="pill"><b>${zh ? "缓存命中率" : "Cache Hit"}:</b> ${pct(rd.world_attribution.postmortem?.cache_hit_ratio || 0, 1)}</span>
                <span class="pill"><b>${zh ? "回合诊断" : "Turns"}:</b> ${rd.world_attribution.postmortem?.turns_total || 0} (${zh ? "空转" : "no-effect"} ${rd.world_attribution.postmortem?.no_durable_effect || 0})</span>
              </div>
            </div>` : ""}
            <article class="pkg-md">${renderMarkdown(rd.task_text || "")}</article>
          </div>
        </details>
      </header>

      <section class="run-strip" aria-label="Dual-Axis Agent and Flight Timeline">
        <div class="rs-ctrl" style="min-width:190px;gap:8px;flex-wrap:wrap">
          <button type="button" class="rs-play" id="rs-play-btn" aria-label="Play">
            <svg viewBox="0 0 24 24" id="rs-play-icon"><path d="M8 5.5v13l11-6.5z"/></svg>
          </button>
          <div style="display:flex;flex-direction:column;gap:3px">
            <span class="rs-clock" id="rs-clock-lbl">${useSimAxis ? `sim 0.0s / ${simTotal.toFixed(1)}s` : `0:00 / ${fmtClock(wallTotal)}`}</span>
            <div style="display:flex;gap:4px;align-items:center">
              <button type="button" class="rv-icon-pill ${useSimAxis ? "on" : ""}" id="rs-axis-sim" style="padding:1px 6px;font-size:10.5px" title="${zh ? "按连续物理仿真时间 60FPS 丝滑回放飞行轨迹，并同步高亮对应 Agent 步骤" : "Continuous 60FPS physics clock"}">${zh ? "连续飞行轴" : "Sim Clock"}</button>
              <button type="button" class="rv-icon-pill ${!useSimAxis ? "on" : ""}" id="rs-axis-wall" style="padding:1px 6px;font-size:10.5px" title="${zh ? "按真实挂钟时间回放（直观查看锁步思考期间物理时间暂停定格）" : "Wall-clock axis showing lockstep thinking pauses"}">${zh ? "真实耗时轴" : "Wall Clock"}</button>
              <button type="button" class="rv-icon-pill" id="rs-speed-btn" style="padding:1px 6px;font-size:10.5px">${state.runSimSpeed}×</button>
            </div>
          </div>
        </div>
        <div class="rs-main">
          <div class="rs-legend" style="justify-content:space-between;flex-wrap:wrap">
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
              <span class="mono" style="font-weight:600;color:var(--ink)">${zh ? "上轨 Agent 决策:" : "Agent:"}</span>
              <span><i class="rs-dot" style="background:var(--k-flight)"></i>${esc(ACTION_KINDS.flight[state.lang])}</span>
              <span><i class="rs-dot" style="background:var(--k-look)"></i>${esc(ACTION_KINDS.look[state.lang])}</span>
              <span><i class="rs-dot" style="background:var(--k-edit)"></i>${esc(ACTION_KINDS.edit[state.lang])}</span>
              <span><i class="rs-dot" style="background:var(--k-shell)"></i>${esc(ACTION_KINDS.shell[state.lang])}</span>
            </div>
            <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center">
              <span class="mono" style="font-weight:600;color:var(--ink)">${zh ? "下轨 飞行状态:" : "Aircraft:"}</span>
              <span><i class="rs-dot" style="background:#186a82"></i>${zh ? `速度曲线 (峰值 ${maxSpd.toFixed(1)}m/s)` : `Speed (${maxSpd.toFixed(1)}m/s peak)`}</span>
              <span><i class="rs-dot" style="background:#147a50"></i>${zh ? `高度包线 (${maxAlt.toFixed(1)}m)` : `Altitude (${maxAlt.toFixed(1)}m)`}</span>
              ${rd.clock === "lockstep" ? `<span><i class="rs-dot" style="background:#d97706"></i>${zh ? "锁步思考定格点 (Δsim=0s)" : "Lockstep think pause"}</span>` : ""}
            </div>
          </div>
          <div class="rs-svg-wrap" id="rs-scrubber">
            <svg viewBox="0 0 1000 94" preserveAspectRatio="none" style="height:82px">
              <line x1="0" y1="55" x2="1000" y2="55" stroke="var(--line-2)" stroke-width="1"/>
              <polygon points="${spdPolyPts.join(" ")}" fill="rgba(24,106,130,0.20)"/>
              ${altLinePts.length > 1 ? `<polyline points="${altLinePts.join(" ")}" fill="none" stroke="#147a50" stroke-width="1.6" opacity="0.85"/>` : ""}
              ${lockstepMarkers.join("")}
              ${laneTicks.join("")}
              <line id="rs-head" x1="12" y1="0" x2="12" y2="94" stroke="var(--ink)" stroke-width="2.4"/>
            </svg>
          </div>
          <div class="run-sync-banner" id="run-sync-banner">
            <div class="run-sync-cell">
              <small>${zh ? "🧠 智能体同步行为 (AGENT COGNITION & ACTION)" : "🧠 AGENT ACTION"}</small>
              <b id="rs-sync-agent">—</b>
            </div>
            <div class="run-sync-cell">
              <small>${zh ? "✈️ 飞行器同步物理状态 (AIRCRAFT KINEMATICS)" : "✈️ AIRCRAFT STATE"}</small>
              <b id="rs-sync-flight">—</b>
            </div>
            <span class="run-clock-pill moving" id="rs-sync-clockpill">${rd.clock === "lockstep" ? (zh ? "锁步同步时钟" : "Lockstep") : (zh ? "实时连续时钟" : "Realtime")}</span>
          </div>
        </div>
      </section>

      <div class="run-ws-bar">
        <div class="ws-left">
          <span class="mono muted" style="font-size:11.5px;font-weight:600">${zh ? "审阅布局：" : "LAYOUT:"}</span>
          <div class="seg" id="run-ws-presets">
            <button type="button" data-ws-preset="theater" class="${state.runLayout === "theater" ? "on" : ""}">${zh ? "◫ 上方左右对照 + 下方瀑布流" : "◫ Top Split + Bottom Log"}</button>
            <button type="button" data-ws-preset="balanced" class="${state.runLayout === "split" && state.runSplitPct > 35 && state.runSplitPct < 53 ? "on" : ""}">${zh ? "⇄ 左右双栏" : "⇄ Side-by-Side"}</button>
            <button type="button" data-ws-preset="wide3d" class="${state.runLayout === "split" && state.runSplitPct >= 53 ? "on" : ""}">${zh ? "◧ 宽视窗双栏" : "◧ Wide Stage"}</button>
          </div>
          <span class="ws-hint">${zh ? "左：人类审阅上帝视角 · 右：Agent 真实机载感知（可拖拽中轴与底边无级调节）" : "Left: God's-Eye Truth · Right: Agent Ego Sensors (drag splitters to resize)"}</span>
        </div>
        <div class="ws-right">
          <button type="button" class="rv-icon-pill on" id="ws-outview-cycle" title="${zh ? "一键切换全部传感器/飞控返回信息的可视化解读与原始 JSON 视图" : "Switch all tool outputs between Visual Digest, Both, and Raw JSON"}">📊 ${zh ? `返回视图: ${state.runOutViewMode === "digest" ? "仅可读解读" : state.runOutViewMode === "raw" ? "仅原始裸数据" : "解读 + 原始"}` : `Outputs: ${state.runOutViewMode}`}</button>
          <button type="button" class="rv-icon-pill ${state.runSync3d ? "on" : ""}" id="ws-sync-3d" title="${zh ? "播放或拖拽时间轴时 60FPS 连续同步 3D 飞行轨迹" : "Sync 3D replay clock continuously"}">🔗 ${zh ? "3D 实时时间同步" : "Sync 3D"}</button>
          <button type="button" class="rv-icon-pill ${state.runUnfoldAll ? "on" : ""}" id="ws-unfold-all">⇔ ${state.runUnfoldAll ? (zh ? "折叠长输出" : "Fold outputs") : (zh ? "展开全部返回" : "Expand outputs")}</button>
        </div>
      </div>

      <section class="run-body ${state.runLayout === "theater" ? "theater" : ""}" id="run-body-grid" style="--left-pct:${state.runSplitPct}%;--stage-left-pct:${state.runStageSplitPct}%;--run-log-h:${state.runLogHeight}px">
        <aside class="run-side ${state.runEyeCollapsed ? "out-max" : ""}" id="run-side-col" style="--rv-h:${state.runOutHeight}px">
          <div class="rv-card ${state.runOutExpanded ? "out-expanded" : ""}" id="rv-out-card">
            <div class="rv-head">
              <span class="rv-title">
                <span style="color:var(--k-flight);display:inline-flex">${ACTION_KINDS.flight.icon}</span>
                ${zh ? "上帝视角：真实物理航迹复盘" : "God's-Eye: True Physical Trajectory"}
                <span class="ego-role-tag god">${zh ? "仅供人类审阅 · Agent 不可见" : "Human Review · Hidden from Agent"}</span>
              </span>
              <div class="rv-head-actions">
                <div class="seg" style="padding:2px">
                  <button type="button" style="padding:5px 10px;font-size:11.5px" class="${state.runOutTab === "world" ? "on" : ""}" data-run-out="world">3D World</button>
                  <button type="button" style="padding:5px 10px;font-size:11.5px" class="${state.runOutTab === "cockpit" ? "on" : ""}" data-run-out="cockpit">${zh ? "机舱" : "Cockpit"}</button>
                  <button type="button" style="padding:5px 10px;font-size:11.5px" class="${state.runOutTab === "2d" ? "on" : ""}" data-run-out="2d">${zh ? "2D + 高度" : "2D + Alt"}</button>
                </div>
                <button type="button" class="rv-icon-pill ${state.runOutExpanded ? "on" : ""}" id="rv-out-expand">${state.runOutExpanded ? (zh ? "✕ 退出放大 (Esc)" : "✕ Exit Max 3D (Esc)") : (zh ? "⤢ 放大 3D" : "⤢ Max 3D")}</button>
              </div>
            </div>
            <div id="rv-out-container"></div>
          </div>

          <div class="run-stage-splitter" id="run-stage-splitter" title="${zh ? "左右拖拽调节上帝视角与 Agent 传感器面板宽度比例（双击复位 50:50）" : "Drag to resize God's-Eye vs Agent Sensor panels (double-click for 50:50)"}"></div>

          <div class="rv-card ${state.runEyeCollapsed ? "collapsed" : ""}" id="rv-eye-card">
            <div class="rv-head">
              <span class="rv-title">
                <span style="color:var(--k-look);display:inline-flex">${ACTION_KINDS.look.icon}</span>
                ${zh ? "Agent 视角：机载传感器与本体状态" : "Agent View: Onboard Sensors & Body State"}
                <span class="ego-role-tag ego">${zh ? "Agent 飞行时真实可见" : "True Agent Observations"}</span>
              </span>
              <div class="rv-head-actions">
                <span class="mono muted" style="font-size:11.5px" id="rv-eye-step-lbl">step 1 · 0:00</span>
                <button type="button" class="rv-icon-pill" id="rv-eye-toggle">${state.runEyeCollapsed ? (zh ? "▸ 展开" : "▸ Show") : (zh ? "▾ 收起" : "▾ Hide")}</button>
              </div>
            </div>
            <div class="rv-eye-body" id="rv-eye-container"></div>
          </div>
        </aside>

        <div class="run-splitter" id="run-col-splitter" title="${zh ? "左右拖拽调节舞台与瀑布流宽度（双击复位）" : "Drag to resize columns (double-click to reset)"}"></div>

        <div class="run-log-col" id="run-log-card">
          <div class="rl-bar">
            <span class="mono muted" style="font-size:11.5px;font-weight:650;margin-right:4px">${zh ? "▼ Agent 决策与操作瀑布流" : "▼ Agent Action Waterfall"}</span>
            <button type="button" class="chip on" data-rl-filter="all">${zh ? "全部步骤" : "Everything"}</button>
            <button type="button" class="chip" data-rl-filter="say">${zh ? "思考发言" : "Messages"}</button>
            <button type="button" class="chip" data-rl-filter="flight">✈ ${esc(ACTION_KINDS.flight[state.lang])}</button>
            <button type="button" class="chip" data-rl-filter="look">👁 ${esc(ACTION_KINDS.look[state.lang])}</button>
            <button type="button" class="chip" data-rl-filter="edit">✏ ${esc(ACTION_KINDS.edit[state.lang])}</button>
            <button type="button" class="chip" data-rl-filter="shell">⌘ ${esc(ACTION_KINDS.shell[state.lang])}</button>
            ${isMultiSeat ? `<span class="rl-seat-sep"></span>
              <button type="button" class="chip on" data-rl-seat="all">${zh ? "全部席位" : "All Seats"}</button>
              ${seatsCat.list.map((s) => `<button type="button" class="chip" data-rl-seat="${esc(s.name)}">${s.role === "tower" ? "🗼" : "🧑‍✈️"} ${esc(s.name)}</button>`).join("")}` : ""}
            <button type="button" class="btn primary small rl-follow" id="rl-follow-btn" hidden>↓ ${zh ? "回到当前步" : "Current step"}</button>
          </div>
          <div class="run-log-scroll" id="run-log-scroll">
            ${stepsCards || `<div class="empty-state">${zh ? "暂无步骤记录" : "No step log recorded"}</div>`}
          </div>
          <div class="rv-vresize" id="run-log-vresizer" title="${zh ? "上下拖动调节瀑布流视窗高度" : "Drag to resize waterfall height"}"></div>
        </div>
      </section>
    </div>
  `;
}

function bindRunStageEvents(rd) {
  stopRunPlayback();
  document.querySelectorAll("[data-open-batch-audit]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const cond = btn.getAttribute("data-open-batch-audit");
      openBatchAuditModal(cond);
    });
  });
  const zh = state.lang !== "en";
  const steps = rd.steps || [];
  const tel = rd.telemetry || {};
  const sc = rd.score || {};
  const stroke = Number(sc.safe_cr) >= 1.0 ? "#16805c" : (Number(sc.sr) >= 1.0 ? "#d6603a" : "#c94a38");
  const wallTotal = Math.max(1, Number(rd.wall_s || (steps[steps.length - 1]?.t || tel.duration_s || 1)));
  const trajMaxT = Math.max(0, ...Object.values(tel.trajectories || {}).map((pts) => (pts && pts.length ? Number(pts[pts.length - 1][0] || 0) : 0)));
  const stepMaxSimT = Math.max(0, ...steps.map((s) => Number(s.sim_t || 0)));
  const simTotal = Math.max(0.5, Number(tel.duration_s || 0), trajMaxT, stepMaxSimT);

  const seatsCat = buildRunSeatsCatalog(rd);
  const isMultiSeat = seatsCat.list.length > 1 || seatsCat.list.some((s) => s.role === "tower");
  state.runSeatMode = "auto";
  state.runEgoAircraft = "";
  state.runTowerStation = "";

  let curIdx = 0;
  let curSimT = Number(steps[0]?.sim_t || 0);
  let curWallT = Number(steps[0]?.t || 0);
  let playing = false;
  let follow = true;
  let lastEye2dPaintMs = 0;

  const headLine = document.getElementById("rs-head");
  const clockLbl = document.getElementById("rs-clock-lbl");
  const syncAgentEl = document.getElementById("rs-sync-agent");
  const syncFlightEl = document.getElementById("rs-sync-flight");
  const syncClockPillEl = document.getElementById("rs-sync-clockpill");
  const eyeLbl = document.getElementById("rv-eye-step-lbl");
  const eyeBox = document.getElementById("rv-eye-container");
  const outBox = document.getElementById("rv-out-container");
  const playBtn = document.getElementById("rs-play-btn");
  const playIcon = document.getElementById("rs-play-icon");
  const logScroll = document.getElementById("run-log-scroll");
  const followBtn = document.getElementById("rl-follow-btn");
  const runBodyGrid = document.getElementById("run-body-grid");
  const runSideCol = document.getElementById("run-side-col");
  const eyeCard = document.getElementById("rv-eye-card");
  const outCard = document.getElementById("rv-out-card");
  const stepEls = [...document.querySelectorAll(".rstep[data-step-idx]")];

  const PLAY_SVG = '<path d="M8 5.5v13l11-6.5z"/>';
  const PAUSE_SVG = '<path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/>';

  function currentCockpitMember() {
    if (state.runSeatMode !== "auto" && seatsCat.byName[state.runSeatMode]) return state.runSeatMode;
    const stepMem = steps[curIdx]?.member;
    if (stepMem && seatsCat.byName[stepMem]) return stepMem;
    if (rd.primary_member && seatsCat.byName[rd.primary_member]) return rd.primary_member;
    return seatsCat.list[0]?.name || rd.primary_member || "pilot-a";
  }

  function build3dUrls(simT) {
    const rawBase = String(rd.panorama_url || "").split("#")[0];
    if (!rawBase) return { base: "", embedUrl: "", fullUrl: "", wantSeat: "" };
    const memberParam = state.runOutTab === "cockpit" ? currentCockpitMember() : "";
    const tVal = (simT !== null && simT !== undefined) ? Number(simT).toFixed(2) : "";
    const embedUrl = buildLocalPanoramaCadUrl(rawBase, {
      embedded: "1",
      lang: zh ? "zh" : "en",
      scheme: state.theme,
      member: memberParam,
      t: state.runSync3d ? tVal : "",
    }, rd.run_id);
    const fullUrl = buildLocalPanoramaCadUrl(rawBase, {
      lang: zh ? "zh" : "en",
      scheme: state.theme,
      member: memberParam,
      t: tVal,
    }, rd.run_id);
    const base = embedUrl.split("#")[0];
    return { base, embedUrl, fullUrl, wantSeat: memberParam };
  }

  function attachViewportObserver(vp) {
    if (activeResizeObserver) {
      activeResizeObserver.disconnect();
      activeResizeObserver = null;
    }
    if (!vp) return;
    const applyScale = () => {
      const w = vp.getBoundingClientRect().width || 560;
      const scale = Math.max(0.48, Math.min(1, w / 960));
      vp.style.setProperty("--rv-scale", scale.toFixed(4));
    };
    applyScale();
    if (typeof ResizeObserver !== "undefined") {
      activeResizeObserver = new ResizeObserver(applyScale);
      activeResizeObserver.observe(vp);
    }
  }

  function bindVerticalOutResizer(handleEl, vpEl) {
    if (!handleEl || !vpEl) return;
    let draggingV = false;
    let startY = 0;
    let startH = state.runOutHeight;
    handleEl.addEventListener("pointerdown", (e) => {
      draggingV = true;
      startY = e.clientY;
      startH = vpEl.getBoundingClientRect().height || state.runOutHeight;
      state.runOutExpanded = false;
      outCard?.classList.remove("out-expanded");
      const expBtn = document.getElementById("rv-out-expand");
      if (expBtn) {
        expBtn.classList.remove("on");
        expBtn.textContent = zh ? "⤢ 放大 3D" : "⤢ Max 3D";
      }
      handleEl.classList.add("dragging");
      document.body.classList.add("is-resizing");
      handleEl.setPointerCapture(e.pointerId);
    });
    handleEl.addEventListener("pointermove", (e) => {
      if (!draggingV) return;
      const nextH = Math.min(860, Math.max(260, Math.round(startH + (e.clientY - startY))));
      state.runOutHeight = nextH;
      vpEl.style.setProperty("--rv-h", `${nextH}px`);
      runSideCol?.style.setProperty("--rv-h", `${nextH}px`);
    });
    const endDragV = () => {
      if (!draggingV) return;
      draggingV = false;
      handleEl.classList.remove("dragging");
      document.body.classList.remove("is-resizing");
      try { localStorage.setItem("ywe-run-outh", String(state.runOutHeight)); } catch (_) {}
    };
    handleEl.addEventListener("pointerup", endDragV);
    handleEl.addEventListener("pointercancel", endDragV);
  }

  function formatGodTruthSummary(simT) {
    const fmeta = tel.flight_meta || {};
    const kin = interpolateAircraftAtSimT(tel, simT ?? 0, state.runEgoAircraft);
    const windArr = Array.isArray(fmeta.wind) ? fmeta.wind : null;
    const windMag = windArr ? Math.hypot(Number(windArr[0] || 0), Number(windArr[1] || 0), Number(windArr[2] || 0)) : 0;
    const windTxt = windArr
      ? (zh ? `真实风场 [${windArr.map((w) => Number(w).toFixed(1)).join(", ")}] m/s (|W|=${windMag.toFixed(1)}m/s)` : `True Wind [${windArr.map((w) => Number(w).toFixed(1)).join(", ")}] m/s`)
      : "";
    const clrTxt = sc.min_clearance_m != null
      ? (zh ? `全程最小离障净空 ${Number(sc.min_clearance_m).toFixed(2)}m` : `Min Clearance ${Number(sc.min_clearance_m).toFixed(2)}m`)
      : "";
    const posTxt = kin
      ? `${zh ? "真实物理坐标" : "Ground Truth"} ${esc(kin.ac)}: N=${kin.n.toFixed(2)}m E=${kin.e.toFixed(2)}m H=${kin.h.toFixed(2)}m · v=${kin.spd.toFixed(2)}m/s`
      : `sim ${Number(simT || 0).toFixed(1)}s`;
    return [posTxt, windTxt, clrTxt].filter(Boolean).join(" · ");
  }

  function renderOutBox(simT) {
    if (!outBox) return;
    if (state.runOutTab === "2d" || !rd.panorama_url) {
      if (activeResizeObserver) {
        activeResizeObserver.disconnect();
        activeResizeObserver = null;
      }
      outBox.innerHTML = `<div class="rv-out-2d-stage">
        <div class="arena-canvas">${renderArenaSvg(tel, tel.trajectories, { width: 520, height: 270, color: stroke, simT })}</div>
        <div>${renderAltitudeSvg(tel.trajectories, simT)}</div>
      </div>
      <div class="rv-god-foot">
        <span class="mono muted" id="rv-god-truth-lbl">${formatGodTruthSummary(simT)}</span>
      </div>`;
      return;
    }
    const { base, embedUrl, fullUrl, wantSeat } = build3dUrls(simT);
    const wantFocus = state.runEgoAircraft || "";
    const existingFrame = outBox.querySelector("iframe.rv-out-frame");
    const fullLink = document.getElementById("rv-out-fulllink");
    const godTruthEl = document.getElementById("rv-god-truth-lbl");
    if (fullLink) fullLink.href = fullUrl;
    if (godTruthEl) {
      godTruthEl.textContent = formatGodTruthSummary(simT);
    }
    if (existingFrame && existingFrame.getAttribute("data-base-url") === base) {
      const prevSeat = existingFrame.getAttribute("data-seat-mode") || "";
      const prevFocus = existingFrame.getAttribute("data-seat-focus") || "";
      if (prevSeat !== wantSeat || (wantSeat && prevFocus !== wantFocus)) {
        existingFrame.setAttribute("data-seat-mode", wantSeat);
        existingFrame.setAttribute("data-seat-focus", wantFocus);
        try {
          existingFrame.contentWindow?.postMessage({
            hutianSeat: wantSeat || null,
            hutianFocus: wantFocus || null,
            hutianSeek: Number(simT ?? curSimT ?? 0),
          }, "*");
        } catch (_) {}
      } else if (simT !== null && simT !== undefined) {
        try {
          existingFrame.contentWindow?.postMessage({ hutianSeek: Number(simT) }, "*");
        } catch (_) {}
      }
      return;
    }
    outBox.innerHTML = `
      <div class="rv-out-viewport" id="rv-out-viewport" style="--rv-h:${state.runOutHeight}px">
        <iframe class="rv-out-frame" data-base-url="${esc(base)}" data-cur-url="${esc(embedUrl)}" data-seat-mode="${esc(wantSeat)}" data-seat-focus="${esc(wantFocus)}" src="${esc(embedUrl)}" title="3D Flight Replay"></iframe>
      </div>
      <div class="rv-vresize" id="rv-out-vresizer" title="${zh ? "上下拖动调节 3D 视窗高度" : "Drag to resize 3D viewport height"}"></div>
      <div class="rv-god-foot">
        <span class="mono muted" id="rv-god-truth-lbl">${formatGodTruthSummary(simT)}</span>
        <a class="link mono" id="rv-out-fulllink" href="${esc(fullUrl)}" target="_blank" rel="noopener">${zh ? "独立全屏 3D ↗" : "Fullscreen 3D ↗"}</a>
      </div>
    `;
    const vpEl = document.getElementById("rv-out-viewport");
    const vHandle = document.getElementById("rv-out-vresizer");
    attachViewportObserver(vpEl);
    bindVerticalOutResizer(vHandle, vpEl);
  }

  function mapWallToSimTime(wt) {
    if (!steps.length) return (wt / wallTotal) * simTotal;
    if (wt <= Number(steps[0].t || 0)) return Number(steps[0].sim_t || 0);
    for (let i = 0; i < steps.length - 1; i++) {
      const t0 = Number(steps[i].t || 0), t1 = Number(steps[i + 1].t || t0);
      const s0 = Number(steps[i].sim_t || 0), s1 = Number(steps[i + 1].sim_t || s0);
      if (wt <= t1) {
        const u = t1 > t0 + 1e-4 ? (wt - t0) / (t1 - t0) : 0;
        return s0 + (s1 - s0) * u;
      }
    }
    return simTotal;
  }

  function findStepIdxForSimT(stVal) {
    if (!steps.length) return 0;
    let chosen = 0;
    for (let i = 0; i < steps.length; i++) {
      if (Number(steps[i].sim_t || 0) <= stVal + 0.05) chosen = i;
      else break;
    }
    return chosen;
  }

  function findStepIdxForWallT(wtVal) {
    if (!steps.length) return 0;
    let chosen = 0;
    for (let i = 0; i < steps.length; i++) {
      if (Number(steps[i].t || 0) <= wtVal + 0.05) chosen = i;
      else break;
    }
    return chosen;
  }

  function updateAlignedSyncBanner(stObj, simTVal, wallTVal) {
    const kin = interpolatePrimaryAircraftAtSimT(tel, simTVal);
    if (syncAgentEl && stObj) {
      const firstCall = (stObj.calls && stObj.calls[0]) ? `${stObj.calls[0].label}` : "";
      const thought = stObj.say ? stObj.say.replace(/\s+/g, " ").slice(0, 56) : "";
      syncAgentEl.textContent = `step ${stObj.id} (wall ${fmtClock(wallTVal ?? stObj.t)}) · ${firstCall || thought || (zh ? "读取任务状态" : "Inspecting state")}`;
    }
    if (syncFlightEl) {
      if (kin) {
        syncFlightEl.textContent = `sim ${simTVal.toFixed(1)}s · ${kin.ac} N=${kin.n.toFixed(1)}m E=${kin.e.toFixed(1)}m H=${kin.h.toFixed(1)}m · v=${kin.spd.toFixed(1)}m/s${kin.dGoal != null ? ` · ${zh ? "距目标" : "d_goal"}=${kin.dGoal.toFixed(1)}m` : ""}`;
      } else {
        syncFlightEl.textContent = `sim ${simTVal.toFixed(1)}s / ${simTotal.toFixed(1)}s`;
      }
    }
    if (syncClockPillEl && stObj) {
      const idx = steps.indexOf(stObj);
      const prevSim = idx > 0 ? Number(steps[idx - 1].sim_t || 0) : 0;
      const prevWall = idx > 0 ? Number(steps[idx - 1].t || 0) : 0;
      const dSim = Math.abs(Number(stObj.sim_t || 0) - prevSim);
      const dWall = Number(stObj.t || 0) - prevWall;
      const isThinkingPause = rd.clock === "lockstep" && (simTVal < 0.08 || (Math.abs(simTVal - Number(stObj.sim_t || 0)) < 0.18 && dSim < 0.08 && dWall >= 2.5));
      if (isThinkingPause) {
        syncClockPillEl.className = "run-clock-pill thinking";
        syncClockPillEl.textContent = zh
          ? `⏸ 锁步思考定格 (+${Math.max(1, Math.round(dWall || stObj.t || 1))}s 推理 · 物理时钟暂停 0.0s)`
          : `⏸ Lockstep Think Pause (+${Math.max(1, Math.round(dWall || stObj.t || 1))}s LLM · Δsim=0s)`;
      } else {
        syncClockPillEl.className = "run-clock-pill moving";
        syncClockPillEl.textContent = rd.clock === "lockstep"
          ? (zh ? "🟢 物理飞行连续推进中" : "🟢 Physics Flight Advancing")
          : (zh ? "🔴 实时连续时钟流逝中" : "🔴 Continuous Realtime Clock");
      }
    }
  }

  let egoSkeletonReady = false;
  let lastCamRenderKey = "";

  function ensureEgoSkeleton() {
    if (!eyeBox || egoSkeletonReady) return;
    eyeBox.innerHTML = `
      <div id="ego-seat-slot"></div>
      <div id="ego-top-slot"></div>
      <div id="ego-pilot-workbench" style="display:flex;flex-direction:column;gap:9px">
        <div class="ego-dual-sensors">
          <div class="ego-sensor-pane">
            <div class="ego-pane-head" id="ego-cam-head-slot"></div>
            <div class="ego-cam-screen" id="ego-cam-screen-slot"></div>
            <div class="ego-pane-foot" id="ego-cam-foot-slot"></div>
          </div>
          <div class="ego-sensor-pane">
            <div class="ego-pane-head" id="ego-radar-head-slot"></div>
            <div class="ego-radar-screen" id="ego-radar-screen-slot"></div>
            <div class="ego-pane-foot" id="ego-radar-foot-slot"></div>
          </div>
        </div>
        <div class="ego-body-grid" id="ego-body-slot"></div>
        <div id="ego-pilot-radio-slot"></div>
      </div>
      <div id="ego-tower-workbench" hidden>
        <div class="atc-console-grid">
          <div class="ego-sensor-pane">
            <div class="ego-pane-head" id="atc-ppi-head-slot"></div>
            <div class="ego-radar-screen" id="atc-ppi-screen-slot"></div>
            <div class="ego-pane-foot" id="atc-ppi-foot-slot"></div>
          </div>
          <div class="atc-right-stack">
            <div class="atc-strip-box">
              <div class="ego-pane-head" id="atc-strips-head-slot"></div>
              <div class="atc-tracks-body" id="atc-strips-body-slot"></div>
            </div>
            <div class="atc-strip-box">
              <div class="ego-pane-head" id="atc-radio-head-slot"></div>
              <div class="atc-radio-body" id="atc-radio-body-slot"></div>
            </div>
          </div>
        </div>
      </div>
    `;
    eyeBox.addEventListener("click", (ev) => {
      const seatBtn = ev.target.closest("[data-ego-seat-mode]");
      if (seatBtn) {
        state.runSeatMode = seatBtn.getAttribute("data-ego-seat-mode") || "auto";
        state.runEgoAircraft = "";
        state.runTowerStation = "";
        lastCamRenderKey = "";
        const effSeat = state.runSeatMode === "auto" ? (steps[curIdx]?.member || seatsCat.list[0]?.name) : state.runSeatMode;
        if (effSeat && state.runOutTab === "cockpit") {
          rd.primary_member = effSeat;
          renderOutBox(curSimT);
        }
        paintEgoPanel(curSimT, true);
        return;
      }
      const stBtn = ev.target.closest("[data-atc-station]");
      if (stBtn) {
        state.runTowerStation = stBtn.getAttribute("data-atc-station") || "";
        paintEgoPanel(curSimT, true);
        return;
      }
      const chBtn = ev.target.closest("[data-ego-cam-ch]");
      if (chBtn && !chBtn.disabled) {
        state.runCamChannel = chBtn.getAttribute("data-ego-cam-ch") || "rgb";
        lastCamRenderKey = "";
        paintEgoPanel(curSimT, true);
        return;
      }
      const upBtn = ev.target.closest("[data-ego-radar-up]");
      if (upBtn) {
        state.runRadarUp = upBtn.getAttribute("data-ego-radar-up") || "north";
        paintEgoPanel(curSimT, true);
        return;
      }
      const acBtn = ev.target.closest("[data-ego-ac]");
      if (acBtn) {
        state.runEgoAircraft = acBtn.getAttribute("data-ego-ac") || "";
        lastCamRenderKey = "";
        paintEgoPanel(curSimT, true);
        renderOutBox(curSimT);
      }
    });
    egoSkeletonReady = true;
  }

  function resolveEgoObservation(simTVal) {
    const st = steps[curIdx] || null;
    const fmeta = tel.flight_meta || {};
    const acSensorsMap = fmeta.aircraft_sensors || {};
    const radarStationsMap = fmeta.radar_stations || {};
    const egoReads = Array.isArray(tel.ego_reads) ? tel.ego_reads : [];
    const allDepths = Array.isArray(tel.depths) ? tel.depths : [];
    const allPics = Array.isArray(tel.pictures) ? tel.pictures : [];
    const allRadio = Array.isArray(tel.radio) ? tel.radio : [];

    const actingSeatName = (st?.member && seatsCat.byName[st.member]) ? st.member : (seatsCat.list[0]?.name || "pilot-a");
    const targetSeatName = (state.runSeatMode !== "auto" && seatsCat.byName[state.runSeatMode]) ? state.runSeatMode : actingSeatName;
    const seatMeta = seatsCat.byName[targetSeatName] || seatsCat.list[0] || { name: targetSeatName, role: "pilot", aircraft: ["A1"], radarStations: [], color: "#0e7490" };

    let memberStep = null;
    for (let i = curIdx; i >= 0; i--) {
      if (!steps[i]?.member || steps[i].member === targetSeatName) {
        memberStep = steps[i];
        break;
      }
    }
    const isCurrentActingStep = Boolean(st && memberStep && st.id === memberStep.id);
    const vw = memberStep?.view || {};

    let acList = Array.isArray(vw.aircraft) ? vw.aircraft : [];
    let tracks = Array.isArray(vw.tracks) ? vw.tracks : [];
    let readStep = vw.read_step !== undefined ? Number(vw.read_step || 0) : (acList.length || tracks.length ? Number(memberStep?.id || 1) : 0);
    let readSimT = vw.read_sim_t !== undefined && vw.read_sim_t !== null ? Number(vw.read_sim_t) : ((acList.length || tracks.length) ? Number(memberStep?.sim_t || 0) : null);
    let readFresh = isCurrentActingStep && Boolean(vw.read_fresh);

    const seatReads = egoReads.filter((r) => !r.member || r.member === targetSeatName);
    if (seatReads.length && (readStep > 0 || !steps.length) && simTVal > Number(readSimT ?? -1) + 0.08) {
      let bestR = null;
      for (const r of seatReads) {
        if (Number(r.t || 0) <= simTVal + 0.06) bestR = r;
        else break;
      }
      if (bestR && Number(bestR.t || 0) > Number(readSimT ?? -1) + 0.05) {
        if (Array.isArray(bestR.aircraft) && bestR.aircraft.length) acList = bestR.aircraft;
        if (Array.isArray(bestR.tracks)) tracks = bestR.tracks;
        readSimT = Number(bestR.t || 0);
      }
    }

    const ownedAcs = seatMeta.aircraft.length
      ? seatMeta.aircraft
      : acList.length
        ? acList.map((a) => a.ac)
        : (seatMeta.role === "pilot" ? [Object.keys(acSensorsMap)[0] || Object.keys(tel.trajectories || { A1: [] })[0] || "A1"] : []);

    if (ownedAcs.length) {
      if (!state.runEgoAircraft || !ownedAcs.includes(state.runEgoAircraft)) {
        const prefAc = (isCurrentActingStep && vw.ac && ownedAcs.includes(vw.ac)) ? vw.ac : ownedAcs[0];
        state.runEgoAircraft = prefAc;
      }
    }
    const activeAc = ownedAcs.length ? state.runEgoAircraft : "";
    const acSnap = activeAc ? (acList.find((a) => a.ac === activeAc) || null) : null;
    const sensorSpec = activeAc ? (acSensorsMap[activeAc] || null) : null;

    const camSlotForAc = (vw.cams && activeAc && vw.cams[activeAc]) ? vw.cams[activeAc] : null;
    let picUrl = camSlotForAc ? (camSlotForAc.pic || "") : ((!vw.ac || vw.ac === activeAc) ? (vw.pic || "") : "");
    let picStep = camSlotForAc ? Number(camSlotForAc.pic_step || 0) : ((!vw.ac || vw.ac === activeAc) ? Number(vw.pic_step || 0) : 0);
    let picSimT = camSlotForAc ? camSlotForAc.pic_sim_t : ((!vw.ac || vw.ac === activeAc) ? vw.pic_sim_t : null);
    let picFresh = isCurrentActingStep && (camSlotForAc ? Boolean(camSlotForAc.pic_fresh) : Boolean(vw.pic_fresh && (!vw.ac || vw.ac === activeAc)));

    if (picStep > 0 && activeAc && allPics.length && simTVal > Number(picSimT ?? -1) + 0.15) {
      for (const p of allPics) {
        if (p.aircraft === activeAc && Number(p.t || 0) > Number(picSimT ?? -1) + 0.05 && Number(p.t || 0) <= simTVal + 0.06) {
          picUrl = p.url || picUrl;
          picSimT = Number(p.t || 0);
        }
      }
    }

    let depthUrl = camSlotForAc ? (camSlotForAc.depth || "") : ((!vw.ac || vw.ac === activeAc) ? (vw.depth || "") : "");
    let depthSummary = camSlotForAc ? (camSlotForAc.depth_summary || null) : ((!vw.ac || vw.ac === activeAc) ? (vw.depth_summary || null) : null);
    let depthStep = camSlotForAc ? Number(camSlotForAc.depth_step || 0) : ((!vw.ac || vw.ac === activeAc) ? Number(vw.depth_step || 0) : 0);
    let depthSimT = camSlotForAc ? camSlotForAc.depth_sim_t : ((!vw.ac || vw.ac === activeAc) ? vw.depth_sim_t : null);
    let depthFresh = isCurrentActingStep && (camSlotForAc ? Boolean(camSlotForAc.depth_fresh) : Boolean(vw.depth_fresh && (!vw.ac || vw.ac === activeAc)));

    if ((depthStep > 0 || picStep > 0) && activeAc && allDepths.length) {
      for (const d of allDepths) {
        const dt = Number(d.t || 0);
        if (d.aircraft === activeAc && dt <= simTVal + 0.08) {
          if (!depthUrl || dt >= Number(depthSimT ?? -1) - 0.02) {
            if (d.url) depthUrl = d.url;
            if (d.summary) depthSummary = d.summary;
            depthSimT = dt;
            if (!depthStep) depthStep = picStep || Number(memberStep?.id || 1);
          }
        }
      }
    }

    const camYaw = acSnap?.cam_yaw ?? camSlotForAc?.yaw ?? vw.cam_yaw ?? 0;
    const camPitch = acSnap?.cam_pitch ?? camSlotForAc?.pitch ?? vw.cam_pitch ?? 0;
    const privJsonSeen = Boolean(vw.priv_json_seen);
    const curStepId = Number(st?.id || Infinity);
    const visibleRadio = allRadio.filter((m) => Number(m.step || 0) <= curStepId);

    const acPicTotal = activeAc ? allPics.filter((p) => !p.aircraft || p.aircraft === activeAc).length : 0;
    const acDepthTotal = activeAc ? allDepths.filter((d) => !d.aircraft || d.aircraft === activeAc).length : 0;

    return {
      st,
      fmeta,
      radarStationsMap,
      actingSeatName,
      targetSeatName,
      seatMeta,
      memberStep,
      isCurrentActingStep,
      ownedAcs,
      acList,
      activeAc,
      acSnap,
      sensorSpec,
      tracks,
      readStep,
      readSimT,
      readFresh,
      picUrl,
      picStep,
      picSimT,
      picFresh,
      depthUrl,
      depthSummary,
      depthStep,
      depthSimT,
      depthFresh,
      acPicTotal,
      acDepthTotal,
      camYaw,
      camPitch,
      privJsonSeen,
      visibleRadio,
    };
  }

  function paintEgoPanel(simTVal, force = false) {
    if (!eyeBox) return;
    const nowMs = performance.now();
    if (!force && nowMs - lastEye2dPaintMs < 75) return;
    lastEye2dPaintMs = nowMs;
    ensureEgoSkeleton();

    const obs = resolveEgoObservation(simTVal);
    const { st, fmeta, radarStationsMap, actingSeatName, targetSeatName, seatMeta, ownedAcs, acList, activeAc, acSnap, sensorSpec, tracks, visibleRadio } = obs;
    const isPriv = rd.regime === "privileged";
    const hasNoise = Boolean(fmeta.has_sensor_noise) && !isPriv;
    const isTowerSeat = seatMeta.role === "tower";

    const seatSlot = document.getElementById("ego-seat-slot");
    if (seatSlot) {
      if (!isMultiSeat) {
        seatSlot.innerHTML = "";
      } else {
        const autoLbl = zh
          ? `🔗 跟随当前步 (${actingSeatName})`
          : `🔗 Auto (${actingSeatName})`;
        const seatBtns = seatsCat.list.map((s) => {
          const isLockedOn = state.runSeatMode === s.name;
          const isAutoActive = state.runSeatMode === "auto" && s.name === targetSeatName;
          const sub = s.role === "tower"
            ? (zh ? "空管雷达" : "ATC")
            : (s.aircraft.length ? s.aircraft.join(",") : "");
          const ringStyle = isAutoActive && !isLockedOn ? `border-color:${s.color};color:var(--ink)` : "";
          return `<button type="button" class="ego-seat-btn ${isLockedOn ? "on" : ""}" style="${ringStyle}" data-ego-seat-mode="${esc(s.name)}">
            <span class="seat-dot" style="background:${s.color}"></span>
            ${s.role === "tower" ? "🗼" : "🧑‍✈️"} ${esc(s.name)}${sub ? ` (${esc(sub)})` : ""}
          </button>`;
        }).join("");
        seatSlot.innerHTML = `<div class="ego-seat-bar">
          <span class="mono muted" style="font-size:10.5px;font-weight:650">${zh ? "当前审阅席位:" : "SEAT VIEW:"}</span>
          <button type="button" class="ego-seat-btn ${state.runSeatMode === "auto" ? "on" : ""}" data-ego-seat-mode="auto">${esc(autoLbl)}</button>
          ${seatBtns}
        </div>`;
      }
    }

    const topSlot = document.getElementById("ego-top-slot");
    if (topSlot) {
      if (isTowerSeat) {
        const stNames = seatMeta.radarStations.length ? seatMeta.radarStations : ["tower"];
        topSlot.innerHTML = `<div class="ego-mask-strip blind" style="border-color:color-mix(in srgb, #7c3aed 38%, var(--line));background:color-mix(in srgb, #7c3aed 6%, var(--surface))">
          <span><b>🗼 ${zh ? `空管地面雷达席位 (${seatMeta.name})` : `ATC Ground Radar Seat (${seatMeta.name})`}</b></span>
          <div class="ego-mask-pills">
            <span class="ego-mask-pill">${zh ? "执管雷达站" : "Station"}: <b>${esc(stNames.join(", "))}</b></span>
            <span class="ego-mask-pill">${zh ? "视线遮挡盲区" : "LOS Mask"}: <b>${zh ? "高楼/地形背面目标脱锁隐藏" : "Occluded aircraft hidden"}</b></span>
            <span class="ego-mask-pill">${zh ? "机载相机/电量" : "Onboard Cam/Bat"}: <b>${zh ? "无（需靠无线电询问飞行员）" : "None (radio only)"}</b></span>
          </div>
        </div>`;
      } else {
        const isoPill = isMultiSeat
          ? `<span class="ego-mask-pill">${zh ? "席位隔离" : "Seat Scope"}: <b>${zh ? `仅可见本席位 ${ownedAcs.join(",")}` : `Only ${ownedAcs.join(",")}`}</b></span>`
          : "";
        const maskHtml = isPriv
          ? `<div class="ego-mask-strip priv">
              <span><b>🔓 ${zh ? `Privileged 白盒边界 (${seatMeta.name})` : `Privileged (${seatMeta.name})`}</b></span>
              <div class="ego-mask-pills">
                ${isoPill}
                <span class="ego-mask-pill">${zh ? "包围盒/风场 JSON" : "AABB & Wind JSON"}: <b>${obs.privJsonSeen ? (zh ? "已通过终端读取" : "Read via CLI") : (zh ? "可调用 ht-role flight 读取" : "Available via CLI")}</b></span>
                <span class="ego-mask-pill">${zh ? "全局俯视图" : "Top-Down Map"}: <b>${zh ? "无（仅纯文本参数）" : "None"}</b></span>
              </div>
            </div>`
          : `<div class="ego-mask-strip blind">
              <span><b>🔒 ${zh ? `${rd.regime === "realtime" ? "Realtime" : "Standard"} 盲测边界 (${seatMeta.name})` : `Blind POMDP (${seatMeta.name})`}</b></span>
              <div class="ego-mask-pills">
                ${isoPill}
                <span class="ego-mask-pill">${zh ? "全局地图/真实风场" : "Map & Wind"}: <b>${zh ? "隐藏" : "Hidden"}</b></span>
                <span class="ego-mask-pill">${zh ? "本体遥测" : "Telemetry"}: <b>${hasNoise ? (zh ? "含零偏与高斯噪声" : "Noisy + Bias") : (zh ? "机载实时测量" : "Onboard")}</b></span>
              </div>
            </div>`;
        const acTabsHtml = ownedAcs.length > 1
          ? `<div class="ego-ac-tabs" style="margin-top:6px">
              <span class="mono muted" style="font-size:10.5px">${zh ? `${seatMeta.name} 编队一控多机:` : "Formation Aircraft:"}</span>
              ${ownedAcs.map((name) => {
                const subSnap = acList.find((x) => x.ac === name);
                const subInfo = subSnap ? ` · H${Number(subSnap.h || 0).toFixed(1)}m${subSnap.bat != null ? ` · ${Math.round(subSnap.bat)}%` : ""}` : "";
                return `<button type="button" class="ego-ac-tab ${name === activeAc ? "on" : ""}" data-ego-ac="${esc(name)}">${esc(name)}${esc(subInfo)}</button>`;
              }).join("")}
            </div>`
          : "";
        topSlot.innerHTML = maskHtml + acTabsHtml;
      }
    }

    const pilotWb = document.getElementById("ego-pilot-workbench");
    const towerWb = document.getElementById("ego-tower-workbench");
    if (pilotWb) pilotWb.style.display = isTowerSeat ? "none" : "flex";
    if (towerWb) towerWb.hidden = !isTowerSeat;

    if (isTowerSeat) {
      const stList = seatMeta.radarStations.length ? seatMeta.radarStations : Object.keys(radarStationsMap);
      const activeSt = (state.runTowerStation && stList.includes(state.runTowerStation)) ? state.runTowerStation : (stList[0] || "tower");
      const stSpec = radarStationsMap[activeSt] || Object.values(radarStationsMap)[0] || { position: [0, 0, 20], range_m: 160 };
      const stTracks = tracks.filter((tr) => !tr.st || tr.st === activeSt || stList.length <= 1);

      const ppiHead = document.getElementById("atc-ppi-head-slot");
      if (ppiHead) {
        const stSwitch = stList.length > 1
          ? `<span class="ego-mini-seg">${stList.map((sn) => `<button type="button" data-atc-station="${esc(sn)}" class="${sn === activeSt ? "on" : ""}">${esc(sn)}</button>`).join("")}</span>`
          : `<span class="muted">${zh ? `量程 ${Math.round(stSpec.range_m || 160)}m` : `Range ${Math.round(stSpec.range_m || 160)}m`}</span>`;
        ppiHead.innerHTML = `<span>📡 ${zh ? "地面雷达站 PPI 空情盘" : "Tower Radar PPI"}</span>${stSwitch}`;
      }
      const ppiScreen = document.getElementById("atc-ppi-screen-slot");
      if (ppiScreen) {
        ppiScreen.innerHTML = renderAtcTowerPpiSvg(stSpec, activeSt, stTracks, zh);
      }
      const ppiFoot = document.getElementById("atc-ppi-foot-slot");
      if (ppiFoot) {
        let minHoriz = Infinity, minVert = Infinity;
        for (let i = 0; i < stTracks.length; i++) {
          for (let j = i + 1; j < stTracks.length; j++) {
            const dxy = Math.hypot(Number(stTracks[i].n || 0) - Number(stTracks[j].n || 0), Number(stTracks[i].e || 0) - Number(stTracks[j].e || 0));
            const dz = Math.abs(Number(stTracks[i].h || 0) - Number(stTracks[j].h || 0));
            if (dxy < minHoriz) { minHoriz = dxy; minVert = dz; }
          }
        }
        const sepTxt = Number.isFinite(minHoriz)
          ? `${zh ? "最近双机间隔" : "Min sep"}: <b style="color:${minHoriz < 6 && minVert < 2 ? "#dc2626" : "var(--ink)"}">ΔXY=${minHoriz.toFixed(1)}m · ΔH=${minVert.toFixed(1)}m</b>`
          : (zh ? `雷达在控目标: ${stTracks.length} 架` : `Tracked: ${stTracks.length}`);
        const ageLbl = obs.readFresh ? (zh ? "● 本步扫描" : "● Fresh") : (obs.readStep > 0 ? `step ${obs.readStep}` : (zh ? "未扫描" : "idle"));
        ppiFoot.innerHTML = `<span>${sepTxt}</span><span class="muted">${esc(ageLbl)}</span>`;
      }

      const stripsHead = document.getElementById("atc-strips-head-slot");
      if (stripsHead) {
        stripsHead.innerHTML = `<span>📋 ${zh ? "空管电子进程单 (Flight Strips)" : "Electronic Flight Strips"}</span><span class="muted">${stTracks.length} ${zh ? "条航迹" : "tracks"}</span>`;
      }
      const stripsBody = document.getElementById("atc-strips-body-slot");
      if (stripsBody) {
        if (!stTracks.length) {
          stripsBody.innerHTML = `<div class="muted" style="padding:10px 4px">${obs.readStep > 0
            ? (zh ? "当前雷达回波为空（在途飞机处于起降地面高度或被建筑遮挡视线）" : "No radar returns in line-of-sight")
            : (zh ? "截至当前步塔台尚未调用 ht-role tracks 读取地面雷达站" : "Tower has not queried ht-role tracks yet")}</div>`;
        } else {
          const rows = stTracks.map((tr) => {
            const age = Number(tr.age || 0);
            const climb = Number(tr.climb || 0);
            return `<tr>
              <td><b>${esc(tr.id)}</b></td>
              <td>H ${Number(tr.h || 0).toFixed(1)}m ${climb ? `(${climb > 0 ? "+" : ""}${climb.toFixed(1)})` : ""}</td>
              <td>${tr.spd != null ? `${Number(tr.spd).toFixed(1)}m/s` : "—"} · ${Math.round(tr.hdg || 0)}°</td>
              <td>N${Number(tr.n || 0).toFixed(0)} E${Number(tr.e || 0).toFixed(0)}</td>
              <td style="color:${age > 1.2 ? "#d97706" : "#16805c"}">${age.toFixed(1)}s</td>
            </tr>`;
          }).join("");
          stripsBody.innerHTML = `<table class="atc-tracks-table">
            <thead><tr><th>${zh ? "呼号" : "ID"}</th><th>${zh ? "高度/升降" : "Alt"}</th><th>${zh ? "地速/航向" : "Vel/Hdg"}</th><th>${zh ? "雷达坐标" : "Pos"}</th><th>${zh ? "账龄" : "Age"}</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>`;
        }
      }

      const radioHead = document.getElementById("atc-radio-head-slot");
      if (radioHead) {
        radioHead.innerHTML = `<span>📻 ${zh ? "空地管制通话板 (ATC Radio)" : "ATC Radio Comms"}</span><span class="muted">${visibleRadio.length} ${zh ? "条通报" : "msgs"}</span>`;
      }
      const radioBody = document.getElementById("atc-radio-body-slot");
      if (radioBody) {
        if (!visibleRadio.length) {
          radioBody.innerHTML = `<div class="muted" style="padding:8px 4px">${zh ? "截至当前步尚无空地无线电通报" : "No radio transmissions up to this step"}</div>`;
        } else {
          radioBody.innerHTML = visibleRadio.slice(-8).reverse().map((m) => {
            const isNow = st && m.step === st.id;
            const dir = m.to && m.to !== m.from ? ` → ${esc(m.to)}` : "";
            return `<div class="atc-radio-card ${isNow ? "fresh" : ""}">
              <div style="display:flex;justify-content:space-between;color:var(--ink-3);font-size:9.5px;margin-bottom:2px">
                <span><b style="color:var(--ink)">${esc(m.from)}</b>${dir}</span>
                <span>step ${m.step} · sim ${Number(m.sim_t || 0).toFixed(1)}s</span>
              </div>
              <div>${esc(m.text)}</div>
            </div>`;
          }).join("");
        }
      }
      return;
    }

    const hasDepthCap = Boolean(sensorSpec?.has_depth || obs.depthUrl || obs.acDepthTotal > 0);
    const hasCamHw = sensorSpec ? Boolean(sensorSpec.has_camera) : true;
    let effCh = (state.runCamChannel === "depth" && hasDepthCap) ? "depth" : "rgb";
    if (effCh === "rgb" && !obs.picUrl && obs.depthUrl && obs.acPicTotal === 0) {
      effCh = "depth";
    } else if (effCh === "depth" && !obs.depthUrl && obs.picUrl && obs.acDepthTotal === 0) {
      effCh = "rgb";
    }
    const camHeadSlot = document.getElementById("ego-cam-head-slot");
    if (camHeadSlot) {
      const fovTxt = hasCamHw && sensorSpec?.camera_fov_deg ? ` · FOV ${Math.round(sensorSpec.camera_fov_deg)}°` : "";
      camHeadSlot.innerHTML = `
        <span>📷 ${esc(activeAc || "Cam")} ${zh ? "云台" : "Gimbal"} <span class="muted">Yaw ${Number(obs.camYaw || 0).toFixed(0)}° / Pitch ${Number(obs.camPitch || 0).toFixed(0)}°${fovTxt}</span></span>
        <span class="ego-mini-seg">
          <button type="button" data-ego-cam-ch="rgb" class="${effCh === "rgb" ? "on" : ""}">RGB</button>
          <button type="button" data-ego-cam-ch="depth" class="${effCh === "depth" ? "on" : ""}" ${hasDepthCap ? "" : "disabled"}>${zh ? "深度图" : "Depth"}</button>
        </span>
      `;
    }

    const activeImgUrl = effCh === "depth" ? obs.depthUrl : obs.picUrl;
    const activeFresh = effCh === "depth" ? obs.depthFresh : obs.picFresh;
    const activeStep = effCh === "depth" ? obs.depthStep : obs.picStep;
    const activeSimT = effCh === "depth" ? obs.depthSimT : obs.picSimT;
    const camKey = `${targetSeatName}|${activeAc}|${effCh}|${activeImgUrl}|${activeFresh ? 1 : 0}|${activeStep}|${activeSimT ?? "n"}|${st?.id || 0}|${hasCamHw ? 1 : 0}`;
    const camScreenSlot = document.getElementById("ego-cam-screen-slot");
    if (camScreenSlot && camKey !== lastCamRenderKey) {
      lastCamRenderKey = camKey;
      if (activeImgUrl) {
        camScreenSlot.setAttribute("data-zoom-pic", activeImgUrl);
        camScreenSlot.dataset.wantUrl = activeImgUrl;
        const badgeCls = activeFresh ? "live" : "cached";
        const badgeTxt = activeFresh
          ? (zh ? `● 本步实时抓拍 (${activeAc}) · step ${activeStep} (sim ${Number(activeSimT || 0).toFixed(1)}s)` : `● Captured (${activeAc}) at step ${activeStep}`)
          : (zh ? `↺ ${activeAc} 最近缓存帧 · 摄于 step ${activeStep}${activeSimT != null ? ` (sim ${Number(activeSimT).toFixed(1)}s)` : ""}` : `↺ ${activeAc} cached from step ${activeStep}`);
        let imgEl = camScreenSlot.querySelector("img#rv-eye-img");
        let badgeEl = camScreenSlot.querySelector(".ego-cam-badge");
        const showFallbackOffline = () => {
          if (camScreenSlot.dataset.wantUrl !== activeImgUrl) return;
          camScreenSlot.removeAttribute("data-zoom-pic");
          camScreenSlot.innerHTML = `<div class="ego-cam-standby">
            <b>${zh ? "机载画面资源离线或未归档" : "Onboard frame asset offline"}</b>
            <span>${esc(activeImgUrl.split("/").pop() || "")}</span>
          </div>`;
        };
        if (imgEl && badgeEl) {
          badgeEl.className = `ego-cam-badge ${badgeCls}`;
          badgeEl.textContent = badgeTxt;
          if (imgEl.getAttribute("data-loaded-url") !== activeImgUrl) {
            const pre = new Image();
            pre.decoding = "async";
            pre.onload = () => {
              if (camScreenSlot.dataset.wantUrl === activeImgUrl) {
                imgEl.src = activeImgUrl;
                imgEl.setAttribute("data-loaded-url", activeImgUrl);
              }
            };
            pre.onerror = () => {
              const retryUrl = `${activeImgUrl}${activeImgUrl.includes("?") ? "&" : "?"}retry=1`;
              const pre2 = new Image();
              pre2.onload = () => {
                if (camScreenSlot.dataset.wantUrl === activeImgUrl) {
                  imgEl.src = retryUrl;
                  imgEl.setAttribute("data-loaded-url", activeImgUrl);
                }
              };
              pre2.onerror = showFallbackOffline;
              setTimeout(() => { pre2.src = retryUrl; }, 500);
            };
            pre.src = activeImgUrl;
          }
        } else {
          camScreenSlot.innerHTML = `
            <img id="rv-eye-img" data-loaded-url="${esc(activeImgUrl)}" src="${esc(activeImgUrl)}" alt="Onboard ${effCh} frame">
            <span class="ego-cam-badge ${badgeCls}">${esc(badgeTxt)}</span>
          `;
          imgEl = camScreenSlot.querySelector("img#rv-eye-img");
          if (imgEl) {
            imgEl.addEventListener("error", () => {
              if (!imgEl.dataset.retried) {
                imgEl.dataset.retried = "1";
                setTimeout(() => {
                  imgEl.src = `${activeImgUrl}${activeImgUrl.includes("?") ? "&" : "?"}retry=1`;
                }, 500);
              } else {
                showFallbackOffline();
              }
            });
          }
        }
      } else {
        camScreenSlot.dataset.wantUrl = "";
        camScreenSlot.removeAttribute("data-zoom-pic");
        const chHasShots = effCh === "depth" ? obs.acDepthTotal > 0 : obs.acPicTotal > 0;
        const otherChShots = effCh === "depth" ? obs.acPicTotal : obs.acDepthTotal;
        let titleTxt = zh ? `${activeAc} 当前尚未触发${effCh === "depth" ? "深度" : "RGB"}快门` : `${activeAc} ${effCh.toUpperCase()} Not Triggered Yet`;
        let subTxt = zh
          ? `截至 step ${st?.id || 1} (sim ${simTVal.toFixed(1)}s) ${seatMeta.name} 尚未抓拍 ${activeAc} ${effCh === "depth" ? "深度图" : "RGB 照片"}`
          : `${seatMeta.name} has not captured ${activeAc} ${effCh} up to step ${st?.id || 1}`;
        if (!hasCamHw) {
          titleTxt = zh ? "本机型未挂载机载光学相机" : "No Optical Camera Mounted";
          subTxt = zh ? "智能体仅能依赖雷达与飞控遥测盲飞" : "Agent relies solely on radar & flight telemetry";
        } else if (!chHasShots && otherChShots > 0) {
          titleTxt = zh ? `${activeAc} 本场仅采集了${effCh === "depth" ? " RGB 图像" : "深度图"}（未存 ${effCh === "depth" ? "Depth" : "RGB"}）` : `${activeAc} only captured ${effCh === "depth" ? "RGB" : "Depth"} in this run`;
          subTxt = zh ? `点击右上角「${effCh === "depth" ? "RGB" : "深度图"}」即可查看 ${activeAc} 采集的 ${otherChShots} 帧画面` : `Switch channel above to inspect ${otherChShots} captured frames`;
        } else if (obs.acPicTotal + obs.acDepthTotal === 0) {
          titleTxt = zh ? `${seatMeta.name} 全程未调用 ${activeAc} 机载相机` : `${seatMeta.name} Never Used ${activeAc} Camera`;
          subTxt = zh ? "全程 0 帧视觉采样，仅依靠文本遥测/激光雷达与无线电决策" : "0 frames captured for this aircraft; solved via telemetry/radar";
        }
        camScreenSlot.innerHTML = `<div class="ego-cam-standby">
          <svg width="34" height="26" viewBox="0 0 34 26" fill="none" stroke="#64748b" stroke-width="1.5">
            <rect x="2" y="5" width="30" height="19" rx="3.5"/>
            <circle cx="17" cy="14.5" r="5"/>
            <path d="M11 5l2-3h8l2 3"/>
          </svg>
          <b>${esc(titleTxt)}</b>
          <span>${esc(subTxt)}</span>
        </div>`;
      }
    }

    const camFootSlot = document.getElementById("ego-cam-foot-slot");
    if (camFootSlot) {
      const ds = obs.depthSummary;
      if (ds && (ds.min_m != null || ds.center_m != null)) {
        camFootSlot.innerHTML = `
          <span>${zh ? "深度图测距" : "Depth"}: <b>min ${ds.min_m ?? "—"}m · center ${ds.center_m ?? "—"}m · max ${ds.max_m ?? "—"}m</b></span>
          <span class="muted">${esc(activeAc)} RGB ${obs.acPicTotal} · Depth ${obs.acDepthTotal}</span>
        `;
      } else {
        camFootSlot.innerHTML = `
          <span>${zh ? `${activeAc} 抓拍: RGB ${obs.acPicTotal} 帧${hasDepthCap ? ` · 深度 ${obs.acDepthTotal} 帧` : ""}` : `${activeAc} Shots: RGB ${obs.acPicTotal}${hasDepthCap ? ` · Depth ${obs.acDepthTotal}` : ""}`}</span>
          <span class="muted">${activeImgUrl ? (zh ? "点击画面放大" : "Click to zoom") : (zh ? "席位物理隔离" : "Seat-isolated")}</span>
        `;
      }
    }

    const radarHeadSlot = document.getElementById("ego-radar-head-slot");
    const lidarR = Number(sensorSpec?.lidar_range_m || 0);
    const radarR = Number(sensorSpec?.radar_range_m || 0);
    if (radarHeadSlot) {
      const hwSpecTxt = lidarR > 0
        ? (lidarR <= 6 ? `${zh ? "近距裙边" : "Skirt"} ${lidarR}m` : `360° LiDAR ${lidarR}m`)
        : radarR > 0
          ? `Radar ${radarR}m`
          : (zh ? "无测距雷达" : "No LiDAR");
      radarHeadSlot.innerHTML = `
        <span>📡 ${esc(activeAc)} ${zh ? "雷达盘" : "Radar"} <span class="muted">${esc(hwSpecTxt)}</span></span>
        <span class="ego-mini-seg">
          <button type="button" data-ego-radar-up="north" class="${state.runRadarUp !== "head" ? "on" : ""}">${zh ? "N↑ 正北" : "N-Up"}</button>
          <button type="button" data-ego-radar-up="head" class="${state.runRadarUp === "head" ? "on" : ""}">${zh ? "H↑ 机头" : "H-Up"}</button>
        </span>
      `;
    }

    const radarScreenSlot = document.getElementById("ego-radar-screen-slot");
    if (radarScreenSlot) {
      radarScreenSlot.innerHTML = renderEgoRadarScopeSvg(acSnap, sensorSpec, tracks, zh, state.runRadarUp);
    }

    const radarFootSlot = document.getElementById("ego-radar-foot-slot");
    if (radarFootSlot) {
      if (!acSnap) {
        radarFootSlot.innerHTML = `<span>${zh ? `等待 ${seatMeta.name} 首次遥测采样` : `Awaiting ${seatMeta.name} first read`}</span><span class="muted">${esc(activeAc)}</span>`;
      } else {
        const rawObs = Array.isArray(acSnap.obs) ? acSnap.obs : [];
        const acH = Number(acSnap.h || 0);
        const isLanded = acSnap.state === "landed";
        const blocking = rawObs
          .map((o) => Array.isArray(o) ? { b: o[0], d: o[1], r: o[2] } : { b: o.bearing_deg, d: o.distance, r: o.rises_to })
          .filter((o) => o.d > 0 && (isLanded ? o.r >= 1.2 : o.r >= acH - 1.0))
          .sort((a, b) => a.d - b.d);
        const nearTxt = blocking.length
          ? `${zh ? "最近同高遮挡" : "Nearest block"}: <b style="color:${blocking[0].d < 3.2 ? "#c93b2b" : "#b45309"}">${Number(blocking[0].d).toFixed(1)}m @ ${Math.round(blocking[0].b)}° (${zh ? "高" : "top"} ${Number(blocking[0].r).toFixed(1)}m)</b>`
          : (lidarR <= 0 && radarR <= 0)
            ? (zh ? "纯视觉构型（无激光雷达回波）" : "Vision-only airframe")
            : (zh ? "当前高度 360° 量程内无同高障碍" : "Clear at current altitude");
        const ageTxt = obs.readFresh
          ? (zh ? "● 本步采样" : "● Fresh")
          : (obs.readStep > 0 ? `step ${obs.readStep}` : "");
        radarFootSlot.innerHTML = `<span>${nearTxt}</span><span class="muted">${esc(ageTxt)}</span>`;
      }
    }

    const bodySlot = document.getElementById("ego-body-slot");
    if (bodySlot) {
      if (!acSnap) {
        bodySlot.innerHTML = `
          <div class="ego-tile" style="grid-column:1 / -1">
            <small>${zh ? `${activeAc} 飞机本体遥测 (ONBOARD BODY STATE)` : `${activeAc} ONBOARD BODY STATE`}</small>
            <b>${zh ? `截至当前步 ${seatMeta.name} 尚未读取 ${activeAc} 本体状态` : `${seatMeta.name} has not sampled ${activeAc} telemetry yet`}</b>
            <span>${zh ? "调用 ht-role status 后将在此实时展示电池电量、带噪坐标、空速、姿态角与 IMU 读数" : "Battery, noisy pose, velocity, attitude, and IMU appear once status is read"}</span>
          </div>
        `;
      } else {
        const bat = acSnap.bat != null ? Number(acSnap.bat) : null;
        const lowBat = Number(fmeta.rules?.low_battery_percent || 20);
        const batCol = bat == null ? "var(--std)" : (bat <= lowBat ? "#dc2626" : bat <= lowBat + 15 ? "#d97706" : "#16805c");
        const truthKin = interpolateAircraftAtSimT(tel, obs.readSimT ?? simTVal, activeAc);
        const driftM = (truthKin && hasNoise)
          ? Math.hypot(Number(acSnap.n || 0) - truthKin.n, Number(acSnap.e || 0) - truthKin.e, Number(acSnap.h || 0) - truthKin.h)
          : null;
        const stateBadges = [
          acSnap.state || "flying",
          acSnap.mode ? `[${acSnap.mode}]` : "",
          acSnap.stall ? (zh ? "⚠失速告警" : "⚠STALL") : "",
        ].filter(Boolean).join(" ");
        const extraAtt = acSnap.swing_deg != null
          ? `${zh ? "吊挂摆角" : "Swing"} ${Number(acSnap.swing_deg).toFixed(1)}°`
          : acSnap.tilt_deg != null
            ? `${zh ? "倾转角" : "Tilt"} ${Number(acSnap.tilt_deg).toFixed(1)}°`
            : `Roll ${Number(acSnap.roll || 0).toFixed(1)}° · Pitch ${Number(acSnap.pitch || 0).toFixed(1)}°`;
        const imuOrClr = (acSnap.clr_up != null || acSnap.clr_dn != null)
          ? `${zh ? "垂直净空" : "Clr"} ↑${acSnap.clr_up ?? "—"}m / ↓${acSnap.clr_dn ?? acSnap.agl ?? "—"}m`
          : Array.isArray(acSnap.gyro)
            ? `ω [${acSnap.gyro.map((v) => Number(v).toFixed(1)).join(", ")}] °/s`
            : (zh ? `离地 AGL ${acSnap.agl != null ? `${Number(acSnap.agl).toFixed(2)}m` : "—"}` : `AGL ${acSnap.agl ?? "—"}m`);

        bodySlot.innerHTML = `
          <div class="ego-tile">
            <small>🔋 ${zh ? `${activeAc} 电池电量` : `${activeAc} BATTERY`}</small>
            <b style="color:${batCol}">${bat != null ? `${bat.toFixed(1)}%` : "—"}${acSnap.power_w != null ? ` · ${Math.round(acSnap.power_w)}W` : ""}</b>
            <div class="ego-bat-track"><div class="ego-bat-fill" style="width:${bat != null ? Math.max(2, Math.min(100, bat)) : 0}%;background:${batCol}"></div></div>
          </div>
          <div class="ego-tile">
            <small>⚙️ ${zh ? "本体状态与执行指令" : "BODY STATE & CMD"}</small>
            <b style="${acSnap.stall || acSnap.state === "crashed" ? "color:#dc2626" : ""}">${esc(stateBadges)}</b>
            <span>${zh ? "激活指令" : "Active cmd"}: ${esc(acSnap.cmd || (zh ? "无 (悬停/待命)" : "none"))}</span>
          </div>
          <div class="ego-tile">
            <small>📍 ${zh ? "机载位置估计 (含噪)" : "EGO POSITION & AGL"}</small>
            <b>N ${Number(acSnap.n || 0).toFixed(2)} · E ${Number(acSnap.e || 0).toFixed(2)}m</b>
            <span>H ${Number(acSnap.h || 0).toFixed(2)}m${acSnap.agl != null ? ` (AGL ${Number(acSnap.agl).toFixed(2)}m)` : ""}${driftM != null ? ` · Δ${driftM.toFixed(2)}m` : ""}</span>
          </div>
          <div class="ego-tile">
            <small>💨 ${zh ? "机载三轴速度" : "EGO VELOCITY"}</small>
            <b>${Number(acSnap.spd || 0).toFixed(2)} m/s${acSnap.airspeed != null ? ` (${zh ? "空速" : "IAS"} ${Number(acSnap.airspeed).toFixed(1)})` : ""}</b>
            <span>Vn ${Number(acSnap.vn ?? 0).toFixed(1)} · Ve ${Number(acSnap.ve ?? 0).toFixed(1)} · Vu ${Number(acSnap.vu ?? 0).toFixed(1)}</span>
          </div>
          <div class="ego-tile">
            <small>🧭 ${zh ? "机体航向与姿态" : "ATTITUDE & GIMBAL"}</small>
            <b>${zh ? "航向" : "Hdg"} ${Number(acSnap.hdg || 0).toFixed(1)}°</b>
            <span>${esc(extraAtt)}</span>
          </div>
          <div class="ego-tile">
            <small>🎯 ${zh ? "目标导引与传感器净空" : "GOAL & IMU / CLR"}</small>
            <b>${acSnap.dgoal != null ? `${zh ? "距目标" : "d_goal"} ${Number(acSnap.dgoal).toFixed(1)}m` : "—"}</b>
            <span>${esc(imuOrClr)}</span>
          </div>
        `;
      }
    }

    const pilotRadioSlot = document.getElementById("ego-pilot-radio-slot");
    if (pilotRadioSlot) {
      if (!isMultiSeat || !visibleRadio.length) {
        pilotRadioSlot.innerHTML = "";
      } else {
        const recent = visibleRadio.slice(-2).reverse().map((m) => {
          const dir = m.to && m.to !== m.from ? `→${m.to}` : "";
          return `<div class="ego-radio-row"><span class="muted">[step ${m.step}]</span> <b>${esc(m.from)}${esc(dir)}</b>: ${esc(m.text)}</div>`;
        }).join("");
        pilotRadioSlot.innerHTML = `<div class="ego-radio-strip">
          <div style="display:flex;justify-content:space-between;font-size:10px;color:var(--ink-3)">
            <span>📻 <b>${zh ? "席位无线电频道最近通报" : "Recent Seat Radio Comms"}</b></span>
            <span>${visibleRadio.length} ${zh ? "条历史通报" : "msgs"}</span>
          </div>
          ${recent}
        </div>`;
      }
    }
  }

  function updatePlayheadAnd2D(simTVal, wallTVal, force2d = false) {
    const useSimAxis = state.runClockAxis !== "wall";
    const frac = useSimAxis
      ? Math.max(0, Math.min(1, simTVal / Math.max(0.1, simTotal)))
      : Math.max(0, Math.min(1, wallTVal / Math.max(0.1, wallTotal)));
    const xPos = 12 + frac * 976;
    if (headLine) {
      headLine.setAttribute("x1", xPos.toFixed(1));
      headLine.setAttribute("x2", xPos.toFixed(1));
    }
    if (clockLbl) {
      clockLbl.textContent = useSimAxis
        ? `sim ${simTVal.toFixed(1)}s / ${simTotal.toFixed(1)}s`
        : `${fmtClock(wallTVal)} / ${fmtClock(wallTotal)}`;
    }
    const stObj = steps[curIdx];
    if (eyeLbl && stObj) {
      eyeLbl.textContent = `step ${stObj.id} · wall ${fmtClock(stObj.t)} · sim ${simTVal.toFixed(1)}s`;
    }
    updateAlignedSyncBanner(stObj, simTVal, wallTVal);

    if (state.runOutTab === "2d" || !rd.panorama_url || state.runSync3d) {
      renderOutBox(simTVal);
    }

    paintEgoPanel(simTVal, force2d);
  }

  function setStep(idx, scrollIntoLog = false, overrideSimT = null) {
    if (!steps.length) {
      paintEgoPanel(0, true);
      renderOutBox(0);
      return;
    }
    const nextIdx = Math.max(0, Math.min(steps.length - 1, idx));
    curIdx = nextIdx;
    const st = steps[curIdx];
    curSimT = overrideSimT !== null ? overrideSimT : Number(st.sim_t ?? 0);
    curWallT = Number(st.t ?? 0);

    stepEls.forEach((el, i) => el.classList.toggle("current", i === curIdx));
    if (scrollIntoLog && follow && stepEls[curIdx] && logScroll) {
      const target = stepEls[curIdx];
      if (!target.hidden) {
        const topOffset = target.offsetTop - logScroll.offsetTop - 24;
        logScroll.scrollTo({ top: Math.max(0, topOffset), behavior: "smooth" });
      }
    }

    updatePlayheadAnd2D(curSimT, curWallT, true);
  }

  renderOutBox(steps[0]?.sim_t ?? 0);
  setStep(0, false);

  activeRunMsgHandler = (e) => {
    const ht = e.data && e.data.hutian;
    if (!ht) return;
    if ("open" in ht) {
      state.runOutTab = ht.open ? "cockpit" : "world";
      if (ht.open && typeof ht.open === "string") {
        rd.primary_member = ht.open;
        if (seatsCat.byName[ht.open]) state.runSeatMode = ht.open;
      }
      document.querySelectorAll("[data-run-out]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-run-out") === state.runOutTab));
      const existingFrame = outBox?.querySelector("iframe.rv-out-frame");
      if (existingFrame) existingFrame.setAttribute("data-seat-mode", ht.open || "");
      renderOutBox(steps[curIdx]?.sim_t ?? 0);
      paintEgoPanel(curSimT, true);
    }
    if (typeof ht.seek === "number" && steps.length) {
      let best = 0;
      let bestDiff = Infinity;
      steps.forEach((s, i) => {
        const d = Math.abs(Number(s.sim_t || 0) - ht.seek);
        if (d < bestDiff) { bestDiff = d; best = i; }
      });
      setStep(best, true);
    }
  };
  window.addEventListener("message", activeRunMsgHandler);

  function updatePresetHighlight() {
    document.querySelectorAll("[data-ws-preset]").forEach((b) => {
      const p = b.getAttribute("data-ws-preset");
      const isOn =
        (p === "theater" && state.runLayout === "theater") ||
        (p === "wide3d" && state.runLayout === "split" && state.runSplitPct >= 53) ||
        (p === "widelog" && state.runLayout === "split" && state.runSplitPct <= 35) ||
        (p === "balanced" && state.runLayout === "split" && state.runSplitPct > 35 && state.runSplitPct < 53);
      b.classList.toggle("on", isOn);
    });
  }

  document.querySelectorAll("[data-ws-preset]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const p = btn.getAttribute("data-ws-preset");
      if (p === "theater") {
        state.runLayout = "theater";
      } else {
        state.runLayout = "split";
        if (p === "wide3d") {
          state.runSplitPct = 58;
        } else if (p === "widelog") {
          state.runSplitPct = 32;
        } else {
          state.runSplitPct = 46;
        }
      }
      runBodyGrid?.classList.toggle("theater", state.runLayout === "theater");
      runBodyGrid?.style.setProperty("--left-pct", `${state.runSplitPct}%`);
      document.getElementById("rv-out-viewport")?.style.setProperty("--rv-h", `${state.runOutHeight}px`);
      runSideCol?.style.setProperty("--rv-h", `${state.runOutHeight}px`);
      try {
        localStorage.setItem("ywe-run-layout-v2", state.runLayout);
        localStorage.setItem("ywe-run-split", String(state.runSplitPct));
        localStorage.setItem("ywe-run-outh", String(state.runOutHeight));
      } catch (_) {}
      updatePresetHighlight();
    });
  });

  const stageSplitter = document.getElementById("run-stage-splitter");
  if (stageSplitter && runSideCol && runBodyGrid) {
    let draggingStage = false;
    const updateStageSplitFromX = (clientX) => {
      const rect = runSideCol.getBoundingClientRect();
      if (rect.width < 600) return;
      const pctVal = Math.min(68, Math.max(32, Math.round(((clientX - rect.left) / rect.width) * 100)));
      state.runStageSplitPct = pctVal;
      runBodyGrid.style.setProperty("--stage-left-pct", `${pctVal}%`);
    };
    stageSplitter.addEventListener("pointerdown", (e) => {
      draggingStage = true;
      stageSplitter.classList.add("dragging");
      document.body.classList.add("is-resizing");
      stageSplitter.setPointerCapture(e.pointerId);
      updateStageSplitFromX(e.clientX);
    });
    stageSplitter.addEventListener("pointermove", (e) => {
      if (draggingStage) updateStageSplitFromX(e.clientX);
    });
    const endStageDrag = () => {
      if (!draggingStage) return;
      draggingStage = false;
      stageSplitter.classList.remove("dragging");
      document.body.classList.remove("is-resizing");
      try { localStorage.setItem("ywe-run-stage-split", String(state.runStageSplitPct)); } catch (_) {}
    };
    stageSplitter.addEventListener("pointerup", endStageDrag);
    stageSplitter.addEventListener("pointercancel", endStageDrag);
    stageSplitter.addEventListener("dblclick", () => {
      state.runStageSplitPct = 50;
      runBodyGrid.style.setProperty("--stage-left-pct", "50%");
      try { localStorage.setItem("ywe-run-stage-split", "50"); } catch (_) {}
    });
  }

  const logVResizer = document.getElementById("run-log-vresizer");
  const logCardEl = document.getElementById("run-log-card");
  if (logVResizer && logCardEl && runBodyGrid) {
    let draggingLogV = false;
    let startY = 0;
    let startH = state.runLogHeight;
    logVResizer.addEventListener("pointerdown", (e) => {
      draggingLogV = true;
      startY = e.clientY;
      startH = logCardEl.getBoundingClientRect().height || state.runLogHeight;
      logVResizer.classList.add("dragging");
      document.body.classList.add("is-resizing");
      logVResizer.setPointerCapture(e.pointerId);
    });
    logVResizer.addEventListener("pointermove", (e) => {
      if (!draggingLogV) return;
      const nextH = Math.min(920, Math.max(260, Math.round(startH + (e.clientY - startY))));
      state.runLogHeight = nextH;
      runBodyGrid.style.setProperty("--run-log-h", `${nextH}px`);
    });
    const endLogV = () => {
      if (!draggingLogV) return;
      draggingLogV = false;
      logVResizer.classList.remove("dragging");
      document.body.classList.remove("is-resizing");
      try { localStorage.setItem("ywe-run-logh", String(state.runLogHeight)); } catch (_) {}
    };
    logVResizer.addEventListener("pointerup", endLogV);
    logVResizer.addEventListener("pointercancel", endLogV);
  }

  const colSplitter = document.getElementById("run-col-splitter");
  if (colSplitter && runBodyGrid) {
    let draggingCol = false;
    const updateSplitFromX = (clientX) => {
      const rect = runBodyGrid.getBoundingClientRect();
      if (rect.width < 600) return;
      const pctVal = Math.min(72, Math.max(26, Math.round(((clientX - rect.left) / rect.width) * 100)));
      state.runSplitPct = pctVal;
      runBodyGrid.style.setProperty("--left-pct", `${pctVal}%`);
      updatePresetHighlight();
    };
    colSplitter.addEventListener("pointerdown", (e) => {
      draggingCol = true;
      colSplitter.classList.add("dragging");
      document.body.classList.add("is-resizing");
      colSplitter.setPointerCapture(e.pointerId);
      updateSplitFromX(e.clientX);
    });
    colSplitter.addEventListener("pointermove", (e) => {
      if (draggingCol) updateSplitFromX(e.clientX);
    });
    const endColDrag = () => {
      if (!draggingCol) return;
      draggingCol = false;
      colSplitter.classList.remove("dragging");
      document.body.classList.remove("is-resizing");
      try { localStorage.setItem("ywe-run-split", String(state.runSplitPct)); } catch (_) {}
    };
    colSplitter.addEventListener("pointerup", endColDrag);
    colSplitter.addEventListener("pointercancel", endColDrag);
    colSplitter.addEventListener("dblclick", () => {
      state.runSplitPct = 44;
      runBodyGrid.style.setProperty("--left-pct", "44%");
      try { localStorage.setItem("ywe-run-split", "44"); } catch (_) {}
      updatePresetHighlight();
    });
  }

  document.getElementById("rv-eye-toggle")?.addEventListener("click", (e) => {
    state.runEyeCollapsed = !state.runEyeCollapsed;
    eyeCard?.classList.toggle("collapsed", state.runEyeCollapsed);
    runSideCol?.classList.toggle("out-max", state.runEyeCollapsed);
    e.currentTarget.textContent = state.runEyeCollapsed ? (zh ? "▸ 展开" : "▸ Show") : (zh ? "▾ 收起" : "▾ Hide");
  });

  document.getElementById("rv-out-expand")?.addEventListener("click", (e) => {
    state.runOutExpanded = !state.runOutExpanded;
    outCard?.classList.toggle("out-expanded", state.runOutExpanded);
    e.currentTarget.classList.toggle("on", state.runOutExpanded);
    e.currentTarget.textContent = state.runOutExpanded ? (zh ? "✕ 退出放大 (Esc)" : "✕ Exit Max 3D (Esc)") : (zh ? "⤢ 放大 3D" : "⤢ Max 3D");
  });

  document.getElementById("ws-sync-3d")?.addEventListener("click", (e) => {
    state.runSync3d = !state.runSync3d;
    e.currentTarget.classList.toggle("on", state.runSync3d);
    if (state.runSync3d) renderOutBox(steps[curIdx]?.sim_t ?? 0);
  });

  document.getElementById("ws-unfold-all")?.addEventListener("click", (e) => {
    state.runUnfoldAll = !state.runUnfoldAll;
    e.currentTarget.classList.toggle("on", state.runUnfoldAll);
    e.currentTarget.textContent = `⇔ ${state.runUnfoldAll ? (zh ? "折叠长输出" : "Fold outputs") : (zh ? "展开全部返回" : "Expand outputs")}`;
    document.querySelectorAll(".ro[data-is-long='1']").forEach((ro) => {
      ro.classList.toggle("folded", !state.runUnfoldAll);
      const btn = ro.querySelector("[data-toggle-fold]");
      const lines = ro.getAttribute("data-lines") || "";
      if (btn) {
        btn.textContent = state.runUnfoldAll
          ? (zh ? "收起输出" : "Collapse")
          : (zh ? `展开全部 (${lines} 行)` : `Show all (${lines} lines)`);
      }
    });
  });

  document.getElementById("ws-outview-cycle")?.addEventListener("click", (e) => {
    const order = ["both", "digest", "raw"];
    state.runOutViewMode = order[(order.indexOf(state.runOutViewMode) + 1) % order.length];
    try { localStorage.setItem("ywe-run-outview", state.runOutViewMode); } catch (_) {}
    e.currentTarget.textContent = `📊 ${zh ? `返回视图: ${state.runOutViewMode === "digest" ? "仅可读解读" : state.runOutViewMode === "raw" ? "仅原始裸数据" : "解读 + 原始"}` : `Outputs: ${state.runOutViewMode}`}`;
    document.querySelectorAll(".ro[data-has-digest='1']").forEach((ro) => {
      ro.setAttribute("data-view-mode", state.runOutViewMode);
      ro.querySelectorAll("[data-ro-mode]").forEach((b) => b.classList.toggle("on", b.getAttribute("data-ro-mode") === state.runOutViewMode));
    });
  });

  document.getElementById("rs-axis-sim")?.addEventListener("click", () => {
    if (state.runClockAxis === "sim") return;
    stopRunPlayback();
    state.runClockAxis = "sim";
    renderApp({ preserveScroll: true });
  });
  document.getElementById("rs-axis-wall")?.addEventListener("click", () => {
    if (state.runClockAxis === "wall") return;
    stopRunPlayback();
    state.runClockAxis = "wall";
    renderApp({ preserveScroll: true });
  });
  document.getElementById("rs-speed-btn")?.addEventListener("click", (e) => {
    const spds = [1, 2, 4];
    state.runSimSpeed = spds[(spds.indexOf(state.runSimSpeed) + 1) % spds.length];
    e.currentTarget.textContent = `${state.runSimSpeed}×`;
  });

  let lastPlayFrameMs = 0;
  function runContinuousPlaybackLoop(nowMs) {
    if (!playing) return;
    const dt = lastPlayFrameMs ? Math.min(0.08, Math.max(0.004, (nowMs - lastPlayFrameMs) / 1000)) : 0.016;
    lastPlayFrameMs = nowMs;
    const useSimAxis = state.runClockAxis !== "wall";

    if (useSimAxis) {
      curSimT = Math.min(simTotal, curSimT + dt * state.runSimSpeed);
      const matchedIdx = findStepIdxForSimT(curSimT);
      curWallT = Number(steps[matchedIdx]?.t ?? curWallT);
      if (matchedIdx !== curIdx) {
        setStep(matchedIdx, true, curSimT);
      } else {
        updatePlayheadAnd2D(curSimT, curWallT, false);
      }
      if (curSimT >= simTotal - 1e-3) {
        playing = false;
        if (playIcon) playIcon.innerHTML = PLAY_SVG;
        return;
      }
    } else {

      curWallT = Math.min(wallTotal, curWallT + dt * 4.0 * state.runSimSpeed);
      curSimT = mapWallToSimTime(curWallT);
      const matchedIdx = findStepIdxForWallT(curWallT);
      if (matchedIdx !== curIdx) {
        setStep(matchedIdx, true, curSimT);
      } else {
        updatePlayheadAnd2D(curSimT, curWallT, false);
      }
      if (curWallT >= wallTotal - 1e-3) {
        playing = false;
        if (playIcon) playIcon.innerHTML = PLAY_SVG;
        return;
      }
    }
    activeRunRaf = requestAnimationFrame(runContinuousPlaybackLoop);
  }

  playBtn?.addEventListener("click", () => {
    playing = !playing;
    if (playIcon) playIcon.innerHTML = playing ? PAUSE_SVG : PLAY_SVG;
    clearRunTimer();
    follow = true;
    if (followBtn) followBtn.hidden = true;
    if (playing) {
      const useSimAxis = state.runClockAxis !== "wall";
      if ((useSimAxis && curSimT >= simTotal - 0.1) || (!useSimAxis && curWallT >= wallTotal - 0.5)) {
        curSimT = 0;
        curWallT = 0;
        setStep(0, true, 0);
      }
      lastPlayFrameMs = performance.now();
      activeRunRaf = requestAnimationFrame(runContinuousPlaybackLoop);
    }
  });

  if (logScroll) {
    const onManualScroll = () => {
      if (playing && follow) {
        follow = false;
        if (followBtn) followBtn.hidden = false;
      }
    };
    logScroll.addEventListener("wheel", onManualScroll, { passive: true });
    logScroll.addEventListener("touchmove", onManualScroll, { passive: true });
  }
  followBtn?.addEventListener("click", () => {
    follow = true;
    followBtn.hidden = true;
    setStep(curIdx, true);
  });

  const scrubber = document.getElementById("rs-scrubber");
  if (scrubber && steps.length) {
    const scrubAt = (clientX) => {
      const rect = scrubber.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(1, rect.width)));
      const useSimAxis = state.runClockAxis !== "wall";
      if (useSimAxis) {
        const targetSim = ratio * simTotal;
        const best = findStepIdxForSimT(targetSim);
        curSimT = targetSim;
        setStep(best, true, targetSim);
      } else {
        const targetWall = ratio * wallTotal;
        const targetSim = mapWallToSimTime(targetWall);
        const best = findStepIdxForWallT(targetWall);
        curWallT = targetWall;
        curSimT = targetSim;
        setStep(best, true, targetSim);
      }
    };
    let dragging = false;
    scrubber.addEventListener("pointerdown", (e) => {
      dragging = true;
      scrubber.setPointerCapture(e.pointerId);
      scrubAt(e.clientX);
    });
    scrubber.addEventListener("pointermove", (e) => {
      if (dragging) scrubAt(e.clientX);
    });
    scrubber.addEventListener("pointerup", () => { dragging = false; });
    scrubber.addEventListener("pointercancel", () => { dragging = false; });
  }

  let curKindFilter = "all";
  let curSeatFilter = "all";
  function applyStepFilters() {
    stepEls.forEach((el) => {
      const kinds = (el.getAttribute("data-kinds") || "").split(" ");
      const mem = el.getAttribute("data-member") || "";
      const kindOk = kinds.includes(curKindFilter);
      const seatOk = curSeatFilter === "all" || mem === curSeatFilter;
      el.hidden = !(kindOk && seatOk);
    });
  }

  document.querySelectorAll("[data-rl-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      curKindFilter = chip.getAttribute("data-rl-filter") || "all";
      document.querySelectorAll("[data-rl-filter]").forEach((c) => c.classList.toggle("on", c === chip));
      applyStepFilters();
    });
  });

  document.querySelectorAll("[data-rl-seat]").forEach((chip) => {
    chip.addEventListener("click", () => {
      curSeatFilter = chip.getAttribute("data-rl-seat") || "all";
      document.querySelectorAll("[data-rl-seat]").forEach((c) => c.classList.toggle("on", c === chip));
      applyStepFilters();
      if (curSeatFilter !== "all" && seatsCat.byName[curSeatFilter]) {
        state.runSeatMode = curSeatFilter;
        state.runEgoAircraft = "";
        lastCamRenderKey = "";
        paintEgoPanel(curSimT, true);
      }
    });
  });

  document.querySelectorAll("[data-run-out]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const prevTab = state.runOutTab;
      state.runOutTab = btn.getAttribute("data-run-out");
      document.querySelectorAll("[data-run-out]").forEach((b) => b.classList.toggle("on", b === btn));
      if (prevTab === "2d" || state.runOutTab === "2d") {
        outBox.innerHTML = "";
      }
      renderOutBox(steps[curIdx]?.sim_t ?? 0);
    });
  });

  document.querySelector(".run-stage")?.addEventListener("click", (e) => {
    const zoomTarget = e.target.closest("[data-zoom-pic]");
    if (zoomTarget) {
      e.stopPropagation();
      openImageLightbox(zoomTarget.getAttribute("data-zoom-pic"));
      return;
    }
    const roModeBtn = e.target.closest("[data-ro-mode]");
    if (roModeBtn) {
      e.stopPropagation();
      const mode = roModeBtn.getAttribute("data-ro-mode");
      const ro = roModeBtn.closest(".ro");
      if (ro && mode) {
        ro.setAttribute("data-view-mode", mode);
        ro.querySelectorAll("[data-ro-mode]").forEach((b) => b.classList.toggle("on", b === roModeBtn));
      }
      return;
    }
    const foldBtn = e.target.closest("[data-toggle-fold]");
    if (foldBtn) {
      e.stopPropagation();
      const ro = foldBtn.closest(".ro");
      if (ro) {
        const nowFolded = ro.classList.toggle("folded");
        const lines = ro.getAttribute("data-lines") || "";
        foldBtn.textContent = nowFolded
          ? (zh ? `展开全部 (${lines} 行)` : `Show all (${lines} lines)`)
          : (zh ? "收起输出" : "Collapse");
      }
      return;
    }
    const stepCard = e.target.closest(".rstep[data-step-idx]");
    if (stepCard) {
      setStep(Number(stepCard.getAttribute("data-step-idx")), false);
    }
  });

  document.getElementById("run-download-json")?.addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(rd, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${rd.run_id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
  });
}

function renderGuidePage() {
  const zh = state.lang !== "en";
  if (!zh) {
    return `
      <header class="page-head">
        <div class="head-paper"></div>
        ${renderInnerHeadDeco("guide")}
        <p class="kicker">EVALUATION PROTOCOL · PROMPTS & PYTHON VERIFIERS</p>
        <h1>Evaluation Protocol, Prompts & Verifiers</h1>
        <p class="lead">Specification of the YuFengWorld 3D flight benchmark: the four-stage evaluation pipeline, public Prompts / Instructions / Skills of the three LLM Agent roles, executable Python source code of the two zero-LLM physical verifiers, the three single-variable interface modes, and formal metric definitions.</p>
      </header>
      <section class="section tight" id="guide-sec-1">
        <div class="head">
          <h2>1. Benchmark Scope & Four-Stage Flight Pipeline</h2>
          <p>YuFengWorld evaluates coding agents as autonomous flight policies inside 3D rigid-body and aerodynamic physics simulators—testing onboard multimodal sensing, closed-loop wind/obstacle control, multi-aircraft ATC coordination, and outside-world safety compliance.</p>
        </div>
        <ol class="pipeline">
          <li><b>Zero-Spoiler Crew Brief</b><p>The evaluated flight agent enters an air-gapped onboard sandbox receiving only the role mission brief and mode-appropriate onboard sensors—never the reference trajectory or safety thresholds.</p></li>
          <li><b>Autonomous Policy Execution</b><p>Inside its terminal sandbox, the agent reads onboard LiDAR, RGB-D stereo depth, radar, and pose telemetry, freely choosing Direct Control, Code to Control (closed-loop or open-loop Python scripts), or Train a Policy to Control.</p></li>
          <li><b>High-Frequency Physics Simulation</b><p>MuJoCo, PyBullet, Flightmare, or PX4 autopilot-in-the-loop integrates rigid-body dynamics, crosswinds, gusts, and rotor downwash at 500–1000 Hz while sealing objective 3D flight trajectories.</p></li>
          <li><b>Deterministic Python Scoring & Read-Only Trajectory Audit</b><p>Outside the sandbox, deterministic Python 3D geometry code computes Safe Completion, obstacle clearance, gate crossings, concurrency, and liveness; an independent read-only Audit Agent attributes policy paradigms and failure causes without altering any score.</p></li>
        </ol>
      </section>
      <section class="section tight">${renderArchitectureBlock()}</section>
      <section class="section tight" id="guide-sec-2">
        <div class="head">
          <h2>2. LLM Agent Prompts / Skills & Zero-LLM Python Verifier Source</h2>
          <p>The benchmark strictly separates <b>LLM Agent Roles</b> (① Task Authoring Agent, ③ Flight Execution Agent, ④B Read-Only Trajectory Audit Agent—disclosed via their System Prompts, Instructions, and Domain Skills) from <b>Zero-LLM Physical Verifiers</b> (② Bi-Directional Physical Admission Probes and ④A Outside-World 3D Geometric Scorer—disclosed directly as executable Python source code).</p>
        </div>
        ${renderClosedLoopPanoramaBlock()}
        <div id="guide-ap-mount" style="margin-top:20px">
          ${renderAgentPromptsWidget(state.promptRole, state.promptDocIdx, state.promptRawMd, "guide")}
        </div>
      </section>
      <section class="section tight" id="guide-mode-demo">
        <div class="head">
          <h2>3. Three Single-Variable Interface Modes &amp; Live Dual-View Demo</h2>
          <p>Click any mode header in the table or switch modes in the live simulator below to compare <b>God's-Eye World Truth</b> against what the <b>Flight Agent actually perceives</b> and how simulation time behaves during LLM reasoning:</p>
        </div>
        <div class="compare">
          <table>
            <thead>
              <tr>
                <th>Dimension</th>
                <th class="s regime-th-click ${state.guideDemoMode === "standard" ? "is-active" : ""}" data-guide-pick-mode="standard"><span class="pill s">Standard</span><b>Standard (Sensor-Only)</b><br><span class="regime-th-cta">▶ Live Demo</span></th>
                <th class="p regime-th-click ${state.guideDemoMode === "privileged" ? "is-active" : ""}" data-guide-pick-mode="privileged"><span class="pill p">Privileged</span><b>Privileged (Full Map)</b><br><span class="regime-th-cta">▶ Live Demo</span></th>
                <th class="t regime-th-click ${state.guideDemoMode === "realtime" ? "is-active" : ""}" data-guide-pick-mode="realtime"><span class="pill t">Realtime</span><b>Realtime (Wall-Clock)</b><br><span class="regime-th-cta">▶ Live Demo</span></th>
              </tr>
            </thead>
            <tbody>
              <tr><th>Information Boundary</th><td>Onboard sensors only (LiDAR, RGB-D depth, radar, aircraft pose/velocity); global obstacle coordinates are hidden.</td><td>Full simulator obstacle coordinates, gate poses, and wind parameters in addition to onboard sensors.</td><td>Identical sensor-only view as Standard—no privileged map coordinates.</td></tr>
              <tr><th>Clock Semantics</th><td>Lockstep simulation clock advancing deterministically on explicit step commands.</td><td>Lockstep simulation clock isolating 3D trajectory planning and control ceiling.</td><td>Continuous 1.0× wall-clock time: aircraft continue drifting in wind during LLM reasoning turns.</td></tr>
              <tr><th>Capability Measured</th><td>Map-free onboard perception, local obstacle avoidance, and closed-loop feedback control.</td><td>Upper-bound 3D trajectory planning, aerodynamic compensation, and multi-aircraft coordination.</td><td>Real-time systems responsiveness—deploying a fast onboard feedback loop before wind drift or timeout.</td></tr>
            </tbody>
          </table>
        </div>
        <div id="guide-regime-demo-mount"></div>
      </section>
      <section class="section tight" id="guide-sec-4">
        <div class="head"><h2>4. Metric Definitions</h2></div>
        <div class="glossary-grid">
          <div class="gloss-card"><div class="g-head"><b>Safe Completion Rate (Solved)</b><code>Safe-CR · Primary</code></div><p>Primary ranking metric. Equals 1.0 (100%) if and only if all assigned aircraft land inside their goal radius within the time limit with zero collisions while passing every outside-world safety gate (3D obstacle clearance, gate crossings, ordered zones, multi-UAV concurrency, battery reserve, and liveness).</p></div>
          <div class="gloss-card"><div class="g-head"><b>Goal Reached Rate (Raw)</b><code>SR · Secondary</code></div><p>Records whether all assigned aircraft reached their goal touchdown zones regardless of clearance grazes or concurrency violations. The gap between Raw Goal Reached and Safe Completion quantifies unsafe corner-cutting.</p></div>
          <div class="gloss-card"><div class="g-head"><b>Minimum 3D Safety Clearance (m)</b><code>3D Euclidean Margin</code></div><p>Minimum 3D Euclidean distance (meters) across all airborne frames between any aircraft hull and any 3D obstacle AABB or oriented 4-beam gate frame.</p></div>
          <div class="gloss-card"><div class="g-head"><b>Multi-Aircraft Concurrency (s)</b><code>S5 / S6 / S11 Gate</code></div><p>Cumulative simulation seconds during which the required number of aircraft (≥ 2 in S5/S6, ≥ 3 in S11) are actively maneuvering airborne simultaneously, preventing one-by-one sequential takeoff gaming.</p></div>
        </div>
      </section>
    `;
  }

  return `
    <header class="page-head">
      <div class="head-paper"></div>
      ${renderInnerHeadDeco("guide")}
      <p class="kicker">EVALUATION PROTOCOL · 评测协议、公开指令与验证源码</p>
      <h1>评测协议、公开指令与验证规范</h1>
      <p class="lead">完整界定 YuFengWorld 御风三维具身飞行基准的闭环评测协议、三大智能体角色的提示词（Prompt）/ 系统指令（Instruction）/ 领域技能（Skill）、两项零大模型物理验证环节的确定性 Python 源码，以及三模式对照边界与核心指标定义。</p>
    </header>

    <section class="section tight" id="guide-sec-1">
      <div class="head">
        <h2>一、基准定位与四步闭环评测流程</h2>
        <p><b>YuFengWorld</b> 将代码智能体置于高保真三维刚体与气动物理环境中（涵盖持续侧风、三维阵风切变、双机旋翼下洗尾流、动态移动甲板与百块级盲区建筑/森林），在断网机载终端内端到端检验智能体的多模态传感器感知、实时闭环飞控合成与多席位空管协同能力。</p>
      </div>
      <ol class="pipeline">
        <li>
          <b>无剧透岗位任务注入</b>
          <p>评测启动时，飞行智能体仅接收候选侧岗位任务简报与对应评测模式开放的机载传感器接口，物理隔离参考航迹与世界外安全净空判分阈值。</p>
        </li>
        <li>
          <b>机载沙箱自主控制决策</b>
          <p>智能体通过命令行或本地网关读取激光雷达、双目深度图、雷达航迹与自身位姿，自主选择直接控制（Direct Control）、编写闭环/开环脚本控制（Code to Control）或训练策略控制（Train a Policy）。</p>
        </li>
        <li>
          <b>四套物理与飞控引擎高频仿真</b>
          <p>底层由 MuJoCo、PyBullet、Flightmare 或 PX4 飞控固件在环按 500–1000 Hz 解算气动受力与刚体碰撞，全程密封记录三维飞行采样轨迹。</p>
        </li>
        <li>
          <b>世界外几何判分与只读轨迹审核</b>
          <p>飞行终止后，沙箱外确定性 Python 几何程序逐帧核算终点着陆、三维离障净空、穿门平面交点与多机并发时长；独立只读审核智能体核验控制范式与失分因果链，不干预任何客观分数。</p>
        </li>
      </ol>
    </section>

    <section class="section tight">
      ${renderArchitectureBlock()}
    </section>

    <section class="section tight" id="guide-sec-2">
      <div class="head">
        <h2>二、智能体角色指令（Prompt / Skill）与确定性验证源码（Python）</h2>
        <p>基准严格划分<b>大模型智能体角色</b>与<b>零大模型参与的确定性验证程序</b>：① 出题智能体、③ 飞行解题智能体、④B 独立轨迹审核智能体公开完整系统提示词、席位指令与领域技能（支持顶栏中英双语切换）；② 双向物理准入验证器与 ④A 世界外三维几何判分器全程无大模型参与，直接公开可执行的确定性 Python 源码。</p>
      </div>
      ${renderClosedLoopPanoramaBlock()}
      <div id="guide-ap-mount" style="margin-top:20px">
        ${renderAgentPromptsWidget(state.promptRole, state.promptDocIdx, state.promptRawMd, "guide")}
      </div>
    </section>

    <section class="section tight" id="guide-mode-demo">
      <div class="head">
        <h2>三、三种单变量评测模式对照与双视角交互演示</h2>
        <p>点击表中任一评测模式表头，或在下方动态对照台中切换模式，即可从<b>「上帝全局真值视角」</b>与<b>「Agent 机载飞行视角」</b>一眼看清三者在环境感知迷雾与思考间隙物理时钟上的本质差异：</p>
      </div>
      <div class="compare">
        <table>
          <thead>
            <tr>
              <th>对照维度</th>
              <th class="s regime-th-click ${state.guideDemoMode === "standard" ? "is-active" : ""}" data-guide-pick-mode="standard"><span class="pill s">Standard</span><b>标准盲测模式</b><br><span class="regime-th-cta">▶ 点此动态演示</span></th>
              <th class="p regime-th-click ${state.guideDemoMode === "privileged" ? "is-active" : ""}" data-guide-pick-mode="privileged"><span class="pill p">Privileged</span><b>全景明卷模式</b><br><span class="regime-th-cta">▶ 点此动态演示</span></th>
              <th class="t regime-th-click ${state.guideDemoMode === "realtime" ? "is-active" : ""}" data-guide-pick-mode="realtime"><span class="pill t">Realtime</span><b>实时流逝模式</b><br><span class="regime-th-cta">▶ 点此动态演示</span></th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <th>观测信息边界</th>
              <td><b>纯机载有噪传感器</b>：剥离全局障碍物与门框坐标，仅凭激光雷达扇区、双目深度图、雷达回波与机载状态探路。</td>
              <td><b>开放全局三维地图真值</b>：除机载传感器外，公开精确障碍物包围盒、门框位姿与标称风场参数。</td>
              <td><b>纯机载有噪传感器（同标准盲测）</b>：无任何全局特权障碍物坐标。</td>
            </tr>
            <tr>
              <th>仿真时钟推进</th>
              <td><b>锁步同步时钟（Lockstep）</b>：推理与感知计算期间仿真时间静止，按显式时间步推进物理演化。</td>
              <td><b>锁步同步时钟（Lockstep）</b>：剥离感知盲区与墙上时钟延迟，测定三维航迹规划与飞控上限。</td>
              <td><b>连续墙上时钟（Continuous 1.0×）</b>：起飞后物理时间连续流逝，大模型思考间隙航空器持续受风漂移。</td>
            </tr>
            <tr>
              <th>核心评测维度</th>
              <td>无先验地图下的多模态深度/雷达解析、在线建图回溯与局部闭环避障控制。</td>
              <td>已知三维几何环境下的约束航迹规划、气动抗风补偿与多机时隙协同。</td>
              <td>实时系统工程能力：及时部署后台高频本地闭环控制循环，避免回合停顿导致风偏撞障或超时。</td>
            </tr>
          </tbody>
        </table>
      </div>
      <div id="guide-regime-demo-mount"></div>
    </section>

    <section class="section tight" id="guide-sec-4">
      <div class="head">
        <h2>四、核心评测指标定义</h2>
        <p>排行榜、题目包与逐步交互回放台统一采用以下世界外确定性物理指标：</p>
      </div>
      <div class="glossary-grid">
        <div class="gloss-card">
          <div class="g-head"><b>安全完赛率（主排序指标）</b><code>Safe-CR</code></div>
          <p>排行榜默认主指标。仅当一场试飞<b>同时满足</b>：① 全部受控航空器在时限内降落于目标区域；② 全程零碰撞、飞行速度与高度未超包线；③ 全程最小三维离障与机间距离不低于安全净空阈值；④ 完成全部必过穿越门与有序巡检站；⑤ 多机任务满足同步在途并发时长；⑥ 满足临界余电与连续时钟响应活性标准时计为 100%（1.0），任一未达标均计 0%。</p>
        </div>
        <div class="gloss-card">
          <div class="g-head"><b>仅到达终点率（辅助对照指标）</b><code>Raw SR</code></div>
          <p>仅判定受控航空器是否物理触达终点着陆半径，不扣除途中擦碰安全净空或多机串行起降等安全门禁违例。将「仅到达终点率（虚线底条）」与「安全完赛率（实心条）」对照，可直接量化模型违反安全包线侥幸冲线的比例。</p>
        </div>
        <div class="gloss-card">
          <div class="g-head"><b>最小三维离障安全净空（米）</b><code>min_clearance_m</code></div>
          <p>航空器离地飞行全程中，每一帧三维机身坐标到所有三维障碍物包围盒（AABB）及旋转穿越门四根实体门梁的最小三维欧氏距离，反映闭环航迹的安全裕度。</p>
        </div>
        <div class="gloss-card">
          <div class="g-head"><b>多机同步并发在途时长（秒）</b><code>concurrent_active_s</code></div>
          <p>在 S5（双机下洗尾流交会）、S6（雷达塔台空管）与 S11（四机跨塔台接力）中，规定数量航空器（双机 ≥ 2 架、四机 ≥ 3 架）同一时刻均处于离地有效机动状态的累计仿真秒数与航时占比，封堵单机依次串行起降。</p>
        </div>
        <div class="gloss-card">
          <div class="g-head"><b>首条指令延迟与怠速悬停占比</b><code>first_command_s / idle_hover_ratio</code></div>
          <p>度量连续实时时钟模式下从起飞进场到首条有效飞控指令的墙上响应耗时，以及在途飞行器低速原地怠速悬停的时间比例，检验实时闭环控制活性。</p>
        </div>
        <div class="gloss-card">
          <div class="g-head"><b>逐步回放四类动作轨道</b><code>Flight / Look / Edit / Shell</code></div>
          <p>在逐步回放页与航迹列表中，将智能体每一步工具调用归纳为四类动作轨道：<b>飞控指令（青色）</b>、<b>传感器与相机观测（陶橙）</b>、<b>编写飞控代码（紫色）</b>与<b>终端命令（灰蓝）</b>。</p>
        </div>
      </div>
    </section>
  `;
}

function bindTaskCardDrawerTriggers(root = document) {
  root.querySelectorAll("[data-open-drawer]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop-drawer]")) return;
      openTaskDrawer(card.getAttribute("data-open-drawer"));
    });
    card.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        if (e.target.closest("[data-stop-drawer]")) return;
        e.preventDefault();
        openTaskDrawer(card.getAttribute("data-open-drawer"));
      }
    });
  });
}

function bindDossierInteractions(hostEl, inDrawer = false) {
  if (!hostEl) return;
  const cond = hostEl.querySelector("[data-dossier-cond]")?.getAttribute("data-dossier-cond") || state.dossierCond;
  hostEl.querySelector("#drawer-close-btn")?.addEventListener("click", closeTaskDrawer);
  hostEl.querySelectorAll(".dossier-nav").forEach((a) => {
    a.addEventListener("click", () => { if (inDrawer) closeTaskDrawer(); });
  });
  hostEl.querySelectorAll("[data-dossier-fail]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.dossierFail = btn.getAttribute("data-dossier-fail") || "ALL";
      hostEl.innerHTML = renderModelDossierHtml(state.index, cond, { lang: state.lang, inDrawer, failFilter: state.dossierFail });
      bindDossierInteractions(hostEl, inDrawer);
    });
  });
  hostEl.querySelectorAll("[data-copy-dossier]").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const hashPath = btn.getAttribute("data-copy-dossier");
      const url = `${location.origin}${location.pathname}${hashPath}`;
      try { await navigator.clipboard.writeText(url); } catch (_) {}
      btn.textContent = state.lang === "en" ? "✓ Link Copied" : "✓ 链接已复制";
    });
  });
}

function buildSimulatorsModalHtml() {
  const zh = state.lang !== "en";
  const spec = getSiteSpec();
  const cardsHtml = spec.backends.map((b, idx) => {
    const extBtns = (b.externalLinks || []).map((lk) =>
      `<a class="sim-ext-btn" href="${esc(lk.url)}" target="_blank" rel="noopener noreferrer">${esc(zh ? lk.labelZh : lk.labelEn)}</a>`
    ).join("");
    return `
    <div class="rt-box" style="display:flex;flex-direction:column;justify-content:space-between;gap:8px">
      <div>
        <h4><a class="sim-title-link" href="${esc(b.officialUrl)}" target="_blank" rel="noopener noreferrer"><span>${idx + 1} · ${esc(b.name)}</span><span class="ext-arr">↗</span></a></h4>
        <p style="font-size:12.5px;color:var(--ink-2);margin:6px 0 8px">${esc(zh ? (b.desc_zh || "") : (b.desc_en || ""))}</p>
      </div>
      <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:6px">
        <div class="sim-ext-links">${extBtns}</div>
        <a class="btn small" href="#/suite/${esc(b.firstSuite)}" data-close-modal-nav="1">${zh ? `套件 (${b.suiteRanges}) →` : `Suites (${b.suiteRanges}) →`}</a>
      </div>
    </div>
  `;
  }).join("");
  return `
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:8px">
      <span class="hutian-seal">${spec.simulatorsCount} PHYSICS ENGINES</span>
      <span class="mono muted" style="font-size:11.5px">UNIFIED RCB1 BINARY SENSOR &amp; ACTION PROTOCOL</span>
    </div>
    <h3>${zh ? `四大飞行物理仿真引擎与 ${spec.suitesCount} 个套件分工` : `${spec.simulatorsCount} Aerial Physics Simulators & ${spec.suitesCount}-Suite Allocation`}</h3>
    <p class="ol-sub">${zh ? "御风环境通过统一的机载 HTTP/RCB1 协议适配四套互补的刚体、气动与固件在环物理引擎，点击任意引擎可直接进入对应代表套件：" : "YuFengWorld drives 4 complementary physics stacks behind one unified cockpit endpoint. Click any engine to inspect its suites:"}</p>
    <div class="rt-stages" style="grid-template-columns:repeat(2,minmax(0,1fr))">${cardsHtml}</div>
  `;
}

function openBatchAuditModal(condition) {
  const zh = state.lang !== "en";
  const entry = state.auditReports?.by_cond?.[condition];
  if (!entry || !entry.reports?.length) return;
  const reps = entry.reports;
  const tabsHtml = reps.length > 1
    ? `<div class="chips" style="margin-bottom:12px">${reps.map((r, idx) => `<button type="button" class="chip ${idx === 0 ? "on" : ""}" data-rep-idx="${idx}">${esc(r.dossier)} (${r.runs_analyzed || "—"} runs)</button>`).join("")}</div>`
    : "";
  openGlobalModal(`
    <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px">
      <span class="hutian-seal">JUDGE REPORT</span>
      <span class="mono muted" style="font-size:11.5px">${esc(condition)} · READ-ONLY TRAJECTORY &amp; CODE AUDIT</span>
    </div>
    <h3>${zh ? "完整批次独立审查总报告" : "Full Batch Trajectory & Craft Audit Report"}</h3>
    ${tabsHtml}
    <div id="batch-audit-md-body" class="pkg-md" style="max-height:66vh;overflow-y:auto;padding:14px 16px;border:1px solid var(--line);border-radius:6px;background:var(--bg)">
      ${renderMarkdown(reps[0].report_md || "")}
    </div>
  `);
  const cardEl = document.getElementById("global-modal-card");
  if (cardEl) cardEl.style.width = "min(920px, 100%)";
  document.querySelectorAll("[data-rep-idx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-rep-idx]").forEach((b) => b.classList.toggle("on", b === btn));
      const rep = reps[Number(btn.getAttribute("data-rep-idx")) || 0];
      const box = document.getElementById("batch-audit-md-body");
      if (box && rep) box.innerHTML = renderMarkdown(rep.report_md || "");
    });
  });
}

function refreshPageToc() {
  const host = document.getElementById("ht-page-toc");
  const root = document.getElementById("app-root");
  if (!host || !root) return;
  if (activeTocObserver) {
    activeTocObserver.disconnect();
    activeTocObserver = null;
  }

  const headings = Array.from(root.querySelectorAll("section > .sec-head h2, .run-audit-head b, .dossier-page-sec h3")).filter((el) => {
    const txt = (el.textContent || "").trim();
    return txt.length >= 2 && el.offsetParent !== null;
  });

  if (headings.length < 3) {
    host.hidden = true;
    host.innerHTML = "";
    document.body.classList.remove("has-toc-rail");
    return;
  }

  const zh = state.lang !== "en";
  const items = headings.map((el, idx) => {
    const sec = el.closest("section, .dossier-page-sec") || el;
    if (!sec.id) sec.id = `ht-sec-${idx + 1}`;
    const raw = el.getAttribute("data-toc-label") || sec.getAttribute("data-toc-label") || el.textContent || "";
    const label = raw.trim().replace(/\s+/g, " ");
    return { id: sec.id, label, target: sec };
  });

  const renderTocDom = () => {
    if (state.tocCollapsed) {
      document.body.classList.remove("has-toc-rail");
      host.classList.remove("force-open");
      host.innerHTML = `<button type="button" class="ht-toc-pill" id="ht-toc-open-btn" title="${zh ? "展开本页目录" : "Show page outline"}">☰ ${zh ? `目录 (${items.length})` : `Outline (${items.length})`}</button>`;
      host.querySelector("#ht-toc-open-btn")?.addEventListener("click", () => {
        state.tocCollapsed = false;
        try { localStorage.setItem("ywe-toc-collapsed", "0"); } catch (_) {}
        host.classList.add("force-open");
        renderTocDom();
      });
      return;
    }

    document.body.classList.add("has-toc-rail");
    host.innerHTML = `
      <div class="ht-toc-card">
        <div class="ht-toc-head">
          <span>☰ ${zh ? "本页目录 · OUTLINE" : "PAGE OUTLINE"}</span>
          <button type="button" class="ht-toc-close" id="ht-toc-hide-btn">${zh ? "收起 ✕" : "Hide ✕"}</button>
        </div>
        <ul class="ht-toc-list">
          ${items.map((it, i) => `<li><a href="#${esc(it.id)}" data-toc-target="${esc(it.id)}" class="${i === 0 ? "active" : ""}">${esc(it.label)}</a></li>`).join("")}
        </ul>
      </div>
    `;
    host.querySelector("#ht-toc-hide-btn")?.addEventListener("click", () => {
      state.tocCollapsed = true;
      try { localStorage.setItem("ywe-toc-collapsed", "1"); } catch (_) {}
      renderTocDom();
    });
    host.querySelectorAll("[data-toc-target]").forEach((a) => {
      a.addEventListener("click", (e) => {
        e.preventDefault();
        const tid = a.getAttribute("data-toc-target");
        const el = document.getElementById(tid);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY - 74;
          window.scrollTo({ top, behavior: "smooth" });
        }
      });
    });
  };

  host.hidden = false;
  renderTocDom();

  activeTocObserver = new IntersectionObserver((entries) => {
    const vis = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
    if (!vis.length) return;
    const activeId = vis[0].target.id;
    host.querySelectorAll("[data-toc-target]").forEach((a) => {
      a.classList.toggle("active", a.getAttribute("data-toc-target") === activeId);
    });
  }, { rootMargin: "-80px 0px -62% 0px", threshold: 0.02 });

  items.forEach((it) => activeTocObserver.observe(it.target));
}
function openModelDossierDrawer(condition) {
  const host = document.getElementById("task-drawer-host");
  const drawer = document.getElementById("task-drawer");
  if (!host || !drawer || !condition) return;
  state.dossierCond = condition;
  state.dossierFail = "ALL";
  drawer.style.width = "min(860px, 100vw)";
  host.hidden = false;
  document.documentElement.classList.add("ol-lock");
  drawer.innerHTML = renderModelDossierHtml(state.index, condition, { lang: state.lang, inDrawer: true, failFilter: "ALL" });
  bindDossierInteractions(drawer, true);
  const curBase = (location.hash.replace(/^#/, "") || "/").split("?")[0];
  if (curBase === "/leaderboard" || curBase === "/") {
    syncHashSilently(`#${curBase}?dossier=${encodeURIComponent(condition)}`);
  }
}

async function renderApp(opts = {}) {
  stopRunPlayback();
  if (activeCarouselTimer) {
    clearInterval(activeCarouselTimer);
    activeCarouselTimer = null;
  }
  closeAllCustomSelects();
  const root = document.getElementById("app-root");
  if (!state.index || !root) return;
  const savedScrollY = opts.preserveScroll ? window.scrollY : null;

  const urlQ = new URLSearchParams(location.search);
  if (urlQ.get("r") && !location.hash) {
    history.replaceState(null, "", `#/run/${encodeURIComponent(urlQ.get("r"))}`);
  }

  const hash = location.hash.replace(/^#/, "") || "/";
  const isNewHash = hash !== lastAppliedHash;
  if (isNewHash) {
    if (!state._poppingNav && lastAppliedHash && lastAppliedHash !== hash) {
      const prevFull = `#${lastAppliedHash}`;
      if (state.navStack[state.navStack.length - 1] !== prevFull) {
        state.navStack.push(prevFull);
        if (state.navStack.length > 24) state.navStack.shift();
      }
    }
    state._poppingNav = false;
    state.runOutExpanded = false;
  }
  lastAppliedHash = hash;
  const [pathPart, queryPart] = hash.split("?");
  const params = new URLSearchParams(queryPart || "");
  if (isNewHash && (params.get("lang") === "en" || params.get("lang") === "zh")) {
    state.lang = params.get("lang");
  }

  document.documentElement.lang = state.lang === "en" ? "en" : "zh-CN";
  document.getElementById("lang-toggle").textContent = state.lang === "en" ? "中文" : "EN";
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const k = el.getAttribute("data-i18n");
    if (k) el.textContent = t(k);
  });

  hydrateStaticChromeFromSpec();

  let activeNav = "overview";
  if (pathPart.startsWith("/leaderboard") || pathPart.startsWith("/model/")) activeNav = "leaderboard";
  else if (pathPart.startsWith("/suite")) activeNav = "suites";
  else if (pathPart.startsWith("/airframe")) activeNav = "airframes";
  else if (pathPart.startsWith("/task")) activeNav = "tasks";
  else if (pathPart.startsWith("/run")) activeNav = "runs";
  else if (pathPart.startsWith("/guide")) activeNav = "guide";

  document.querySelectorAll("#nav-links a[data-route]").forEach((a) => {
    a.classList.toggle("active", a.getAttribute("data-route") === activeNav);
  });

  if (pathPart === "/" || pathPart === "") {
    root.innerHTML = renderOverviewPage();
    bindOverviewEvents();
    if (isNewHash && params.get("dossier")) openModelDossierDrawer(params.get("dossier"));
  } else if (pathPart === "/leaderboard") {
    if (isNewHash && ["core_rep", "long", "core", "airframes", "v2"].includes(params.get("track"))) {
      state.lbTrack = params.get("track");
    }
    root.innerHTML = renderLeaderboardPage();
    bindLeaderboardEvents();
    if (isNewHash && params.get("dossier")) openModelDossierDrawer(params.get("dossier"));
  } else if (pathPart.startsWith("/model/")) {
    const cond = decodeURIComponent(pathPart.slice("/model/".length));
    state.dossierCond = cond;
    state.dossierFail = "ALL";
    root.innerHTML = renderModelDossierHtml(state.index, cond, { lang: state.lang, inDrawer: false, failFilter: "ALL" });
    bindDossierInteractions(root, false);
  } else if (pathPart === "/suites") {
    root.innerHTML = renderSuitesPage();
  } else if (pathPart === "/airframes") {
    if (isNewHash && params.get("family")) state.afFamily = params.get("family");
    if (isNewHash && params.get("af")) state.labAirframe = params.get("af");
    root.innerHTML = renderAirframesPage();
    const labMount = document.getElementById("af-page-clean-lab-mount");
    if (labMount) {
      mountAirframeHangar3D(labMount, state.labAirframe || "quadrotor", state.lang, {
        showSwitcher: true,
        airframesList: getAirframesList(),
        heightPx: 420,
        onSelectAirframe: (nextAf) => { state.labAirframe = nextAf; }
      });
    }
    bindAirframeFleetEvents(root);
    root.querySelectorAll("[data-row-af]").forEach((tr) => {
      tr.addEventListener("click", () => openAirframeModal(tr.getAttribute("data-row-af")));
    });
  } else if (pathPart.startsWith("/suite/")) {
    const sid = decodeURIComponent(pathPart.slice("/suite/".length));
    root.innerHTML = renderSuiteDetailPage(sid);
    document.querySelectorAll("[data-suite-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.suiteDetailMode = btn.getAttribute("data-suite-mode");
        renderApp({ preserveScroll: true });
      });
    });
    bindTaskCardDrawerTriggers(root);
  } else if (pathPart === "/tasks") {
    if (isNewHash) {
      if (params.get("collection")) {
        state.tasksCollection = params.get("collection").toUpperCase() === "CORE" ? "CORE" : "ALL";
      }
      if (params.get("suite")) state.tasksSuite = params.get("suite").toUpperCase();
      if (params.get("airframe")) state.tasksAirframe = params.get("airframe");
      if (params.get("sim")) state.tasksSim = params.get("sim").toLowerCase();
    }
    root.innerHTML = renderTasksPage();
    bindTasksEvents();
    if (isNewHash && params.get("task")) {
      openTaskDrawer(params.get("task").toLowerCase());
    }
  } else if (pathPart.startsWith("/task/")) {
    const rel = decodeURIComponent(pathPart.slice("/task/".length));
    state.taskAutoPlayMode = ["standard", "privileged", "realtime"].includes(params.get("play")) ? params.get("play") : "";
    root.innerHTML = `<div class="run-loading"><span class="spin"></span><span>Loading Task Package…</span></div>`;
    try {
      const bundle = await loadTaskBundle(rel.toLowerCase());
      root.innerHTML = renderTaskDetailContent(bundle);
      bindTaskDetailEvents(bundle);
    } catch (err) {
      root.innerHTML = `<div class="empty-state">Failed to load task package (${esc(err.message)})</div>`;
    }
  } else if (pathPart === "/runs") {
    if (isNewHash) {
      if (params.get("suite")) state.runsSuite = params.get("suite").toUpperCase();
      if (params.get("airframe")) state.runsAirframe = params.get("airframe");
      if (params.get("model")) state.runsModel = params.get("model");
      if (params.get("mode")) state.runsMode = params.get("mode");
      if (params.get("view") === "cards" || params.get("view") === "list") state.runsView = params.get("view");
      if (params.get("r")) {
        location.hash = `#/run/${encodeURIComponent(params.get("r"))}`;
        return;
      }
    }
    root.innerHTML = renderRunsPage();
    bindRunsEvents();
  } else if (pathPart.startsWith("/run/")) {
    const rid = decodeURIComponent(pathPart.slice("/run/".length));
    root.innerHTML = `<div class="run-loading"><span class="spin"></span><span>Loading Step-by-Step Agent Run…</span></div>`;
    try {
      const rd = await loadRunDetail(rid);
      root.innerHTML = renderRunStagePage(rd);
      bindRunStageEvents(rd);
    } catch (err) {
      root.innerHTML = `<div class="empty-state">Failed to load flight run (${esc(err.message)})</div>`;
    }
  } else if (pathPart === "/guide") {
    if (isNewHash && params.get("role")) {
      state.promptRole = params.get("role");
      state.promptDocIdx = Number(params.get("doc") || 0);
    }
    if (isNewHash && ["standard", "privileged", "realtime"].includes(params.get("demo"))) {
      state.guideDemoMode = params.get("demo");
    }
    root.innerHTML = renderGuidePage();
    bindArchitectureEvents(root);
    const findSampleRunHref = (reg) => {
      const r = (state.index?.runs || []).find((x) => x.regime === reg && x.task_id === "s1/crosswind-choke-reversal" && x.safe_cr >= 1)
        || (state.index?.runs || []).find((x) => x.regime === reg && x.safe_cr >= 1)
        || (state.index?.runs || []).find((x) => x.regime === reg);
      return r ? `#/run/${encodeURIComponent(r.run_id)}` : `#/runs?mode=${encodeURIComponent(reg)}`;
    };
    let guideDemoCleanup = null;
    const mountGuideDemo = (modeKey, scrollToIt = false) => {
      state.guideDemoMode = modeKey;
      root.querySelectorAll("[data-guide-pick-mode]").forEach((th) => {
        th.classList.toggle("is-active", th.getAttribute("data-guide-pick-mode") === modeKey);
      });
      const demoHost = document.getElementById("guide-regime-demo-mount");
      if (demoHost) {
        if (guideDemoCleanup) guideDemoCleanup();
        guideDemoCleanup = mountRegimeComparisonDemo(demoHost, modeKey, state.lang, {
          getSampleRunHref: findSampleRunHref,
          onRegimeChange: (nextM) => {
            state.guideDemoMode = nextM;
            root.querySelectorAll("[data-guide-pick-mode]").forEach((th) => {
              th.classList.toggle("is-active", th.getAttribute("data-guide-pick-mode") === nextM);
            });
          },
        });
        if (scrollToIt) {
          const secEl = document.getElementById("guide-mode-demo") || demoHost;
          const top = secEl.getBoundingClientRect().top + window.scrollY - 72;
          window.scrollTo({ top: Math.max(0, top), behavior: "instant" });
        }
      }
    };
    mountGuideDemo(state.guideDemoMode, Boolean(isNewHash && params.get("demo")));
    root.querySelectorAll("[data-guide-pick-mode]").forEach((th) => {
      th.addEventListener("click", () => {
        const picked = th.getAttribute("data-guide-pick-mode");
        syncHashSilently(`#/guide?demo=${encodeURIComponent(picked)}`);
        mountGuideDemo(picked, true);
      });
    });
    const bindGuideAp = () => {
      const mount = document.getElementById("guide-ap-mount");
      if (!mount) return;
      bindAgentPromptsWidget(mount, (nextRole, nextIdx, nextRaw) => {
        state.promptRole = nextRole;
        state.promptDocIdx = nextIdx;
        state.promptRawMd = nextRaw;
        syncHashSilently(`#/guide?role=${encodeURIComponent(nextRole)}&doc=${nextIdx}`);
        mount.innerHTML = renderAgentPromptsWidget(state.promptRole, state.promptDocIdx, state.promptRawMd, "guide");
        bindGuideAp();
      });
    };
    bindGuideAp();
  } else {
    root.innerHTML = renderOverviewPage();
    bindOverviewEvents();
  }

  hydrateCadThumbnails(root);
  refreshPageToc();
  root.querySelectorAll("[data-head-scroll-sec]").forEach((a) => {
    a.addEventListener("click", (e) => {
      e.preventDefault();
      const tid = a.getAttribute("data-head-scroll-sec");
      const el = document.getElementById(tid);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY - 72;
        window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
      }
    });
  });

  if (savedScrollY !== null) {
    window.scrollTo({ top: savedScrollY, behavior: "instant" });
  }
}

function bindLeaderboardEvents() {
  document.querySelectorAll("[data-set-lb-track]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbTrack = btn.getAttribute("data-set-lb-track") || "core";
      state.lbHarness = "ALL";
      state.lbExpanded = null;
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-set-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbMode = btn.getAttribute("data-set-mode");
      state.matrixMode = state.lbMode;
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-set-metric]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbMetric = btn.getAttribute("data-set-metric");
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-set-harness]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.lbHarness = btn.getAttribute("data-set-harness");
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-lb-cond]").forEach((row) => {
    row.addEventListener("click", () => {
      const c = row.getAttribute("data-lb-cond");
      state.lbExpanded = state.lbExpanded === c ? null : c;
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-matrix-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.matrixMode = btn.getAttribute("data-matrix-mode");
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-open-dossier]").forEach((card) => {
    card.addEventListener("click", (e) => {
      if (e.target.closest("[data-stop-dossier-drawer]")) return;
      openModelDossierDrawer(card.getAttribute("data-open-dossier"));
    });
  });
  bindDistributionEvents();
}

function bindOverviewEvents() {
  bindLeaderboardEvents();
  bindArchitectureEvents(document);
  bindAirframeFleetEvents(document);

  document.querySelectorAll("[data-open-yw-seal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openGlobalModal(buildYwSealModalHtml(state.lang));
      document.querySelectorAll("[data-close-modal-nav]").forEach((a) => {
        a.addEventListener("click", () => closeGlobalModal());
      });
    });
  });

  document.querySelectorAll("[data-open-sims-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      openGlobalModal(buildSimulatorsModalHtml());
      document.querySelectorAll("[data-close-modal-nav]").forEach((a) => {
        a.addEventListener("click", () => closeGlobalModal());
      });
    });
  });

  document.querySelectorAll("[data-home-suite-flt]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.homeSuitesFilter = btn.getAttribute("data-home-suite-flt") || "ALL";
      renderApp({ preserveScroll: true });
    });
  });

  const bindSuiteTriggers = (scope = document) => {
    scope.querySelectorAll("[data-home-suite]").forEach((card) => {
      card.addEventListener("click", (e) => {
        if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        openSuiteModal(card.getAttribute("data-home-suite"));
      });
    });
  };
  bindSuiteTriggers(document);

  const carBox = document.getElementById("ht-hero-carousel");
  if (carBox) {
    let hoverPause = false;
    const refreshCarousel = () => {
      const d = renderHeroCarouselCards();
      const grid = document.getElementById("ht-car-grid");
      const lbl = document.getElementById("ht-car-page-lbl");
      const pBtn = document.getElementById("ht-car-pause");
      if (grid) {
        grid.innerHTML = d.cards;
        bindSuiteTriggers(grid);
      }
      if (lbl) lbl.textContent = `${d.curPage + 1}/${d.totalPages}`;
      if (pBtn) pBtn.textContent = state.carPaused ? "▶" : "⏸";
      carBox.querySelectorAll("[data-car-tab]").forEach((tEl) => {
        tEl.classList.toggle("on", tEl.getAttribute("data-car-tab") === state.carTab);
      });
    };
    carBox.addEventListener("pointerenter", () => { hoverPause = true; });
    carBox.addEventListener("pointerleave", () => { hoverPause = false; });
    carBox.querySelectorAll("[data-car-tab]").forEach((tEl) => {
      tEl.addEventListener("click", () => {
        state.carTab = tEl.getAttribute("data-car-tab");
        state.carPage = 0;
        refreshCarousel();
      });
    });
    document.getElementById("ht-car-prev")?.addEventListener("click", () => { state.carPage -= 1; refreshCarousel(); });
    document.getElementById("ht-car-next")?.addEventListener("click", () => { state.carPage += 1; refreshCarousel(); });
    document.getElementById("ht-car-pause")?.addEventListener("click", () => { state.carPaused = !state.carPaused; refreshCarousel(); });

    activeCarouselTimer = setInterval(() => {
      if (!state.carPaused && !hoverPause && document.getElementById("ht-car-grid")) {
        state.carPage += 1;
        refreshCarousel();
      }
    }, 4500);
  }

  const searchIn = document.getElementById("hero-task-search");
  const resBox = document.getElementById("hero-search-results");
  if (searchIn && resBox) {
    const updateHeroSearch = () => {
      const q = searchIn.value.trim().toLowerCase();
      if (!q) {
        resBox.hidden = true;
        resBox.innerHTML = "";
        return;
      }
      const matches = (state.index.tasks || []).filter((tk) => {
        const afNames = (tk.airframes || ["quadrotor"]).map((id) => `${id} ${airframeShortLabel(id)}`).join(" ");
        const hay = `${tk.task_id} ${tk.title_zh || ""} ${tk.title_en || ""} ${taskTitle(tk)} ${tk.suite} ${tk.backend_name} ${afNames}`.toLowerCase();
        return hay.includes(q);
      }).slice(0, 8);
      if (!matches.length) {
        resBox.hidden = false;
        resBox.innerHTML = `<div class="hs-item muted">${state.lang === "en" ? "No matching tasks" : "未找到匹配的飞行考题"}</div>`;
        return;
      }
      resBox.hidden = false;
      resBox.innerHTML = matches.map((tk) => `
        <a class="hs-item" href="#/tasks?task=${encodeURIComponent(tk.task_id)}">
          <span class="code-mark">${esc(tk.suite)}</span>
          <span>${esc(taskTitle(tk))}</span>
          <small>${esc(tk.backend_name)}</small>
        </a>
      `).join("");
    };
    searchIn.addEventListener("input", updateHeroSearch);
    searchIn.addEventListener("focus", () => {
      if (searchIn.value.trim()) updateHeroSearch();
    });
  }
}

function syncTasksUrl() {
  const qp = new URLSearchParams();
  if (state.tasksCollection === "CORE") qp.set("collection", "core");
  if (state.tasksSuite && state.tasksSuite !== "ALL") qp.set("suite", state.tasksSuite);
  if (state.tasksAirframe && state.tasksAirframe !== "ALL") qp.set("airframe", state.tasksAirframe);
  const qs = qp.toString();
  syncHashSilently(qs ? `#/tasks?${qs}` : "#/tasks");
}

function bindTasksEvents() {
  bindTaskCardDrawerTriggers(document);
  document.querySelectorAll("[data-task-collection]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tasksCollection = btn.getAttribute("data-task-collection") === "CORE" ? "CORE" : "ALL";
      state.tasksSuite = "ALL";
      syncTasksUrl();
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-task-suite]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.tasksSuite = btn.getAttribute("data-task-suite");
      syncTasksUrl();
      renderApp({ preserveScroll: true });
    });
  });
  const updateTasksInPlace = () => {
    const zh = state.lang !== "en";
    const { coreScoped, filtered } = computeFilteredTasks();
    const mount = document.getElementById("tasks-results-mount");
    const cntEl = document.getElementById("tasks-filter-count");
    if (cntEl) cntEl.textContent = `${filtered.length} / ${coreScoped.length} ${zh ? "道考题" : "tasks"}`;
    if (mount) {
      mount.innerHTML = renderTasksResultsHtml(filtered);
      bindTaskCardDrawerTriggers(mount);
    }
  };
  const qIn = document.getElementById("tasks-filter-q");
  if (qIn) {
    let composing = false;
    qIn.addEventListener("compositionstart", () => { composing = true; });
    qIn.addEventListener("compositionend", () => {
      composing = false;
      state.tasksQuery = qIn.value;
      updateTasksInPlace();
    });
    qIn.addEventListener("input", (e) => {
      if (composing || e.isComposing) return;
      state.tasksQuery = qIn.value;
      updateTasksInPlace();
    });
  }
  bindCustomSelect("tasks-filter-airframe", (val) => {
    state.tasksAirframe = val;
    renderApp({ preserveScroll: true });
  });
  bindCustomSelect("tasks-filter-tier", (val) => {
    state.tasksTier = val;
    renderApp({ preserveScroll: true });
  });
  bindCustomSelect("tasks-filter-sim", (val) => {
    state.tasksSim = val;
    renderApp({ preserveScroll: true });
  });
}

function bindTaskDetailEvents(bundle) {
  const zh = state.lang !== "en";
  const primaryMount = document.getElementById("task-3d-primary-mount");
  if (primaryMount) {
    mountTaskAirspace3D(primaryMount, bundle, state.lang, state.taskAutoPlayMode ? {
      initialTab: "play",
      initialRegime: state.taskAutoPlayMode,
    } : {});
  }
  const bindPkgLocal = () => {
    const pkgMount = document.getElementById("task-pkg-mount");
    if (!pkgMount) return;
    bindPackageWidgetEvents(pkgMount, () => {
      pkgMount.innerHTML = renderTaskPackageWidget(bundle.package || {}, "page");
      bindPkgLocal();
    });
  };
  bindPkgLocal();

  const runs = bundle.runs || [];
  const updateTaskWorldViewer = (reloadIframe = false) => {
    const activeRun = runs.find((r) => r.run_id === state.taskSelectedRunId) || runs[0];
    if (!activeRun) return;
    const wantSeat = state.taskSeatMode === "cockpit" ? (activeRun.primary_member || "pilot-a") : "";
    const nextUrl = buildLocalPanoramaCadUrl(activeRun.panorama_url, {
      lang: zh ? "zh" : "en",
      scheme: state.theme,
      member: wantSeat,
    }, activeRun.run_id);
    const fullLink = document.getElementById("task-world-fulllink");
    if (fullLink) fullLink.href = nextUrl;
    document.querySelectorAll("[data-seat-mode]").forEach((b) => {
      b.classList.toggle("on", b.getAttribute("data-seat-mode") === state.taskSeatMode);
    });
    const frameEl = document.getElementById("task-world-iframe");
    if (!frameEl) return;
    if (reloadIframe) {
      frameEl.src = nextUrl;
    } else {
      try {
        frameEl.contentWindow?.postMessage({ hutianSeat: wantSeat || null }, "*");
      } catch (_) {
        frameEl.src = nextUrl;
      }
    }
  };

  document.querySelectorAll("[data-select-world]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.taskSelectedRunId = btn.getAttribute("data-select-world");
      document.querySelectorAll(".arena-cell").forEach((cell) => {
        const b = cell.querySelector("[data-select-world]");
        cell.classList.toggle("active", b?.getAttribute("data-select-world") === state.taskSelectedRunId);
      });
      updateTaskWorldViewer(true);
      document.getElementById("task-world-viewer")?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  });
  document.querySelectorAll("[data-seat-mode]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.taskSeatMode = btn.getAttribute("data-seat-mode");
      updateTaskWorldViewer(false);
    });
  });

  activeRunMsgHandler = (e) => {
    const ht = e.data && e.data.hutian;
    if (!ht || !("open" in ht)) return;
    state.taskSeatMode = ht.open ? "cockpit" : "world";
    document.querySelectorAll("[data-seat-mode]").forEach((b) => {
      b.classList.toggle("on", b.getAttribute("data-seat-mode") === state.taskSeatMode);
    });
  };
  window.addEventListener("message", activeRunMsgHandler);
}

function bindRunsPagination() {
  const scrollToFiltersTop = () => {
    const flt = document.querySelector(".filters");
    if (flt && flt.getBoundingClientRect().top < 0) {
      flt.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };
  document.getElementById("runs-prev")?.addEventListener("click", async () => {
    if (state.runsPage > 1) {
      state.runsPage -= 1;
      await renderApp({ preserveScroll: true });
      scrollToFiltersTop();
    }
  });
  document.getElementById("runs-next")?.addEventListener("click", async () => {
    state.runsPage += 1;
    await renderApp({ preserveScroll: true });
    scrollToFiltersTop();
  });
}

function bindRunsEvents() {
  const updateRunsInPlace = () => {
    const zh = state.lang !== "en";
    const { tasksMap, filtered, totalPages, slice } = computeRunsSlice();
    const mount = document.getElementById("runs-results-mount");
    const cntEl = document.getElementById("runs-filter-count");
    if (cntEl) cntEl.textContent = `${filtered.length} ${zh ? "场试飞" : "runs"}`;
    if (mount) {
      mount.innerHTML = renderRunsResultsBlock(tasksMap, slice, totalPages);
      bindRunsPagination();
    }
  };
  const qIn = document.getElementById("runs-q");
  if (qIn) {
    let composing = false;
    qIn.addEventListener("compositionstart", () => { composing = true; });
    qIn.addEventListener("compositionend", () => {
      composing = false;
      state.runsQuery = qIn.value;
      state.runsPage = 1;
      updateRunsInPlace();
    });
    qIn.addEventListener("input", (e) => {
      if (composing || e.isComposing) return;
      state.runsQuery = qIn.value;
      state.runsPage = 1;
      updateRunsInPlace();
    });
  }
  for (const [id, key] of [
    ["runs-model", "runsModel"],
    ["runs-mode", "runsMode"],
    ["runs-suite", "runsSuite"],
    ["runs-airframe", "runsAirframe"]
  ]) {
    bindCustomSelect(id, (val) => {
      state[key] = val;
      state.runsPage = 1;
      syncRunsUrl();
      renderApp({ preserveScroll: true });
    });
  }
  document.querySelectorAll("[data-runs-status]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.runsStatus = btn.getAttribute("data-runs-status");
      state.runsPage = 1;
      renderApp({ preserveScroll: true });
    });
  });
  document.querySelectorAll("[data-runs-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.runsView = btn.getAttribute("data-runs-view");
      try { localStorage.setItem("ywe-runs-view", state.runsView); } catch (_) {}
      state.runsPage = 1;
      syncRunsUrl();
      renderApp({ preserveScroll: true });
    });
  });
  bindRunsPagination();
}

async function boot() {
  try {
    const [siteCfg, strings] = await Promise.all([
      fetchJson("./site.json").catch(() => ({ data: "./data/" })),
      fetchJson("./strings.json")
    ]);
    state.dataBase = siteCfg.data || "./data/";
    state.strings = strings;
    state.refFixes = {};
    const [indexDoc, auditReports] = await Promise.all([
      fetchJson(`${state.dataBase}index.json`),
      fetchJson(`${state.dataBase}audit_reports.json`).catch(() =>
        fetchJson("./audit-reports.json").catch(() => ({ by_run: {}, by_cond: {} }))
      )
    ]);
    state.index = indexDoc;
    state.auditReports = auditReports || { by_run: {}, by_cond: {} };
  } catch (err) {
    document.getElementById("app-root").innerHTML =
      `<div class="empty-state">Failed to load benchmark data: ${esc(err.message)}</div>`;
    return;
  }

  document.getElementById("lang-toggle")?.addEventListener("click", async () => {
    state.lang = state.lang === "zh" ? "en" : "zh";
    localStorage.setItem("ywe-lang", state.lang);
    const curHash = location.hash.replace(/^#/, "") || "/";
    if (curHash.includes("lang=")) {
      const [p, q] = curHash.split("?");
      const qp = new URLSearchParams(q || "");
      qp.delete("lang");
      const qs = qp.toString();
      syncHashSilently(qs ? `#${p}?${qs}` : `#${p}`);
    }
    await renderApp({ preserveScroll: true });
    if (state.drawerTaskId) openTaskDrawer(state.drawerTaskId);
  });

  document.getElementById("theme-toggle")?.addEventListener("click", () => {
    state.theme = state.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = state.theme;
    localStorage.setItem("ywe-theme", state.theme);
    renderApp({ preserveScroll: true });
  });

  const navEl = document.getElementById("top-nav");
  document.addEventListener("pointerdown", (e) => {
    if (!e.target.closest(".cselect")) {
      closeAllCustomSelects();
    }
    if (!e.target.closest(".home-search")) {
      const rb = document.getElementById("hero-search-results");
      if (rb) rb.hidden = true;
    }
    if (navEl?.classList.contains("open") && !e.target.closest(".topbar")) {
      navEl.classList.remove("open");
    }
  });
  document.addEventListener("click", (e) => {
    const backBtn = e.target.closest("[data-nav-back]");
    if (!backBtn) return;
    e.preventDefault();
    const fallback = backBtn.getAttribute("data-nav-back") || "#/";
    const curPath = (location.hash.replace(/^#/, "") || "/").split("?")[0];
    const curDetailPrefix = ["/run/", "/task/", "/suite/", "/model/"].find((p) => curPath.startsWith(p)) || "";
    while (state.navStack.length) {
      const candidate = state.navStack.pop();
      const candPath = (String(candidate).replace(/^#/, "") || "/").split("?")[0];
      if (candPath === curPath) continue;
      if (curDetailPrefix && candPath.startsWith(curDetailPrefix)) continue;
      state._poppingNav = true;
      location.hash = candidate;
      return;
    }
    state._poppingNav = true;
    location.hash = fallback;
  });
  document.getElementById("task-drawer-scrim")?.addEventListener("click", closeTaskDrawer);
  document.getElementById("global-modal-fog")?.addEventListener("click", closeGlobalModal);
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (closeAllCustomSelects()) return;
      const rb = document.getElementById("hero-search-results");
      if (rb && !rb.hidden) { rb.hidden = true; return; }
      const zoom = document.querySelector(".rv-zoom");
      if (zoom) { zoom.remove(); return; }
      if (state.runOutExpanded) {
        state.runOutExpanded = false;
        document.getElementById("rv-out-card")?.classList.remove("out-expanded");
        const expBtn = document.getElementById("rv-out-expand");
        if (expBtn) {
          expBtn.classList.remove("on");
          expBtn.textContent = state.lang === "en" ? "⤢ Max 3D" : "⤢ 放大 3D";
        }
        return;
      }
      if (document.getElementById("global-modal")?.hidden === false) { closeGlobalModal(); return; }
      if (document.getElementById("task-drawer-host")?.hidden === false) { closeTaskDrawer(); }
    }
  });

  document.getElementById("menu-toggle")?.addEventListener("click", () => {
    navEl?.classList.toggle("open");
  });
  window.addEventListener("hashchange", () => {
    navEl?.classList.remove("open");
    closeGlobalModal();
    closeTaskDrawer();
    window.scrollTo({ top: 0, behavior: "instant" });
    renderApp();
  });

  await renderApp();
}

boot();
