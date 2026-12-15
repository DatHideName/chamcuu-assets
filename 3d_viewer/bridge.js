/**
 * static_assets/3d_viewer/bridge.js
 * Chế độ Trình diễn E-Portfolio Châm Cứu 3D — Nguyễn Thanh Đạt
 * - Khóa toàn bộ 361 huyệt mặc định & đường kinh lạc.
 * - Mở khóa động theo danh sách huyệt Ca bệnh nhận qua postMessage (SET_CASE_POINTS).
 * - Màu thủ pháp: Bổ (#ea580c) | Bình (#0d9488) | Tả (#4f46e5).
 * - Leader Line SVG chống đè + chống xuyên thấu (occlusion raycast).
 * - Thẻ chi tiết huyệt: (1) Vai trò & Thủ pháp từ Sheets, (2) Vị trí WHO (fallback Kỳ huyệt ngoài kinh), (3) Nhãn Đặc hiệu huyệt.
 * - Thanh HUD: Góc nhìn (Trước/Sau/Trái/Phải/Reset/Xuyên thấu) + 6 nút nâng cao gắn ổ khóa 🔒.
 */
(function (globalScope) {
  "use strict";

  const LOCKED_NOTICE_TEXT =
    "🔒 Tính năng chuyên sâu thuộc phiên bản đầy đủ YHCT Platform — đang tạm khóa trong chế độ Trình diễn E-Portfolio.";

  const METHOD_STYLE = {
    bo: { label: "Bổ", css: "#ea580c", hex: 0xea580c, bg: "rgba(234,88,12,0.16)", border: "rgba(234,88,12,0.55)" },
    binh: { label: "Bình", css: "#0d9488", hex: 0x0d9488, bg: "rgba(13,148,136,0.18)", border: "rgba(13,148,136,0.55)" },
    ta: { label: "Tả", css: "#4f46e5", hex: 0x4f46e5, bg: "rgba(79,70,229,0.18)", border: "rgba(79,70,229,0.55)" }
  };

  const EX_ALIAS_MAP = {
    "EX-HN1": ["EX-HN1.1", "EX-HN1.2", "EX-HN1.3"],
    "EX-UE9": ["EX-UE9.1", "EX-UE9.2", "EX-UE9.3", "EX-UE9.4"],
    "EX-LE10": ["EX-LE10.1", "EX-LE10.2", "EX-LE10.3", "EX-LE10.4"],
    "EX-LE5": ["EX-LE5.1", "EX-LE5.2"],
    "EX-B2": ["EX-B2.L1", "EX-B2.L2", "EX-B2.L3", "EX-B2.L4", "EX-B2.L5"],
    "EX-HN22": ["EXTRA-ANMIAN"]
  };

  let epGroup = null;
  let activeItems = []; // { code, canonical, input, methodKey, style, posVec, meshes, labelEl, lineEl, dotEl, occluded }
  let bodyMeshesCache = null;
  let sharedRaycaster = null;
  let seeThroughOn = false;
  let currentCaseTitle = "Chế độ Trình diễn E-Portfolio 3D";
  let selectedCode = null;
  let rafId = null;
  let lockToastTimer = null;

  function normCode(raw) {
    return String(raw || "").trim().replace(/^huyet_/i, "").toUpperCase();
  }

  function normMethod(raw) {
    const s = String(raw || "").trim().toLowerCase();
    if (s.includes("bổ") || s === "bo" || s.includes("tonify")) return "bo";
    if (s.includes("tả") || s === "ta" || s.includes("sedate") || s.includes("reduce")) return "ta";
    return "binh";
  }

  function escapeHtml(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function isMidlineCode(code) {
    const u = normCode(code);
    return /^(GV|CV)\d+/.test(u) || u === "EX-HN3" || u === "EX-HN1" || u.startsWith("EX-HN1.");
  }

  function normSide(raw, code, pos) {
    if (isMidlineCode(code) || (Array.isArray(pos) && Math.abs(pos[0]) <= 0.012)) {
      return { key: "MID", label: "Đường giữa", shortLabel: "Giữa" };
    }
    const s = String(raw || "").trim().toLowerCase();
    if (s === "p" || s === "r" || s === "right" || s === "phải" || s === "phai" || s.includes("bên phải") || s.includes("ben phai")) {
      return { key: "RIGHT", label: "Phải", shortLabel: "Phải" };
    }
    if (s === "t" || s === "l" || s === "left" || s === "trái" || s === "trai" || s.includes("bên trái") || s.includes("ben trai")) {
      return { key: "LEFT", label: "Trái", shortLabel: "Trái" };
    }
    return { key: "BOTH", label: "Hai bên", shortLabel: "2 bên" };
  }

  function postToParent(payload) {
    try {
      if (globalScope.parent && globalScope.parent !== globalScope) {
        globalScope.parent.postMessage(payload, "*");
      }
    } catch (_) {}
  }

  function findPoint3D(ptId) {
    const api = globalScope.__DCT_3D__;
    if (!api || !api.STATES) return null;
    const norm = normCode(ptId);
    const candidates = [norm].concat(EX_ALIAS_MAP[norm] || []);
    const mers = Object.keys(api.STATES);
    for (let c = 0; c < candidates.length; c++) {
      const target = candidates[c].toUpperCase();
      for (let i = 0; i < mers.length; i++) {
        const m = mers[i];
        const pts = api.STATES[m] && api.STATES[m].points;
        if (!pts) continue;
        const keys = Object.keys(pts);
        for (let j = 0; j < keys.length; j++) {
          if (keys[j].toUpperCase() === target) {
            const d = pts[keys[j]];
            if (d && Array.isArray(d.pos)) {
              return { mer: m, canonical: keys[j], data: d };
            }
          }
        }
      }
    }
    return null;
  }

  function getSpecialTags(code) {
    const sp = globalScope.SPECIAL_POINTS_DATA;
    if (!sp) return [];
    const u = normCode(code);
    const tags = [];
    const seen = new Set();

    function addTag(label, color) {
      if (!label || seen.has(label)) return;
      seen.add(label);
      tags.push({ label: label, color: color || "#0d9488" });
    }

    if (sp.luc_tong && Array.isArray(sp.luc_tong.items)) {
      sp.luc_tong.items.forEach(function (it) {
        if (normCode(it.id) === u) {
          addTag("Lục tổng huyệt (" + (it.region || "") + ")", "#0ea5e9");
        }
      });
    }
    if (sp.bat_hoi && Array.isArray(sp.bat_hoi.items)) {
      sp.bat_hoi.items.forEach(function (it) {
        if (normCode(it.id) === u) {
          addTag("Bát hội: " + (it.group || ""), "#8b5cf6");
        }
      });
    }
    if (sp.bat_mach && Array.isArray(sp.bat_mach.pairs)) {
      sp.bat_mach.pairs.forEach(function (pair) {
        if (pair.upper && normCode(pair.upper.id) === u) {
          addTag("Bát mạch giao hội (" + (pair.upper.vessel || "") + ")", pair.color || "#14b8a6");
        }
        if (pair.lower && normCode(pair.lower.id) === u) {
          addTag("Bát mạch giao hội (" + (pair.lower.vessel || "") + ")", pair.color || "#14b8a6");
        }
      });
    }
    if (sp.ngu_du && sp.ngu_du.meridians) {
      const mKeys = Object.keys(sp.ngu_du.meridians);
      const levelNames = { tinh: "Tỉnh", huynh: "Huỳnh", du: "Du", kinh: "Kinh", hop: "Hợp" };
      for (let i = 0; i < mKeys.length; i++) {
        const entry = sp.ngu_du.meridians[mKeys[i]];
        if (!entry || !entry.pts) continue;
        Object.keys(entry.pts).forEach(function (lv) {
          if (normCode(entry.pts[lv]) === u) {
            addTag("Ngũ du: Huyệt " + (levelNames[lv] || lv), "#d97706");
          }
        });
      }
    }
    if (sp.tang_phu && Array.isArray(sp.tang_phu.rows)) {
      const roleMap = {
        nguyen: "Nguyên huyệt",
        lac: "Lạc huyệt",
        boi_du: "Bối du huyệt",
        mo: "Mộ huyệt",
        khich: "Khích huyệt",
        ha_hop: "Hạ hợp huyệt"
      };
      sp.tang_phu.rows.forEach(function (row) {
        Object.keys(roleMap).forEach(function (rk) {
          const v = row[rk];
          if (!v) return;
          const arr = Array.isArray(v) ? v : String(v).split(/[,\s/]+/);
          if (arr.some(function (x) { return normCode(x) === u; })) {
            addTag(roleMap[rk] + " (" + (row.organ || row.mer || "") + ")", "#059669");
          }
        });
      });
    }
    return tags;
  }

  function injectShowcaseStyles() {
    if (document.getElementById("ep-3d-showcase-css")) return;
    const style = document.createElement("style");
    style.id = "ep-3d-showcase-css";
    style.textContent = [
      /* Ẩn 100% UI cũ của DCT, chỉ giữ canvas 3D full màn hình */
      "html, body, .shell, .stage, #viewport {",
      "  position: fixed !important; inset: 0 !important; width: 100vw !important; height: 100vh !important;",
      "  margin: 0 !important; padding: 0 !important; border: none !important; border-radius: 0 !important;",
      "  overflow: hidden !important; display: block !important;",
      "  background: radial-gradient(ellipse 75% 65% at 50% 42%, #1e3a4c 0%, #132533 60%, #0b1620 100%) !important;",
      "  font-family: Arial, Helvetica, sans-serif !important;",
      "}",
      "body > :not(.shell):not(#epHudRoot), .shell > :not(.stage), .stage > :not(#viewport) { display: none !important; }",
      "#viewport > :not(canvas):not(#epOverlaySvg):not(#epLabelLayer) { display: none !important; }",
      "#viewport canvas { width: 100% !important; height: 100% !important; display: block !important; }",

      /* SVG Leader Line & Label Layer */
      "#epOverlaySvg { position: fixed; inset: 0; width: 100%; height: 100%; pointer-events: none; z-index: 20; }",
      "#epLabelLayer { position: fixed; inset: 0; pointer-events: none; z-index: 45; }",
      ".ep-pt-tag {",
      "  position: absolute; pointer-events: auto; cursor: pointer;",
      "  display: inline-flex; align-items: center; gap: 6px;",
      "  padding: 4px 9px; border-radius: 999px;",
      "  background: rgba(11, 22, 32, 0.88); color: #f8fafc;",
      "  border: 1.5px solid #0d9488; box-shadow: 0 4px 14px rgba(0,0,0,0.35);",
      "  font-size: 12px; font-weight: 700; line-height: 1.2; white-space: nowrap;",
      "  transition: transform 0.15s ease, box-shadow 0.15s ease, opacity 0.15s ease;",
      "  user-select: none;",
      "}",
      ".ep-pt-tag:hover { transform: scale(1.06); box-shadow: 0 6px 18px rgba(0,0,0,0.5); z-index: 30; }",
      ".ep-pt-tag.is-selected { box-shadow: 0 0 0 2.5px #ffffff, 0 6px 20px rgba(0,0,0,0.55); z-index: 32; }",
      ".ep-pt-tag.is-occluded { border-style: dashed; opacity: 0.62; }",
      ".ep-pt-dot { width: 8px; height: 8px; border-radius: 50%; flex: 0 0 auto; }",
      ".ep-pt-badge { font-size: 10px; font-weight: 700; padding: 1px 6px; border-radius: 999px; }",

      /* HUD Root */
      "#epHudRoot { position: fixed; inset: 0; pointer-events: none; z-index: 50; font-family: Arial, Helvetica, sans-serif; }",

      /* Top-left Case Banner */
      ".ep-case-pill {",
      "  position: fixed; top: 12px; left: 12px; pointer-events: auto;",
      "  display: flex; align-items: center; justify-content: flex-start; gap: 8px;",
      "  max-width: calc(100vw - 24px);",
      "  padding: 7px 13px; border-radius: 10px;",
      "  background: rgba(11, 22, 32, 0.86); backdrop-filter: blur(8px);",
      "  border: 1px solid rgba(148, 163, 184, 0.28); color: #f1f5f9;",
      "  font-size: 12.5px; font-weight: 700; box-shadow: 0 4px 16px rgba(0,0,0,0.3);",
      "  text-align: left;",
      "}",
      ".ep-case-pill.has-card-open { max-width: calc(100vw - 388px); }",
      ".ep-case-pill .ep-live-dot { width: 8px; height: 8px; border-radius: 50%; background: #14b8a6; box-shadow: 0 0 8px #14b8a6; flex: 0 0 auto; }",
      "#epCaseTitle { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: left; }",
      ".ep-case-count { font-size: 11px; font-weight: 600; color: #99f6e4; background: rgba(13,148,136,0.22); padding: 2px 7px; border-radius: 999px; flex: 0 0 auto; white-space: nowrap; }",

      /* Bottom HUD Dock */
      ".ep-hud-dock {",
      "  position: fixed; bottom: 12px; left: 50%; transform: translateX(-50%);",
      "  pointer-events: auto; display: flex; flex-direction: column; align-items: center; gap: 6px;",
      "  width: max-content; max-width: calc(100vw - 24px);",
      "}",
      ".ep-hud-row {",
      "  display: flex; flex-wrap: wrap; justify-content: center; align-items: center; gap: 5px;",
      "  padding: 5px 8px; border-radius: 12px;",
      "  background: rgba(11, 22, 32, 0.86); backdrop-filter: blur(8px);",
      "  border: 1px solid rgba(148, 163, 184, 0.25); box-shadow: 0 6px 20px rgba(0,0,0,0.35);",
      "}",
      ".ep-btn {",
      "  appearance: none; border: 1px solid rgba(148, 163, 184, 0.3); border-radius: 8px;",
      "  background: rgba(30, 41, 59, 0.85); color: #e2e8f0;",
      "  padding: 5px 10px; font-size: 12px; font-weight: 700; cursor: pointer;",
      "  font-family: Arial, Helvetica, sans-serif; transition: all 0.15s ease; white-space: nowrap;",
      "}",
      ".ep-btn:hover { background: #0f766e; border-color: #2dd4bf; color: #ffffff; }",
      ".ep-btn.is-active { background: #0d9488; border-color: #5eead4; color: #ffffff; }",
      ".ep-btn-lock {",
      "  background: rgba(15, 23, 42, 0.72); color: #94a3b8; border-color: rgba(148, 163, 184, 0.22);",
      "  border-style: dashed; padding: 5px 8px; font-size: 11.5px;",
      "}",
      ".ep-btn-lock:hover { background: rgba(51, 65, 85, 0.85); color: #fef3c7; border-color: #f59e0b; }",

      /* Legend Bottom-Left */
      ".ep-legend {",
      "  position: fixed; bottom: 12px; left: 12px; pointer-events: auto;",
      "  display: flex; gap: 10px; padding: 6px 11px; border-radius: 9px;",
      "  background: rgba(11, 22, 32, 0.82); border: 1px solid rgba(148, 163, 184, 0.24);",
      "  color: #e2e8f0; font-size: 11.5px; font-weight: 700;",
      "}",
      ".ep-legend-item { display: inline-flex; align-items: center; gap: 5px; }",
      ".ep-legend-dot { width: 9px; height: 9px; border-radius: 50%; }",

      /* Detail Card Top-Right */
      ".ep-detail-card {",
      "  position: fixed; top: 12px; right: 12px; width: 356px; max-width: calc(100vw - 24px);",
      "  max-height: calc(100vh - 118px); overflow-y: auto; pointer-events: auto;",
      "  background: rgba(255, 255, 255, 0.98); color: #1e293b;",
      "  border-radius: 14px; border: 1.5px solid #cbd5e1;",
      "  box-shadow: 0 14px 36px rgba(0, 0, 0, 0.45); padding: 14px 15px;",
      "  display: none; z-index: 70;",
      "}",
      ".ep-detail-card.is-open { display: block; }",
      ".ep-detail-head { display: flex; justify-content: space-between; align-items: flex-start; gap: 8px; border-bottom: 1px solid #e2e8f0; padding-bottom: 9px; margin-bottom: 10px; }",
      ".ep-detail-title { font-size: 15.5px; font-weight: 700; color: #0f172a; margin: 0; line-height: 1.3; }",
      ".ep-detail-sub { font-size: 12px; color: #475569; margin-top: 4px; display: flex; flex-wrap: wrap; align-items: center; gap: 5px; }",
      ".ep-detail-close { border: none; background: #f1f5f9; color: #334155; width: 26px; height: 26px; border-radius: 50%; font-size: 15px; font-weight: 700; cursor: pointer; flex: 0 0 auto; }",
      ".ep-detail-close:hover { background: #e2e8f0; }",
      ".ep-sec { margin-bottom: 11px; }",
      ".ep-sec:last-child { margin-bottom: 0; }",
      ".ep-sec-lbl { font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.4px; color: #0f766e; margin-bottom: 5px; }",
      ".ep-sec-box { font-size: 12.5px; line-height: 1.5; color: #1e293b; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 9px; padding: 9px 10px; }",
      ".ep-chip-row { display: flex; flex-wrap: wrap; gap: 4px; margin-top: 6px; }",
      ".ep-chip { display: inline-block; font-size: 10.5px; font-weight: 700; padding: 2px 7px; border-radius: 999px; color: #ffffff; }",
      ".ep-ex-badge { display: inline-block; font-size: 11px; font-weight: 700; padding: 2px 8px; border-radius: 999px; background: #fef3c7; color: #92400e; border: 1px solid #f59e0b; margin-bottom: 5px; }",

      /* WHO Anatomy Figure + Zoom Lightbox */
      ".ep-who-fig-wrap { margin-bottom: 8px; background: #ffffff; border: 1px solid #cbd5e1; border-radius: 9px; padding: 6px; text-align: center; cursor: zoom-in; transition: border-color 0.15s ease, box-shadow 0.15s ease; }",
      ".ep-who-fig-wrap:hover { border-color: #0d9488; box-shadow: 0 4px 12px rgba(13,148,136,0.16); }",
      ".ep-who-img { width: 100%; max-height: 190px; object-fit: contain; display: block; margin: 0 auto; border-radius: 6px; background: #ffffff; }",
      ".ep-who-zoom-hint { font-size: 11px; color: #0f766e; font-weight: 600; margin-top: 5px; }",
      ".ep-who-note { margin-top: 7px; padding-top: 7px; border-top: 1px dashed #cbd5e1; font-size: 12px; color: #334155; }",
      ".ep-who-en { margin-top: 6px; font-size: 11.5px; color: #64748b; font-style: italic; }",

      ".ep-who-lightbox { position: fixed; inset: 0; z-index: 120; background: rgba(7, 15, 24, 0.88); backdrop-filter: blur(4px); display: none; align-items: center; justify-content: center; flex-direction: column; padding: 18px; pointer-events: auto; }",
      ".ep-who-lightbox.is-open { display: flex; }",
      ".ep-who-lb-inner { position: relative; max-width: min(860px, 94vw); max-height: 86vh; background: #ffffff; border-radius: 14px; border: 2px solid #0d9488; padding: 12px; box-shadow: 0 20px 54px rgba(0,0,0,0.6); display: flex; flex-direction: column; align-items: center; }",
      ".ep-who-lb-img { max-width: 100%; max-height: calc(86vh - 82px); object-fit: contain; border-radius: 8px; display: block; }",
      ".ep-who-lb-cap { margin-top: 8px; font-size: 13px; font-weight: 700; color: #0f172a; text-align: center; }",
      ".ep-who-lb-close { position: absolute; top: -12px; right: -12px; width: 32px; height: 32px; border-radius: 50%; border: 2px solid #ffffff; background: #0f766e; color: #ffffff; font-size: 18px; font-weight: 700; cursor: pointer; box-shadow: 0 4px 12px rgba(0,0,0,0.4); }",

      /* Locked Feature Notice Toast */
      ".ep-lock-toast {",
      "  position: fixed; top: 58px; left: 50%; transform: translateX(-50%) translateY(-10px);",
      "  pointer-events: auto; opacity: 0; visibility: hidden;",
      "  max-width: min(520px, calc(100vw - 24px));",
      "  background: rgba(15, 23, 42, 0.96); color: #fef3c7;",
      "  border: 1.5px solid #f59e0b; border-radius: 12px;",
      "  padding: 11px 15px; box-shadow: 0 12px 30px rgba(0,0,0,0.48);",
      "  font-size: 13px; line-height: 1.45; font-weight: 600;",
      "  display: flex; align-items: center; gap: 10px;",
      "  transition: opacity 0.2s ease, transform 0.2s ease, visibility 0.2s ease;",
      "  z-index: 80;",
      "}",
      ".ep-lock-toast.is-show { opacity: 1; visibility: visible; transform: translateX(-50%) translateY(0); }",
      ".ep-lock-toast-close { border: none; background: rgba(255,255,255,0.12); color: #fef3c7; width: 24px; height: 24px; border-radius: 50%; cursor: pointer; font-weight: 700; flex: 0 0 auto; }",

      "@media (max-width: 768px) {",
      "  .ep-legend { display: none; }",
      "  .ep-detail-card { top: auto; bottom: 96px; right: 10px; left: 10px; width: auto; max-height: 44vh; }",
      "  .ep-btn { padding: 4px 8px; font-size: 11px; }",
      "}"
    ].join("\n");
    (document.head || document.documentElement).appendChild(style);
  }

  function buildHudDom() {
    const viewport = document.getElementById("viewport");
    if (viewport && !document.getElementById("epOverlaySvg")) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      svg.id = "epOverlaySvg";
      viewport.appendChild(svg);

      const lblLayer = document.createElement("div");
      lblLayer.id = "epLabelLayer";
      viewport.appendChild(lblLayer);
    }

    if (document.getElementById("epHudRoot")) return;
    const root = document.createElement("div");
    root.id = "epHudRoot";
    root.innerHTML = [
      '<div class="ep-case-pill" id="epCasePill">',
      '  <span class="ep-live-dot"></span>',
      '  <span id="epCaseTitle">' + escapeHtml(currentCaseTitle) + "</span>",
      '  <span class="ep-case-count" id="epCaseCount">0 huyệt mở khóa</span>',
      "</div>",

      '<div class="ep-lock-toast" id="epLockToast" role="status" aria-live="polite">',
      '  <span id="epLockToastMsg">' + escapeHtml(LOCKED_NOTICE_TEXT) + "</span>",
      '  <button type="button" class="ep-lock-toast-close" id="epLockToastClose" aria-label="Đóng">×</button>',
      "</div>",

      '<aside class="ep-detail-card" id="epDetailCard" aria-label="Chi tiết huyệt ca bệnh">',
      '  <div class="ep-detail-head">',
      '    <div><h3 class="ep-detail-title" id="epDetTitle"></h3><div class="ep-detail-sub" id="epDetSub"></div><div class="ep-chip-row" id="epDetSpecialRow"></div></div>',
      '    <button type="button" class="ep-detail-close" id="epDetClose" aria-label="Đóng">×</button>',
      "  </div>",
      '  <div id="epDetBody"></div>',
      "</aside>",

      '<div class="ep-who-lightbox" id="epWhoLightbox" role="dialog" aria-modal="true" aria-label="Phóng to tranh giải phẫu WHO">',
      '  <div class="ep-who-lb-inner">',
      '    <button type="button" class="ep-who-lb-close" id="epWhoLbClose" aria-label="Đóng ảnh">×</button>',
      '    <img id="epWhoLbImg" class="ep-who-lb-img" alt="Tranh giải phẫu WHO" />',
      '    <div id="epWhoLbCap" class="ep-who-lb-cap"></div>',
      "  </div>",
      "</div>",

      '<div class="ep-legend" aria-label="Chú thích màu thủ pháp">',
      '  <span class="ep-legend-item"><span class="ep-legend-dot" style="background:#ea580c"></span>Bổ</span>',
      '  <span class="ep-legend-item"><span class="ep-legend-dot" style="background:#0d9488"></span>Bình</span>',
      '  <span class="ep-legend-item"><span class="ep-legend-dot" style="background:#4f46e5"></span>Tả</span>',
      "</div>",

      '<div class="ep-hud-dock" id="epHudDock">',
      '  <div class="ep-hud-row" aria-label="Điều khiển góc nhìn 3D">',
      '    <button type="button" class="ep-btn" data-ep-cam="front">Trước</button>',
      '    <button type="button" class="ep-btn" data-ep-cam="back">Sau</button>',
      '    <button type="button" class="ep-btn" data-ep-cam="left">Trái</button>',
      '    <button type="button" class="ep-btn" data-ep-cam="right">Phải</button>',
      '    <button type="button" class="ep-btn" data-ep-cam="reset">Reset</button>',
      '    <button type="button" class="ep-btn" id="epBtnXray">Xuyên thấu</button>',
      "  </div>",
      '  <div class="ep-hud-row" aria-label="Tính năng nâng cao tạm khóa">',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="12 Kinh lạc">12 Kinh lạc 🔒</button>',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="Tìm 361 huyệt">Tìm 361 huyệt 🔒</button>',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="Đặc hiệu huyệt">Đặc hiệu huyệt 🔒</button>',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="Cách tính thốn">Cách tính thốn 🔒</button>',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="Cổ văn">Cổ văn 🔒</button>',
      '    <button type="button" class="ep-btn ep-btn-lock" data-ep-locked="Kim châm 3D">Kim châm 3D 🔒</button>',
      "  </div>",
      "</div>"
    ].join("");
    document.body.appendChild(root);

    // Gắn sự kiện nút camera
    root.querySelectorAll("[data-ep-cam]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        setCameraView(btn.getAttribute("data-ep-cam"));
      });
    });

    // Nút xuyên thấu
    const xrayBtn = document.getElementById("epBtnXray");
    if (xrayBtn) {
      xrayBtn.addEventListener("click", function () {
        toggleSeeThrough();
      });
    }

    // Các nút bị khóa 🔒
    root.querySelectorAll("[data-ep-locked]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        showLockedNotice(btn.getAttribute("data-ep-locked"));
      });
    });

    const closeToast = document.getElementById("epLockToastClose");
    if (closeToast) {
      closeToast.addEventListener("click", hideLockedNotice);
    }

    const closeDet = document.getElementById("epDetClose");
    if (closeDet) {
      closeDet.addEventListener("click", closeDetailCard);
    }

    const lb = document.getElementById("epWhoLightbox");
    const lbClose = document.getElementById("epWhoLbClose");
    if (lbClose) lbClose.addEventListener("click", closeWhoLightbox);
    if (lb) {
      lb.addEventListener("click", function (ev) {
        if (ev.target === lb) closeWhoLightbox();
      });
    }
    document.addEventListener("keydown", function (ev) {
      if (ev.key === "Escape") closeWhoLightbox();
    });
  }

  function closeDetailCard() {
    selectedCode = null;
    const card = document.getElementById("epDetailCard");
    if (card) card.classList.remove("is-open");
    const pill = document.getElementById("epCasePill");
    if (pill) pill.classList.remove("has-card-open");
    activeItems.forEach(function (it) {
      if (it.labelEl) it.labelEl.classList.remove("is-selected");
    });
  }

  function openWhoLightbox(src, cap) {
    const lb = document.getElementById("epWhoLightbox");
    const img = document.getElementById("epWhoLbImg");
    const capEl = document.getElementById("epWhoLbCap");
    if (!lb || !img) return;
    img.src = src;
    if (capEl) capEl.textContent = cap || "Tranh giải phẫu chuẩn WHO";
    lb.classList.add("is-open");
  }

  function closeWhoLightbox() {
    const lb = document.getElementById("epWhoLightbox");
    if (lb) lb.classList.remove("is-open");
  }

  function showLockedNotice(featureName) {
    const toast = document.getElementById("epLockToast");
    const msg = document.getElementById("epLockToastMsg");
    if (!toast || !msg) return;
    msg.textContent = LOCKED_NOTICE_TEXT;
    toast.classList.add("is-show");
    if (lockToastTimer) clearTimeout(lockToastTimer);
    lockToastTimer = setTimeout(hideLockedNotice, 4500);
    postToParent({ type: "EP_3D_LOCKED_CLICK", feature: featureName || "" });
  }

  function hideLockedNotice() {
    const toast = document.getElementById("epLockToast");
    if (toast) toast.classList.remove("is-show");
  }

  function setCameraView(dir) {
    const api = globalScope.__DCT_3D__;
    if (!api || !api.camera || !api.controls) return;
    const target = api.controls.target;
    const dist = Math.max(1.8, api.camera.position.distanceTo(target));
    if (dir === "reset" || dir === "front") {
      const vb = document.querySelector('[data-view="full"]');
      if (vb) {
        vb.click();
      } else {
        target.set(0, 0.9, 0);
        api.camera.position.set(0, 1.0, 2.55);
      }
    } else if (dir === "back") {
      const vb = document.querySelector('[data-view="back"]');
      if (vb) {
        vb.click();
      } else {
        api.camera.position.set(target.x, target.y + 0.08, target.z - dist);
      }
    } else if (dir === "left") {
      api.camera.position.set(target.x + dist, target.y + 0.08, target.z);
    } else if (dir === "right") {
      api.camera.position.set(target.x - dist, target.y + 0.08, target.z);
    }
    api.controls.update();
  }

  function toggleSeeThrough(forceVal) {
    const bSkin = document.getElementById("bSkin");
    if (bSkin) {
      const pressed = bSkin.getAttribute("aria-pressed") === "true";
      if (typeof forceVal === "boolean") {
        if (pressed !== forceVal) bSkin.click();
      } else {
        bSkin.click();
      }
      seeThroughOn = bSkin.getAttribute("aria-pressed") === "true";
    } else {
      seeThroughOn = typeof forceVal === "boolean" ? forceVal : !seeThroughOn;
    }
    const btn = document.getElementById("epBtnXray");
    if (btn) btn.classList.toggle("is-active", seeThroughOn);
  }

  function lockDefaultMeridians() {
    const api = globalScope.__DCT_3D__;
    if (!api) return;
    if (typeof api.setRxPulseSuppress === "function") api.setRxPulseSuppress(true);
    if (typeof api.setShowLabels === "function") api.setShowLabels(false);
    if (api.merL) api.merL.visible = false;
    if (api.merR) api.merR.visible = false;
    if (api.allGrpL) api.allGrpL.visible = false;
    if (api.allGrpR) api.allGrpR.visible = false;
    const origLabels = document.getElementById("labels");
    if (origLabels) origLabels.style.visibility = "hidden";
  }

  function collectBodyMeshes() {
    if (bodyMeshesCache && bodyMeshesCache.length) return bodyMeshesCache;
    const api = globalScope.__DCT_3D__;
    if (!api || !api.scene) return [];
    const list = [];
    api.scene.traverse(function (obj) {
      if (!obj || !obj.isMesh || !obj.geometry) return;
      // Bỏ qua các quả cầu huyệt & đường kinh
      let p = obj;
      while (p) {
        if (p === epGroup || p === api.merL || p === api.merR || p === api.allGrpL || p === api.allGrpR) return;
        p = p.parent;
      }
      const posAttr = obj.geometry.attributes && obj.geometry.attributes.position;
      if (posAttr && posAttr.count > 200) {
        list.push(obj);
      }
    });
    bodyMeshesCache = list;
    return list;
  }

  function isWorldPosOccluded(worldPos) {
    const api = globalScope.__DCT_3D__;
    if (!api || !api.camera || typeof THREE === "undefined") return false;
    const meshes = collectBodyMeshes();
    if (!meshes.length) return false;
    if (!sharedRaycaster) sharedRaycaster = new THREE.Raycaster();
    const camPos = api.camera.position;
    const dist = camPos.distanceTo(worldPos);
    if (dist <= 0.02) return false;
    const dir = worldPos.clone().sub(camPos).normalize();
    sharedRaycaster.set(camPos, dir);
    sharedRaycaster.near = 0.01;
    sharedRaycaster.far = dist - 0.018;
    const hits = sharedRaycaster.intersectObjects(meshes, false);
    return hits.length > 0;
  }

  function clearCasePoints() {
    const api = globalScope.__DCT_3D__;
    if (epGroup && api && api.scene) {
      api.scene.remove(epGroup);
      epGroup.traverse(function (o) {
        if (o.geometry) o.geometry.dispose();
        if (o.material) o.material.dispose();
      });
    }
    epGroup = null;
    activeItems = [];
    selectedCode = null;
    const svg = document.getElementById("epOverlaySvg");
    if (svg) svg.innerHTML = "";
    const layer = document.getElementById("epLabelLayer");
    if (layer) layer.innerHTML = "";
    const card = document.getElementById("epDetailCard");
    if (card) card.classList.remove("is-open");
  }

  function resolveWhoImagePath(rawPath) {
    const p = String(rawPath || "").trim();
    if (!p) return "";
    if (p.indexOf("Module_WHO/Images_WHO/") === 0) {
      return "Images_WHO/" + p.slice("Module_WHO/Images_WHO/".length);
    }
    if (p.indexOf("Images_WHO/") === 0) return p;
    return "Images_WHO/" + p;
  }

  function extractHanFromWhoTen(ten) {
    const m = String(ten || "").match(/[\u4e00-\u9fff]+/);
    return m ? m[0] : "";
  }

  function openPointDetail(item) {
    if (!item) return;
    selectedCode = item.code;
    activeItems.forEach(function (it) {
      if (it.labelEl) it.labelEl.classList.toggle("is-selected", it.code === selectedCode);
    });

    const card = document.getElementById("epDetailCard");
    const titleEl = document.getElementById("epDetTitle");
    const subEl = document.getElementById("epDetSub");
    const spRow = document.getElementById("epDetSpecialRow");
    const bodyEl = document.getElementById("epDetBody");
    if (!card || !titleEl || !subEl || !bodyEl) return;

    const inp = item.input || {};
    const whoMap = globalScope.WHO_DATA || {};
    const who = whoMap[item.code] || whoMap[item.canonical] || null;
    const isExtra = /^EX-/i.test(item.code) || !who;

    const displayName = inp.ten_huyet || (item.found && item.found.data && item.found.data.name) || item.code;
    const hanName = who && who.ten ? extractHanFromWhoTen(who.ten) : "";
    titleEl.textContent = displayName + " (" + item.code + ")" + (hanName ? " · " + hanName : "");
    subEl.innerHTML =
      (inp.kinh_lac ? "<span>" + escapeHtml(inp.kinh_lac) + "</span>" : "") +
      '<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-weight:700;color:#fff;background:' +
      item.style.css +
      '">Thủ pháp: ' +
      escapeHtml(item.style.label) +
      "</span>" +
      '<span style="display:inline-block;padding:2px 8px;border-radius:999px;font-weight:700;color:#0f172a;background:#e2e8f0;border:1px solid #cbd5e1;">Bên châm: ' +
      escapeHtml(item.sideInfo.label) +
      "</span>";

    // Nhãn Đặc hiệu huyệt đặt ngay phần đầu thẻ
    const spTags = getSpecialTags(item.code);
    if (spRow) {
      if (spTags.length) {
        spRow.style.display = "flex";
        spRow.innerHTML = spTags
          .map(function (t) {
            return '<span class="ep-chip" style="background:' + t.color + '">' + escapeHtml(t.label) + "</span>";
          })
          .join("");
      } else {
        spRow.style.display = "none";
        spRow.innerHTML = "";
      }
    }

    const parts = [];

    // 1. Vai trò & Thủ pháp trong ca (từ Google Sheets)
    const roleText = inp.vai_tro || inp.vi_tri_tac_dung || inp.ghi_chu || "Huyệt nằm trong phác đồ điều trị ca bệnh tuần này.";
    parts.push(
      '<div class="ep-sec">' +
        '<div class="ep-sec-lbl">1. Vai trò & Thủ pháp trong ca bệnh</div>' +
        '<div class="ep-sec-box">' +
        escapeHtml(roleText) +
        (inp.ghi_chu && inp.ghi_chu !== roleText ? '<div style="margin-top:5px;color:#475569;font-size:12px;">Ghi chú: ' + escapeHtml(inp.ghi_chu) + "</div>" : "") +
        "</div></div>"
    );

    // 2. Chuẩn Quốc Tế WHO (Tranh giải phẫu + Vị trí + Ghi chú WHO) hoặc Kỳ huyệt ngoài kinh
    if (who && who.vi_tri_vi) {
      const imgs = Array.isArray(who.hinh_anh) ? who.hinh_anh : [];
      const firstImg = imgs.length ? resolveWhoImagePath(imgs[0]) : "";
      const figCaption = displayName + " (" + item.code + ")" + (who.ten ? " — " + who.ten : "");
      const imgHtml = firstImg
        ? '<div class="ep-who-fig-wrap" id="epWhoFigBtn" data-src="' +
            escapeHtml(firstImg) +
            '" data-cap="' +
            escapeHtml(figCaption) +
            '">' +
            '<img class="ep-who-img" id="epWhoImg" src="' +
            escapeHtml(firstImg) +
            '" alt="Tranh giải phẫu WHO ' +
            escapeHtml(item.code) +
            '" />' +
            '<div class="ep-who-zoom-hint">🔍 Bấm vào ảnh để phóng to mốc giải phẫu WHO</div>' +
          "</div>"
        : "";

      parts.push(
        '<div class="ep-sec">' +
          '<div class="ep-sec-lbl">2. Chuẩn Quốc tế WHO' + (who.ten ? " — " + escapeHtml(who.ten) : "") + "</div>" +
          '<div class="ep-sec-box">' +
          imgHtml +
          "<div><strong>Vị trí chuẩn WHO:</strong> " + escapeHtml(who.vi_tri_vi) + "</div>" +
          (who.ghi_chu_vi ? '<div class="ep-who-note"><strong>Ghi chú WHO:</strong> ' + escapeHtml(who.ghi_chu_vi) + "</div>" : "") +
          (who.vi_tri_en ? '<div class="ep-who-en">' + escapeHtml(who.vi_tri_en) + "</div>" : "") +
          "</div></div>"
      );
    } else {
      const fallbackLoc = inp.vi_tri_tac_dung || inp.vai_tro || "Kỳ huyệt ngoài 14 kinh chính — định vị theo mốc giải phẫu lâm sàng trong hồ sơ ca bệnh.";
      parts.push(
        '<div class="ep-sec">' +
          '<div class="ep-sec-lbl">2. Định vị Giải phẫu (Google Sheets)</div>' +
          '<div class="ep-sec-box">' +
          (isExtra ? '<span class="ep-ex-badge">Kỳ huyệt ngoài kinh</span><br/>' : "") +
          escapeHtml(fallbackLoc) +
          "</div></div>"
      );
    }

    bodyEl.innerHTML = parts.join("");

    // Gắn sự kiện phóng to ảnh WHO Lightbox (nếu có)
    const figBtn = document.getElementById("epWhoFigBtn");
    if (figBtn) {
      figBtn.addEventListener("click", function () {
        openWhoLightbox(figBtn.getAttribute("data-src"), figBtn.getAttribute("data-cap"));
      });
    }

    card.classList.add("is-open");
    const pill = document.getElementById("epCasePill");
    if (pill) pill.classList.add("has-card-open");

    postToParent({
      type: "EP_3D_POINT_SELECTED",
      code: item.code,
      name: displayName,
      method: item.style.label
    });
  }

  function applyCasePoints(payload) {
    const api = globalScope.__DCT_3D__;
    if (!api || !api.scene || typeof THREE === "undefined") return { ok: false, lit: [], skipped: [] };

    lockDefaultMeridians();
    clearCasePoints();

    const list = Array.isArray(payload && payload.points) ? payload.points : [];
    currentCaseTitle = String((payload && payload.title) || "Phác đồ Ca bệnh 3D");
    const titleEl = document.getElementById("epCaseTitle");
    if (titleEl) titleEl.textContent = currentCaseTitle;

    epGroup = new THREE.Group();
    epGroup.name = "EP_CASE_POINTS_GROUP";
    api.scene.add(epGroup);

    const svg = document.getElementById("epOverlaySvg");
    const layer = document.getElementById("epLabelLayer");
    const lit = [];
    const skipped = [];
    const seen = new Set();

    list.forEach(function (pt) {
      const rawCode = typeof pt === "string" ? pt : pt.ma_huyet || pt.code || pt.id;
      const code = normCode(rawCode);
      if (!code || seen.has(code)) return;
      seen.add(code);

      const found = findPoint3D(code);
      if (!found) {
        skipped.push(code);
        return;
      }

      const inputObj = typeof pt === "object" && pt ? pt : { ma_huyet: code };
      const methodKey = normMethod(inputObj.thu_phap || inputObj.method);
      const st = METHOD_STYLE[methodKey] || METHOD_STYLE.binh;
      const pos = found.data.pos;
      const sideInfo = normSide(inputObj.ben_cham || inputObj.side, code, pos);
      const absX = Math.abs(pos[0]);

      // Quy ước giải phẫu 3D (mô hình quay mặt về +Z):
      // - Bên PHẢI giải phẫu (RIGHT / merR): x = -absX (phía trái màn hình người xem)
      // - Bên TRÁI giải phẫu (LEFT  / merL): x = +absX (phía phải màn hình người xem)
      let anchorPos = [pos[0], pos[1], pos[2]];
      const meshes = [];
      function addSphereAt(x, y, z, scale) {
        const coreGeo = new THREE.SphereGeometry(0.0095 * scale, 20, 14);
        const coreMat = new THREE.MeshBasicMaterial({
          color: st.hex,
          transparent: true,
          opacity: 1,
          depthTest: false
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        core.position.set(x, y, z);
        core.renderOrder = 90;
        core.userData = { epCode: code };
        epGroup.add(core);

        const haloGeo = new THREE.SphereGeometry(0.0175 * scale, 16, 12);
        const haloMat = new THREE.MeshBasicMaterial({
          color: st.hex,
          transparent: true,
          opacity: 0.34,
          depthTest: false
        });
        const halo = new THREE.Mesh(haloGeo, haloMat);
        halo.position.set(x, y, z);
        halo.renderOrder = 89;
        halo.userData = { epCode: code };
        epGroup.add(halo);
        meshes.push({ core: core, halo: halo });
      }

      if (sideInfo.key === "MID") {
        anchorPos = [pos[0], pos[1], pos[2]];
        addSphereAt(anchorPos[0], anchorPos[1], anchorPos[2], 1.0);
      } else if (sideInfo.key === "RIGHT") {
        anchorPos = [-absX, pos[1], pos[2]];
        addSphereAt(anchorPos[0], anchorPos[1], anchorPos[2], 1.0);
      } else if (sideInfo.key === "LEFT") {
        anchorPos = [absX, pos[1], pos[2]];
        addSphereAt(anchorPos[0], anchorPos[1], anchorPos[2], 1.0);
      } else {
        // BOTH: phát sáng cả 2 bên giải phẫu, neo Leader Line tại bên Trái (+absX)
        anchorPos = [absX, pos[1], pos[2]];
        addSphereAt(absX, pos[1], pos[2], 1.0);
        addSphereAt(-absX, pos[1], pos[2], 0.92);
      }
      const posVec = new THREE.Vector3(anchorPos[0], anchorPos[1], anchorPos[2]);

      // Tạo SVG Leader Line + chấm neo
      let lineEl = null;
      let dotEl = null;
      if (svg) {
        lineEl = document.createElementNS("http://www.w3.org/2000/svg", "polyline");
        lineEl.setAttribute("fill", "none");
        lineEl.setAttribute("stroke", st.css);
        lineEl.setAttribute("stroke-width", "1.6");
        lineEl.setAttribute("stroke-opacity", "0.92");
        svg.appendChild(lineEl);

        dotEl = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        dotEl.setAttribute("r", "3.2");
        dotEl.setAttribute("fill", st.css);
        svg.appendChild(dotEl);
      }

      // Tạo thẻ nhãn bấm được (hiển thị rõ Bên châm & Thủ pháp)
      const labelEl = document.createElement("button");
      labelEl.type = "button";
      labelEl.className = "ep-pt-tag";
      labelEl.style.borderColor = st.css;
      labelEl.setAttribute("data-ep-point", code);
      labelEl.setAttribute("data-ep-side", sideInfo.key);
      const shortName = inputObj.ten_huyet || (found.data && found.data.name) || code;
      labelEl.innerHTML =
        '<span class="ep-pt-dot" style="background:' + st.css + '"></span>' +
        "<span>" + escapeHtml(shortName) + " (" + escapeHtml(code) + ") · " + escapeHtml(sideInfo.shortLabel) + "</span>" +
        '<span class="ep-pt-badge" style="background:' + st.bg + ";color:#fff;border:1px solid " + st.border + '">' + escapeHtml(st.label) + "</span>";

      const itemObj = {
        code: code,
        canonical: found.canonical,
        found: found,
        input: inputObj,
        methodKey: methodKey,
        sideInfo: sideInfo,
        style: st,
        posVec: posVec,
        meshes: meshes,
        labelEl: labelEl,
        lineEl: lineEl,
        dotEl: dotEl,
        occluded: false
      };

      labelEl.addEventListener("click", function (ev) {
        ev.stopPropagation();
        openPointDetail(itemObj);
      });
      if (layer) layer.appendChild(labelEl);

      activeItems.push(itemObj);
      lit.push(code);
    });

    const countEl = document.getElementById("epCaseCount");
    if (countEl) countEl.textContent = lit.length + " huyệt mở khóa";

    return { ok: lit.length > 0, lit: lit, skipped: skipped };
  }

  function updateLeaderLinesLoop() {
    rafId = requestAnimationFrame(updateLeaderLinesLoop);
    const api = globalScope.__DCT_3D__;
    if (!api || !api.camera || !activeItems.length) return;

    const w = globalScope.innerWidth || 1280;
    const h = globalScope.innerHeight || 720;
    const detailCard = document.getElementById("epDetailCard");
    const isCardOpen = !!(detailCard && detailCard.classList.contains("is-open") && w > 768);
    const cardW = isCardOpen ? (detailCard.offsetWidth || 356) : 0;
    const safeRightMargin = isCardOpen ? cardW + 26 : (w < 640 ? 10 : 28);
    const leftGroup = [];
    const rightGroup = [];

    activeItems.forEach(function (it) {
      const proj = it.posVec.clone().project(api.camera);
      const sx = (proj.x * 0.5 + 0.5) * w;
      const sy = (-proj.y * 0.5 + 0.5) * h;
      const occluded = isWorldPosOccluded(it.posVec);
      it.occluded = occluded;

      // Cập nhật độ mờ quả cầu theo xuyên thấu / bị che khuất
      const coreOp = occluded ? (seeThroughOn ? 0.6 : 0.35) : 1.0;
      const haloOp = occluded ? (seeThroughOn ? 0.22 : 0.12) : 0.34;
      it.meshes.forEach(function (m) {
        if (m.core && m.core.material) m.core.material.opacity = coreOp;
        if (m.halo && m.halo.material) m.halo.material.opacity = haloOp;
      });

      const rec = { item: it, sx: sx, sy: sy, ty: Math.max(66, Math.min(h - 158, sy)) };
      const lblW = (it.labelEl && it.labelEl.offsetWidth) || 145;
      // Khi thẻ WHO đang mở ở bên phải, nếu không gian bên phải chật -> tự dạt nhãn sang bên trái thoáng rộng
      if (isCardOpen && (sx + 32 + lblW > w - safeRightMargin)) {
        leftGroup.push(rec);
      } else if (sx < w * 0.5) {
        leftGroup.push(rec);
      } else {
        rightGroup.push(rec);
      }
    });

    // Thuật toán chống đè Y hai bên trái / phải
    function resolveVerticalOverlap(group) {
      group.sort(function (a, b) { return a.ty - b.ty; });
      const minGap = 36;
      for (let i = 1; i < group.length; i++) {
        if (group[i].ty - group[i - 1].ty < minGap) {
          group[i].ty = group[i - 1].ty + minGap;
        }
      }
      const maxY = h - 158;
      if (group.length && group[group.length - 1].ty > maxY) {
        group[group.length - 1].ty = maxY;
        for (let i = group.length - 2; i >= 0; i--) {
          if (group[i + 1].ty - group[i].ty < minGap) {
            group[i].ty = group[i + 1].ty - minGap;
          }
        }
      }
    }

    resolveVerticalOverlap(leftGroup);
    resolveVerticalOverlap(rightGroup);

    function placeGroup(group, isLeft) {
      const marginX = w < 640 ? 10 : 28;
      const maxRightEdge = w - safeRightMargin;
      group.forEach(function (rec) {
        const it = rec.item;
        const lbl = it.labelEl;
        if (!lbl) return;
        const lblW = lbl.offsetWidth || 130;
        const lblH = lbl.offsetHeight || 26;
        const tx = isLeft
          ? Math.max(marginX, Math.min(rec.sx - lblW - 36, w * 0.30 - lblW))
          : Math.min(maxRightEdge - lblW, Math.max(rec.sx + 36, w * 0.64));
        const clampedTx = isLeft
          ? Math.max(8, Math.min(maxRightEdge - lblW, tx))
          : Math.max(8, Math.min(maxRightEdge - lblW, tx));

        lbl.style.left = clampedTx.toFixed(1) + "px";
        lbl.style.top = (rec.ty - lblH / 2).toFixed(1) + "px";
        lbl.classList.toggle("is-occluded", it.occluded);

        if (it.lineEl && it.dotEl) {
          const anchorX = isLeft ? clampedTx + lblW : clampedTx;
          const anchorY = rec.ty;
          const elbowX = isLeft ? Math.min(rec.sx - 14, anchorX + 16) : Math.max(rec.sx + 14, anchorX - 16);
          it.lineEl.setAttribute(
            "points",
            rec.sx.toFixed(1) + "," + rec.sy.toFixed(1) + " " +
            elbowX.toFixed(1) + "," + anchorY.toFixed(1) + " " +
            anchorX.toFixed(1) + "," + anchorY.toFixed(1)
          );
          if (it.occluded) {
            it.lineEl.setAttribute("stroke-dasharray", "4 4");
            it.lineEl.setAttribute("stroke-opacity", "0.52");
          } else {
            it.lineEl.removeAttribute("stroke-dasharray");
            it.lineEl.setAttribute("stroke-opacity", "0.92");
          }
          it.dotEl.setAttribute("cx", rec.sx.toFixed(1));
          it.dotEl.setAttribute("cy", rec.sy.toFixed(1));
          it.dotEl.setAttribute("fill-opacity", it.occluded ? "0.48" : "1");
        }
      });
    }

    placeGroup(leftGroup, true);
    placeGroup(rightGroup, false);
  }

  function bindCanvasPointPicker() {
    const viewport = document.getElementById("viewport");
    if (!viewport) return;
    let downX = 0;
    let downY = 0;

    viewport.addEventListener("pointerdown", function (ev) {
      downX = ev.clientX;
      downY = ev.clientY;
    }, true);

    viewport.addEventListener("pointerup", function (ev) {
      if (Math.hypot(ev.clientX - downX, ev.clientY - downY) > 6) return;
      if (!epGroup || !activeItems.length || !globalScope.__DCT_3D__ || typeof THREE === "undefined") return;
      const api = globalScope.__DCT_3D__;
      const rect = viewport.getBoundingClientRect();
      const ndc = new THREE.Vector2(
        ((ev.clientX - rect.left) / rect.width) * 2 - 1,
        -((ev.clientY - rect.top) / rect.height) * 2 + 1
      );
      if (!sharedRaycaster) sharedRaycaster = new THREE.Raycaster();
      sharedRaycaster.setFromCamera(ndc, api.camera);
      sharedRaycaster.near = 0.01;
      sharedRaycaster.far = 100;
      const hits = sharedRaycaster.intersectObjects(epGroup.children, false);
      if (hits.length) {
        const hitCode = hits[0].object && hits[0].object.userData && hits[0].object.userData.epCode;
        const found = activeItems.find(function (it) { return it.code === hitCode; });
        if (found) {
          ev.stopPropagation();
          openPointDetail(found);
        }
      }
    }, true);
  }

  // Lắng nghe thông điệp từ trang E-Portfolio cha
  globalScope.addEventListener("message", function (ev) {
    const data = ev && ev.data;
    if (!data || typeof data !== "object" || typeof data.type !== "string") return;

    if (data.type === "SET_CASE_POINTS" || data.type === "EP_3D_SET_CASE_POINTS") {
      const res = applyCasePoints(data);
      postToParent({
        type: "EP_3D_ACK",
        action: "SET_CASE_POINTS",
        ok: res.ok,
        lit: res.lit,
        skipped: res.skipped
      });
    } else if (data.type === "EP_3D_SET_VIEW") {
      setCameraView(data.view || "front");
    } else if (data.type === "EP_3D_TOGGLE_XRAY") {
      toggleSeeThrough(data.on);
    } else if (data.type === "EP_3D_SELECT_POINT" && data.code) {
      const u = normCode(data.code);
      const found = activeItems.find(function (it) { return it.code === u; });
      if (found) openPointDetail(found);
    }
  });

  // Expose API nội bộ gọn gàng cho kiểm thử & debug
  globalScope.__EP_3D_BRIDGE__ = {
    setCasePoints: applyCasePoints,
    openPointByCode: function (code) {
      const u = normCode(code);
      const found = activeItems.find(function (it) { return it.code === u; });
      if (found) openPointDetail(found);
      return !!found;
    },
    getUnlockedCodes: function () {
      return activeItems.map(function (it) { return it.code; });
    },
    getPointMeta: function () {
      return activeItems.map(function (it) {
        return {
          code: it.code,
          sideKey: it.sideInfo.key,
          sideLabel: it.sideInfo.label,
          meshCount: it.meshes.length,
          anchorX: Number(it.posVec.x.toFixed(4))
        };
      });
    },
    setCameraView: setCameraView,
    toggleSeeThrough: toggleSeeThrough
  };

  function boot() {
    injectShowcaseStyles();
    buildHudDom();

    let tries = 0;
    const timer = setInterval(function () {
      tries += 1;
      if (globalScope.__DCT_3D__ && globalScope.__DCT_3D__.STATES) {
        clearInterval(timer);
        lockDefaultMeridians();
        bindCanvasPointPicker();
        try { globalScope.dispatchEvent(new Event("resize")); } catch (_) {}
        setTimeout(function () {
          lockDefaultMeridians();
          try { globalScope.dispatchEvent(new Event("resize")); } catch (_) {}
        }, 180);
        if (!rafId) rafId = requestAnimationFrame(updateLeaderLinesLoop);
        postToParent({ type: "EP_3D_READY", source: "ep_3d_viewer" });
      } else if (tries >= 100) {
        clearInterval(timer);
        postToParent({ type: "EP_3D_READY", source: "ep_3d_viewer", fallback: true });
      }
    }, 100);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})(window);
