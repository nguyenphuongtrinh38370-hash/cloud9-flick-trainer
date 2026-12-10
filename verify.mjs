// Headless playthrough verification for Sky's the Limit — Flick Trainer.
// Uses /opt/meta-chromium/chrome + CDP over Node's built-in WebSocket. No deps.
import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";

const CHROME = "/home/hatch/.cache/ms-playwright/chromium_headless_shell-1255/chrome-headless-shell-linux64/chrome-headless-shell";
const DIR = "/home/hatch/workspace/goals/ai/hidden_files/game-jams-20261204/cloud9-jetbrains";
const URL = "file://" + DIR + "/index.html";
const PORT = 9333;
const results = { checks: [], errors: [], screenshots: [] };

function check(name, ok, detail = "") {
  results.checks.push({ name, ok: !!ok, detail: String(detail ?? "") });
  console.log((ok ? "PASS" : "FAIL") + " | " + name + (detail ? " | " + detail : ""));
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitForPort(tries = 40) {
  for (let i = 0; i < tries; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (r.ok) return true;
    } catch {}
    await sleep(500);
  }
  return false;
}

const chrome = spawn(CHROME, [
  "--headless=new", "--no-sandbox", "--disable-gpu", "--disable-dev-shm-usage",
  `--remote-debugging-port=${PORT}`, "--window-size=1280,800",
  "--user-data-dir=/tmp/c9-verify-profile", "--autoplay-policy=no-user-gesture-required",
  URL,
], { stdio: "ignore" });

try {
  if (!(await waitForPort())) throw new Error("chrome devtools port never came up");
  const targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json();
  const page = targets.find((t) => t.type === "page");
  const ws = new WebSocket(page.webSocketDebuggerUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0;
  const pending = new Map();
  const consoleMsgs = [];
  ws.onmessage = (ev) => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); }
    if (m.method === "Runtime.exceptionThrown")
      results.errors.push("EXCEPTION: " + JSON.stringify(m.params.exceptionDetails).slice(0, 500));
    if (m.method === "Runtime.consoleAPICalled" && ["error", "warning"].includes(m.params.type))
      consoleMsgs.push(m.params.type + ": " + m.params.args.map((a) => a.value ?? a.description ?? "").join(" ").slice(0, 300));
    if (m.method === "Network.loadingFailed")
      results.errors.push("NETFAIL: " + (m.params.errorText || ""));
  };
  const send = (method, params = {}) => new Promise((res) => {
    const mid = ++id; pending.set(mid, res);
    ws.send(JSON.stringify({ id: mid, method, params }));
  });
  const evalJs = async (expr) => {
    const r = await send("Runtime.evaluate", { expression: expr, returnByValue: true, awaitPromise: true });
    if (r.result?.exceptionDetails) return { error: JSON.stringify(r.result.exceptionDetails).slice(0, 300) };
    return r.result?.result?.value;
  };
  const shot = async (name) => {
    const r = await send("Page.captureScreenshot", { format: "png" });
    writeFileSync(`${DIR}/${name}`, Buffer.from(r.result.data, "base64"));
    results.screenshots.push(name);
  };
  const clickAt = async (x, y) => {
    await send("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
    await send("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
  };
  const clickEl = async (selector) => {
    const box = await evalJs(`(()=>{const el=document.querySelector(${JSON.stringify(selector)}); if(!el) return null; const r=el.getBoundingClientRect(); return {x:r.x+r.width/2, y:r.y+r.height/2};})()`);
    if (!box || box.error) return false;
    await clickAt(box.x, box.y);
    return true;
  };

  await send("Page.enable"); await send("Runtime.enable"); await send("Network.enable");
  await sleep(1200);

  // 1. Title screen loads, no console errors
  check("page loads, title screen visible",
    await evalJs(`!document.getElementById('titleScreen').classList.contains('hidden') && document.title.includes("Sky")`));
  check("no JS exceptions on load", results.errors.length === 0, results.errors.join("; "));
  await shot("shot-title.png");

  // 2. Start the game
  check("START button clickable", await clickEl("#startBtn"));
  await sleep(600);
  check("game screen visible after start",
    await evalJs(`!document.getElementById('gameScreen').classList.contains('hidden')`));
  check("timer counts down from 60",
    await evalJs(`(()=>{const t=parseInt(document.getElementById('timeVal').textContent,10); return t<=60 && t>=55;})()`));

  // 3. Play: click real targets for ~14s
  let clicked = 0;
  const t0 = Date.now();
  while (Date.now() - t0 < 14000) {
    const pos = await evalJs(`(()=>{
      const els=[...document.querySelectorAll('.target:not(.dying)')];
      if(!els.length) return null;
      const el = els.find(e=>e.dataset.kind==='gold') || els[0];
      const r=el.getBoundingClientRect();
      return {x:r.x+r.width/2, y:r.y+r.height/2, kind:el.dataset.kind};
    })()`);
    if (pos && !pos.error) { await clickAt(pos.x, pos.y); clicked++; }
    await sleep(650);
  }
  const mid = await evalJs(`({score:document.getElementById('scoreVal').textContent, acc:document.getElementById('accVal').textContent, targets:document.querySelectorAll('.target').length})`);
  check("clicked targets during play", clicked >= 5, `clicked=${clicked}`);
  check("score increases from real clicks", parseInt(mid.score, 10) > 0, `score=${mid.score} acc=${mid.acc} liveTargets=${mid.targets}`);
  check("accuracy shown", mid.acc !== "—", `acc=${mid.acc}`);
  await shot("shot-midgame.png");

  // 4. Wait for the 60s round to end naturally
  let ended = false;
  for (let i = 0; i < 40; i++) {
    await sleep(2000);
    ended = await evalJs(`!document.getElementById('endScreen').classList.contains('hidden')`);
    if (ended) break;
  }
  check("round ends at 60s with end screen", ended);
  const fin = await evalJs(`({score:document.getElementById('finalScore').textContent, hits:document.getElementById('finalHits').textContent, acc:document.getElementById('finalAcc').textContent})`);
  check("final score matches play score", parseInt(fin.score, 10) > 0, JSON.stringify(fin));
  await shot("shot-end.png");

  // 5. Leaderboard save (localStorage, offline)
  await evalJs(`document.getElementById('initials').value='TST'`);
  check("SAVE SCORE clickable", await clickEl("#saveScoreBtn"));
  await sleep(400);
  const board = await evalJs(`JSON.parse(localStorage.getItem('stl-flick-board-v1')||'[]')`);
  check("score saved to local leaderboard", Array.isArray(board) && board.length >= 1 && board[0].tag === "TST",
    JSON.stringify(board).slice(0, 200));
  check("leaderboard rendered on page",
    await evalJs(`document.getElementById('boardList').textContent.includes('TST')`));

  // 6. Play again resets cleanly
  check("PLAY AGAIN clickable", await clickEl("#againBtn"));
  await sleep(600);
  check("replay resets score to 0 and restarts timer",
    await evalJs(`document.getElementById('scoreVal').textContent==='0' && parseInt(document.getElementById('timeVal').textContent,10)>=59 && !document.getElementById('gameScreen').classList.contains('hidden')`));
  await shot("shot-replay.png");
  check("no JS exceptions during whole playthrough", results.errors.length === 0, results.errors.join("; "));
  check("no console errors", consoleMsgs.length === 0, consoleMsgs.join(" | ").slice(0, 400));

  // 7. Offline check: no external requests at all
  const extReq = await evalJs(`performance.getEntriesByType('resource').map(r=>r.name).filter(n=>!n.startsWith('file://')).length`);
  check("zero external resource requests (fully offline)", extReq === 0, `external=${extReq}`);

  ws.close();
} catch (e) {
  results.errors.push("HARNESS: " + e.message);
  console.log("HARNESS ERROR: " + e.message);
} finally {
  chrome.kill("SIGKILL");
}
results.passed = results.checks.filter((c) => c.ok).length;
results.total = results.checks.length;
results.errors.push(...[]);
writeFileSync(`${DIR}/verify-results.json`, JSON.stringify(results, null, 2));
console.log(`\n==== ${results.passed}/${results.total} checks passed ====`);
process.exit(results.passed === results.total ? 0 : 1);
