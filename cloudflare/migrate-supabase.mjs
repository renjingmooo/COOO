import { createWriteStream, mkdirSync, renameSync, rmSync } from "node:fs";
import { pipeline } from "node:stream/promises";
import { Readable } from "node:stream";
import { stdin, stdout } from "node:process";
import { randomUUID } from "node:crypto";
import { dirname, extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const here = dirname(fileURLToPath(import.meta.url));
const workerDir = join(here, "worker");
const privateDir = join(here, "private-data");
const bucket = "cooo-private-album";
const supabaseUrl = "https://jsibokruztczofnatgqy.supabase.co";
const anonKey = "sb_publishable_95ekX_SCl4A-TQNLp0-H7w_0Gt1F_Q2";

function askSecret(prompt) {
  return new Promise((resolvePrompt, rejectPrompt) => {
    stdout.write(prompt);
    if (!stdin.isTTY) {
      rejectPrompt(new Error("请在 Mac 的终端 App 里运行迁移程序。"));
      return;
    }
    const wasRaw = stdin.isRaw;
    let value = "";
    const cleanup = () => {
      stdin.removeListener("data", onData);
      stdin.setRawMode(Boolean(wasRaw));
      stdout.write("\n");
    };
    const onData = (chunk) => {
      for (const character of String(chunk)) {
        if (character === "\u0003") {
          cleanup();
          rejectPrompt(new Error("已取消。"));
          return;
        }
        if (character === "\r" || character === "\n") {
          cleanup();
          resolvePrompt(value);
          return;
        }
        if (character === "\u007f" || character === "\b") {
          if (value.length) {
            value = value.slice(0, -1);
            stdout.write("\b \b");
          }
          continue;
        }
        value += character;
        stdout.write("*");
      }
    };
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

function runWrangler(args) {
  return new Promise((resolveRun, rejectRun) => {
    const child = spawn("npx", ["wrangler", ...args], { cwd: workerDir, stdio: "inherit" });
    child.once("error", rejectRun);
    child.once("exit", (code) => code === 0 ? resolveRun() : rejectRun(new Error(`Wrangler exited with code ${code}`)));
  });
}

function extensionFor(item, contentType) {
  const fromCaption = extname(String(item.caption || "")).toLowerCase();
  if (/^\.(jpe?g|png|webp|heic|gif|mp4|mov|webm|m4v)$/.test(fromCaption)) return fromCaption;
  const mime = contentType.split(";")[0].toLowerCase();
  const known = { "image/jpeg": ".jpg", "image/png": ".png", "image/webp": ".webp", "image/heic": ".heic", "image/gif": ".gif", "video/mp4": ".mp4", "video/quicktime": ".mov", "video/webm": ".webm" };
  return known[mime] || (item.type === "video" ? ".mp4" : ".jpg");
}

async function downloadTo(url, path) {
  const response = await fetch(url);
  if (!response.ok || !response.body) return { status: response.status };
  const contentType = response.headers.get("content-type") || "application/octet-stream";
  await pipeline(Readable.fromWeb(response.body), createWriteStream(path));
  return { contentType };
}

async function unlockAlbum(answer) {
  const response = await fetch(`${supabaseUrl}/functions/v1/unlock-album`, {
    method: "POST",
    headers: { "Content-Type": "application/json", apikey: anonKey, Authorization: `Bearer ${anonKey}` },
    body: JSON.stringify({ answer }),
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(response.status === 401 ? "Supabase 暗号校验失败；请确认项目已恢复且暗号正确。" : `Supabase 返回 HTTP ${response.status}。`);
  if (!Array.isArray(data.memories)) throw new Error("Supabase 没有返回相册清单。");
  return data.memories;
}

async function main() {
  const answer = await askSecret("请输入当前小窝拼音暗号（输入时只显示星号，不会写入文件）：");
  if (!answer.trim()) throw new Error("暗号不能为空。");
  mkdirSync(privateDir, { recursive: true });
  let currentMemories = await unlockAlbum(answer);

  const memories = [];
  let fileNumber = 0;
  for (let rowIndex = 0; rowIndex < currentMemories.length; rowIndex += 1) {
    const row = currentMemories[rowIndex];
    const media = [];
    for (let mediaIndex = 0; mediaIndex < (row.media || []).length; mediaIndex += 1) {
      let oldItem = row.media[mediaIndex];
      if (!oldItem.url || !["image", "video"].includes(oldItem.type)) continue;
      fileNumber += 1;
      const id = randomUUID().replaceAll("-", "");
      const tempPath = join(privateDir, `${id}.download`);
      let downloaded = await downloadTo(oldItem.url, tempPath);
      if (downloaded.status === 401 || downloaded.status === 403) {
        currentMemories = await unlockAlbum(answer);
        oldItem = currentMemories[rowIndex]?.media?.[mediaIndex];
        if (!oldItem?.url) throw new Error("Supabase 临时链接过期，请重新运行迁移。");
        downloaded = await downloadTo(oldItem.url, tempPath);
      }
      if (downloaded.status || !downloaded.contentType) throw new Error(`下载 Supabase 文件失败（HTTP ${downloaded.status || "未知"}）。`);
      const contentType = downloaded.contentType;
      const ext = extensionFor(oldItem, contentType);
      const filePath = join(privateDir, `${id}${ext}`);
      rmSync(filePath, { force: true });
      renameSync(tempPath, filePath);
      const key = `objects/${id}${ext}`;
      await runWrangler(["r2", "object", "put", `${bucket}/${key}`, "--file", filePath, "--remote", "--content-type", contentType.split(";")[0]]);
      media.push({ id, key, type: oldItem.type, caption: oldItem.caption || "", contentType: contentType.split(";")[0] });
      console.log(`已搬运 ${fileNumber} 件：${row.title || "小窝回忆"}`);
    }
    memories.push({ id: row.id || randomUUID(), title: row.title || "一段私藏", place: row.place || "", date: row.date || "", story: row.story || "", category: row.category || "album", media });
  }

  const manifestPath = join(privateDir, "nest-index.json");
  await (await import("node:fs/promises")).writeFile(manifestPath, JSON.stringify({ memories }, null, 2), "utf8");
  await runWrangler(["r2", "object", "put", `${bucket}/nest/index.json`, "--file", manifestPath, "--remote", "--content-type", "application/json"]);
  console.log(`迁移完成：${fileNumber} 件媒体，${memories.length} 段回忆。`);
  console.log("本地下载副本保存在 cloudflare/private-data/（已排除 Git）；请确认网站正常后再决定是否清理。");
}

try { await main(); }
catch (error) { console.error(`\n迁移未完成：${error.message}`); process.exitCode = 1; }
