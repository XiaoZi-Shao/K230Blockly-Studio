const { app, BrowserWindow, Menu, dialog, shell, net, session } = require('electron');
const path = require('path');
const http = require('http');
const https = require('https');
const fs = require('fs');
const os = require('os');
const { spawn } = require('child_process');

const GITHUB_OWNER = 'XiaoZi-Shao';
const GITHUB_REPO = 'K230Blockly-Studio';
const GITHUB_BRANCH = 'main';
const ENGINE_VERSION = '3.9.1';

// 极致兼容性开关：禁用 GPU 硬件加速与混合显卡合成（彻底消除 AMD 7800X3D 核显/独显切换、老旧 20 年 CPU 核显驱动导致的黑块/白屏/闪烁）
app.disableHardwareAcceleration();
app.commandLine.appendSwitch('disable-gpu-compositing');


const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.gif': 'image/gif',
  '.mp3': 'audio/mpeg',
  '.py': 'text/plain; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.cur': 'image/x-icon',
  '.ico': 'image/x-icon'
};

let localServer = null;
let mainWin = null;
let bundledAppRoot = '';
let hotAppRoot = '';

function compareSemver(a, b) {
  const pa = String(a || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  const pb = String(b || '0.0.0').replace(/^v/i, '').split('.').map(n => parseInt(n, 10) || 0);
  for (let i = 0; i < 3; i++) {
    if ((pa[i] || 0) > (pb[i] || 0)) return 1;
    if ((pa[i] || 0) < (pb[i] || 0)) return -1;
  }
  return 0;
}

function readJsonSafe(p) {
  try {
    if (fs.existsSync(p)) return JSON.parse(fs.readFileSync(p, 'utf8'));
  } catch (_) {}
  return null;
}

function getLocalVersionInfo() {
  const bundled = readJsonSafe(path.join(bundledAppRoot, 'version.json')) || { appVersion: ENGINE_VERSION, engineVersion: ENGINE_VERSION };
  const hot = readJsonSafe(path.join(hotAppRoot, 'version.json'));
  const hasHot = !!(hot && hot.appVersion && compareSemver(hot.appVersion, bundled.appVersion) >= 0);
  return {
    appVersion: hasHot ? hot.appVersion : bundled.appVersion,
    bundledVersion: bundled.appVersion,
    engineVersion: ENGINE_VERSION,
    isHotUpdated: hasHot,
    repo: `${GITHUB_OWNER}/${GITHUB_REPO}`
  };
}

async function fetchBuffer(urlStr, timeoutMs = 10000, extraHeaders = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    // 使用 Electron 原生 net.fetch：100% 自动遵循 Windows 系统代理 / Clash / v2ray / PAC 与系统证书
    const resp = await net.fetch(urlStr, {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
      headers: Object.assign({
        'User-Agent': `K230BlocklyStudio/${ENGINE_VERSION}`,
        'Cache-Control': 'no-cache, no-store, must-revalidate',
        'Pragma': 'no-cache'
      }, extraHeaders)
    });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const ab = await resp.arrayBuffer();
    return Buffer.from(ab);
  } catch (err) {
    if (err && err.name === 'AbortError') throw new Error('请求超时');
    throw err;
  } finally {
    clearTimeout(timer);
  }
}

async function purgeJsDelivr(relPath) {
  try {
    const url = `https://purge.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/${relPath}`;
    await fetchBuffer(url, 2500);
  } catch (_) {}
}

async function fetchManifestViaGitHubApi() {
  // GitHub Contents API 为 100% 实时零缓存（不受 raw.githubusercontent.com 5分钟缓存延迟影响）
  const apiUrl = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/contents/update_manifest.json?ref=${GITHUB_BRANCH}&t=${Date.now()}`;
  const buf = await fetchBuffer(apiUrl, 9000, { 'Accept': 'application/vnd.github.v3+json' });
  const data = JSON.parse(buf.toString('utf8'));
  if (data && data.content) {
    const decoded = Buffer.from(String(data.content).replace(/\s+/g, ''), 'base64');
    return {
      buf: decoded,
      usedBase: `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/`,
      channelLabel: 'GitHub API (实时直连/系统代理)'
    };
  }
  throw new Error('GitHub API 返回内容为空');
}

async function fetchFromMirrors(relPath, customBase) {
  const errs = [];
  if (!customBase && relPath === 'update_manifest.json') {
    // 线路 0：优先走 GitHub Contents API（秒级实时、零 CDN 缓存、自动走系统代理）
    try {
      return await fetchManifestViaGitHubApi();
    } catch (e) {
      errs.push(`GitHub API: ${e.message}`);
    }
    // 后台顺手刷新 jsDelivr 缓存备用
    await purgeJsDelivr(relPath);
  }
  const bases = customBase ? [customBase] : [
    `https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/`,
    `https://ghfast.top/https://raw.githubusercontent.com/${GITHUB_OWNER}/${GITHUB_REPO}/${GITHUB_BRANCH}/`,
    `https://cdn.jsdelivr.net/gh/${GITHUB_OWNER}/${GITHUB_REPO}@${GITHUB_BRANCH}/`
  ];
  for (const base of bases) {
    try {
      const buf = await fetchBuffer(base + relPath + `?t=${Date.now()}`, 9000);
      return { buf, usedBase: base, channelLabel: base };
    } catch (e) {
      errs.push(`${new URL(base).hostname}: ${e.message}`);
    }
  }
  throw new Error('所有更新线路均连接失败（' + errs.join(' | ') + '）');
}

function copyDirRecursive(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) copyDirRecursive(s, d);
    else fs.copyFileSync(s, d);
  }
}

function readBodyJson(req) {
  return new Promise((resolve) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => {
      try { resolve(JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')); }
      catch (_) { resolve({}); }
    });
  });
}

async function handleApiRequest(req, res, urlPath) {
  const sendJson = (code, obj) => {
    res.writeHead(code, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
    res.end(JSON.stringify(obj));
  };

  if (urlPath === '/api/update/status') {
    return sendJson(200, { ok: true, ...getLocalVersionInfo() });
  }

  if (urlPath === '/api/update/check') {
    const local = getLocalVersionInfo();
    try {
      const { buf, usedBase } = await fetchFromMirrors('update_manifest.json');
      const remote = JSON.parse(buf.toString('utf8'));
      const cmp = compareSemver(remote.appVersion, local.appVersion);
      const needsFullInstaller = compareSemver(remote.minEngineVersion || '1.0.0', local.engineVersion) > 0;
      return sendJson(200, {
        ok: true,
        hasUpdate: cmp > 0,
        updateType: cmp > 0 ? (needsFullInstaller ? 'full' : 'hot') : 'none',
        local,
        remote,
        mirrorBase: usedBase
      });
    } catch (err) {
      return sendJson(200, {
        ok: false,
        offline: true,
        local,
        error: err.message || '网络不可达'
      });
    }
  }

  if (urlPath === '/api/update/apply-hot' && req.method === 'POST') {
    try {
      const body = await readBodyJson(req);
      const { buf: mBuf, usedBase } = await fetchFromMirrors('update_manifest.json', body.mirrorBase);
      const manifest = JSON.parse(mBuf.toString('utf8'));
      const files = Array.isArray(manifest.hotUpdateFiles) ? manifest.hotUpdateFiles : [];
      if (!files.length) throw new Error('远程清单未包含可热更新文件列表');

      // 先在临时目录完整下载校验，绝不破坏正在运行的版本
      const staging = hotAppRoot + '_staging';
      fs.rmSync(staging, { recursive: true, force: true });
      copyDirRecursive(bundledAppRoot, staging);

      let updatedCount = 0;
      for (const rel of files) {
        const cleanRel = String(rel).replace(/^\/+/, '').replace(/\.\./g, '');
        if (!cleanRel.startsWith('app/')) continue;
        const { buf } = await fetchFromMirrors(cleanRel, usedBase);
        const target = path.join(staging, cleanRel.slice(4));
        fs.mkdirSync(path.dirname(target), { recursive: true });
        fs.writeFileSync(target, buf);
        updatedCount++;
      }

      // 写入新版本号标记
      fs.writeFileSync(
        path.join(staging, 'version.json'),
        JSON.stringify({ appVersion: manifest.appVersion, engineVersion: ENGINE_VERSION, updatedAt: new Date().toISOString() }, null, 2),
        'utf8'
      );

      // 原子切换热更新目录
      fs.rmSync(hotAppRoot, { recursive: true, force: true });
      fs.renameSync(staging, hotAppRoot);

      return sendJson(200, { ok: true, updatedCount, newVersion: manifest.appVersion });
    } catch (err) {
      return sendJson(200, { ok: false, error: err.message || String(err) });
    }
  }

  if (urlPath === '/api/update/download-exe' && req.method === 'POST') {
    try {
      const body = await readBodyJson(req);
      const exeUrl = body.exeUrl || `https://github.com/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;
      if (!exeUrl.toLowerCase().endsWith('.exe')) {
        await shell.openExternal(exeUrl);
        return sendJson(200, { ok: true, mode: 'browser', url: exeUrl });
      }
      // 尝试直连或加速下载 .exe 到系统临时目录并拉起安装向导
      let buf = null;
      const candidates = [exeUrl, 'https://ghfast.top/' + exeUrl];
      for (const u of candidates) {
        try { buf = await fetchBuffer(u, 120000); break; } catch (_) {}
      }
      if (!buf) {
        await shell.openExternal(exeUrl);
        return sendJson(200, { ok: true, mode: 'browser', url: exeUrl });
      }
      const outPath = path.join(os.tmpdir(), 'K230Blockly_Studio_Update_Setup.exe');
      fs.writeFileSync(outPath, buf);
      spawn(outPath, [], { detached: true, stdio: 'ignore' }).unref();
      return sendJson(200, { ok: true, mode: 'launched', path: outPath });
    } catch (err) {
      return sendJson(200, { ok: false, error: err.message || String(err) });
    }
  }

  if (urlPath === '/api/update/reset-hot' && req.method === 'POST') {
    try {
      fs.rmSync(hotAppRoot, { recursive: true, force: true });
      return sendJson(200, { ok: true });
    } catch (err) {
      return sendJson(200, { ok: false, error: err.message });
    }
  }

  if (urlPath === '/api/update/reload' && req.method === 'POST') {
    sendJson(200, { ok: true });
    setTimeout(async () => { try { await session.defaultSession.clearCache(); } catch (_) {} if (mainWin && !mainWin.isDestroyed()) mainWin.webContents.reloadIgnoringCache(); }, 120);
    return;
  }

  sendJson(404, { ok: false, error: 'Unknown API endpoint' });
}

function startEmbeddedServer() {
  return new Promise((resolve, reject) => {
    localServer = http.createServer((req, res) => {
      try {
        const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
        if (urlPath.startsWith('/api/update/')) {
          handleApiRequest(req, res, urlPath);
          return;
        }
        const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
        // 优先从热更新目录读取，回退到安装包内置目录
        const hotPath = path.join(hotAppRoot, rel);
        const bundledPath = path.join(bundledAppRoot, rel);
        let chosen = null;
        if (hotPath.startsWith(hotAppRoot) && fs.existsSync(hotPath) && fs.statSync(hotPath).isFile()) {
          chosen = hotPath;
        } else if (bundledPath.startsWith(bundledAppRoot) && fs.existsSync(bundledPath) && fs.statSync(bundledPath).isFile()) {
          chosen = bundledPath;
        }
        if (chosen) {
          const ext = path.extname(chosen).toLowerCase();
          res.writeHead(200, {
            'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
            'Cache-Control': 'no-store'
          });
          fs.createReadStream(chosen).pipe(res);
        } else {
          res.writeHead(404);
          res.end('Not Found');
        }
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    localServer.on('error', reject);
    localServer.listen(0, '127.0.0.1', () => resolve(localServer.address().port));
  });
}

async function createWindow() {
  Menu.setApplicationMenu(null);

  const appRoot = path.join(__dirname, 'app');
  const fallbackRoot = path.join(__dirname, '..', 'app');
  bundledAppRoot = fs.existsSync(appRoot) ? appRoot : fallbackRoot;
  hotAppRoot = path.join(app.getPath('userData'), 'hot_app');

  // 若用户新装了更高版本的 EXE，自动清理旧热更新覆盖层
  const bundledVer = (readJsonSafe(path.join(bundledAppRoot, 'version.json')) || {}).appVersion || ENGINE_VERSION;
  const hotVer = (readJsonSafe(path.join(hotAppRoot, 'version.json')) || {}).appVersion;
  if (hotVer && compareSemver(bundledVer, hotVer) > 0) {
    try { fs.rmSync(hotAppRoot, { recursive: true, force: true }); } catch (_) {}
  }

  const port = await startEmbeddedServer();

  mainWin = new BrowserWindow({
    width: 1480,
    height: 920,
    minWidth: 1080,
    minHeight: 700,
    backgroundColor: '#eef2f6',
    title: `K230Blockly Studio v${getLocalVersionInfo().appVersion} — CanMV K230 桌面编程环境`,
    autoHideMenuBar: true,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false
    }
  });

  const ses = mainWin.webContents.session;
  ses.setPermissionCheckHandler(() => true);
  ses.setDevicePermissionHandler((details) => details.deviceType === 'serial');

  ses.on('select-serial-port', async (event, portList, webContents, callback) => {
    event.preventDefault();
    if (!portList || portList.length === 0) {
      dialog.showMessageBox(mainWin, {
        type: 'info',
        title: '未检测到 K230 串口设备',
        message: '未找到已连接的串口 (COM 口)',
        detail: '请确认：\n1. 已使用带数据传输功能的 Type-C 线连接 CanMV K230 到电脑；\n2. 主板电源灯已亮起；\n3. 没有被其他软件占用串口。',
        buttons: ['知道了']
      });
      callback('');
      return;
    }
    if (portList.length === 1) {
      callback(portList[0].portId);
      return;
    }
    const labels = portList.map((p) => `${p.portName || p.portId} (${p.displayName || 'USB 串行设备'})`);
    labels.push('取消连接');
    const res = await dialog.showMessageBox(mainWin, {
      type: 'question',
      title: '选择 CanMV K230 串口',
      message: '检测到多个串口设备，请选择你的 CanMV K230 主板：',
      buttons: labels,
      defaultId: 0,
      cancelId: labels.length - 1
    });
    callback(res.response >= 0 && res.response < portList.length ? portList[res.response].portId : '');
  });

  mainWin.loadURL(`http://127.0.0.1:${port}/`);
}

app.whenReady().then(async () => { try { await session.defaultSession.clearCache(); } catch (_) {} await createWindow(); });
app.on('window-all-closed', () => {
  if (localServer) { try { localServer.close(); } catch (_) {} }
  if (process.platform !== 'darwin') app.quit();
});
