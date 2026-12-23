// 楊梅高中新聞時空膠囊 — Google Drive 同步腳本（Node 20，無外部相依）
// 用法：DRIVE_API_KEY=xxxx node scripts/sync.mjs [--strict]
// 沒有 API Key 或同步失敗時：保留既有 data/archive.json 不動，exit 0（--strict 時 exit 1），
// 讓 GitHub Pages 在尚未設定 Key 前也能正常部署。
import { readFile, writeFile, mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT_FOLDER_ID = process.env.DRIVE_FOLDER_ID || "13BCUSDr706Oahv922mA8EaUQfSoAPxsb";
const API_KEY = process.env.DRIVE_API_KEY || "";
const STRICT = process.argv.includes("--strict");
const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "data", "archive.json");
const FOLDER_MIME = "application/vnd.google-apps.folder";

function fail(message) {
  console.error("[sync] " + message);
  console.error("[sync] 保留既有 data/archive.json 不動，網站照常部署。");
  process.exit(STRICT ? 1 : 0);
}

async function listFolder(folderId) {
  const files = [];
  let pageToken = "";
  do {
    const params = new URLSearchParams({
      q: `'${folderId}' in parents and trashed=false`,
      pageSize: "1000",
      fields: "files(id,name,mimeType,webViewLink,size),nextPageToken",
      key: API_KEY,
    });
    if (pageToken) params.set("pageToken", pageToken);
    const res = await fetch("https://www.googleapis.com/drive/v3/files?" + params);
    if (!res.ok) throw new Error(`Drive API HTTP ${res.status}: ${(await res.text()).slice(0, 300)}`);
    const data = await res.json();
    files.push(...(data.files || []));
    pageToken = data.nextPageToken || "";
  } while (pageToken);
  return files;
}

// 檔名格式：日期_主題.pdf，容忍變體（2026.11.8主題.pdf、20211018_主題.png 等）
function parseName(name) {
  const base = name.replace(/\.[A-Za-z0-9]+$/, "");
  let m = base.match(/^(\d{4})[.\-_](\d{1,2})[.\-_](\d{1,2})[_\s\-]*(.*)$/);
  if (!m) m = base.match(/^(\d{4})(\d{2})(\d{2})[_\s\-]*(.*)$/);
  if (m) {
    const [, y, mo, d, t] = m;
    const dt = new Date(Date.UTC(+y, +mo - 1, +d));
    if (dt.getUTCFullYear() === +y && dt.getUTCMonth() === +mo - 1 && dt.getUTCDate() === +d) {
      return { date: `${y}-${String(+mo).padStart(2, "0")}-${String(+d).padStart(2, "0")}`, title: t.trim() || base };
    }
  }
  return { date: null, title: base };
}

async function main() {
  if (!API_KEY) fail("未設定 DRIVE_API_KEY，略過同步（設定方式見 README）。");
  let existing = null;
  try { existing = JSON.parse(await readFile(OUT, "utf8")); } catch { /* 第一次同步 */ }

  const rootItems = await listFolder(ROOT_FOLDER_ID);
  let emblemDriveId = null;
  const yearFolders = [];
  for (const item of rootItems) {
    if (item.mimeType === FOLDER_MIME) {
      const m = item.name.match(/(\d{4})/);
      if (m) yearFolders.push({ year: +m[1], id: item.id });
    } else if (item.name.includes("校徽")) {
      emblemDriveId = item.id;
    }
  }
  if (!yearFolders.length) throw new Error("根資料夾裡找不到任何年份資料夾，可能是資料夾未公開或 ID 不對。");

  const years = [];
  const clippings = [];
  for (const { year, id } of yearFolders.sort((a, b) => a.year - b.year)) {
    const files = (await listFolder(id)).filter(
      (f) => f.mimeType === "application/pdf" || f.mimeType.startsWith("image/")
    );
    for (const f of files) {
      const { date, title } = parseName(f.name);
      clippings.push({
        year, date, title, name: f.name, driveId: f.id,
        mimeType: f.mimeType, webViewLink: f.webViewLink || null,
        size: f.size ? Number(f.size) : null,
      });
    }
    years.push({ year, count: files.length });
    console.log(`[sync] ${year} 年：${files.length} 則`);
  }
  clippings.sort((a, b) => a.year - b.year || String(a.date || "").localeCompare(String(b.date || "")) || a.name.localeCompare(b.name, "zh-Hant"));

  const next = {
    syncedAt: new Date().toISOString(),
    sourceFolderId: ROOT_FOLDER_ID,
    emblemDriveId,
    years,
    clippings,
  };
  // 冪等：內容（除 syncedAt 外）沒變就不改檔，避免每天產生無意義 commit
  const strip = (o) => JSON.stringify({ ...o, syncedAt: null });
  if (existing && strip(existing) === strip(next)) {
    console.log(`[sync] 內容無變化（共 ${clippings.length} 則），不改檔。`);
    return;
  }
  await mkdir(dirname(OUT), { recursive: true });
  await writeFile(OUT, JSON.stringify(next, null, 2) + "\n", "utf8");
  console.log(`[sync] 完成：${years.length} 個年份、共 ${clippings.length} 則剪報，已寫入 data/archive.json。`);
}

main().catch((err) => fail("同步失敗：" + err.message));
