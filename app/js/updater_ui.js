/**
 * K230Blockly Studio v3.5 — GitHub 双轨智能更新控制器
 * 常规更新（积木/教程/驱动/UI）走 3 秒轻量热更新；
 * 底层架构大版本更新自动识别并引导一键下载新版 EXE 覆盖安装；
 * 断网时优雅提示离线状态，绝不影响离线使用。
 */
(function () {
  'use strict';

  const btnCheckUpdate = document.getElementById('btnCheckUpdate');
  const updateModal = document.getElementById('updateModal');
  const btnCloseUpdate = document.getElementById('btnCloseUpdate');
  const btnCloseUpdate2 = document.getElementById('btnCloseUpdate2');
  const updateBody = document.getElementById('updateBody');
  const updatePrimaryBtn = document.getElementById('updatePrimaryBtn');
  const updateResetBtn = document.getElementById('updateResetBtn');
  const updateVersionMeta = document.getElementById('updateVersionMeta');

  if (!btnCheckUpdate || !updateModal) return;

  let lastCheckResult = null;

  function applyVersionToUI(ver) {
    if (!ver) return;
    const clean = String(ver).replace(/^v/i, '');
    const badge = document.getElementById('appVersionBadge');
    if (badge) badge.textContent = `v${clean} · 桌面版`;
    const sbVer = document.getElementById('statusVersionLabel');
    if (sbVer) sbVer.textContent = `v${clean}`;
    const setSub = document.getElementById('settingsVersionSub');
    if (setSub) setSub.textContent = `K230Blockly Studio v${clean} · 桌面版 · Powered by Shawn & Neom`;
    const heroVer = document.getElementById('settingsHeroVer');
    if (heroVer) heroVer.textContent = `K230Blockly Studio v${clean}`;
    document.title = `K230Blockly Studio v${clean} — CanMV K230 桌面编程环境`;
  }

  // 启动时主动向主进程查询真实运行版本（热更新后左上角徽章、标题栏与状态栏自动同步变化）
  (async function syncLiveVersionOnBoot() {
    try {
      const resp = await fetch('/api/update/status?t=' + Date.now(), { cache: 'no-store' });
      if (!resp.ok) return;
      const st = await resp.json();
      if (st && st.appVersion) applyVersionToUI(st.appVersion);
    } catch (_) {}
  })();


  function openModal() {
    updateModal.classList.add('open');
    updateModal.setAttribute('aria-hidden', 'false');
    runCheck();
  }

  function closeModal() {
    updateModal.classList.remove('open');
    updateModal.setAttribute('aria-hidden', 'true');
  }

  function esc(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  async function runCheck() {
    lastCheckResult = null;
    updatePrimaryBtn.hidden = true;
    updatePrimaryBtn.disabled = false;
    updateResetBtn.hidden = true;
    updateBody.innerHTML = '<div class="chk-item"><h4>🔍 正在连接 GitHub (XiaoZi-Shao/K230Blockly-Studio) 检查最新版本...</h4><p>支持多镜像线路自动切换，若处于离线教室环境请稍候几秒。</p></div>';

    try {
      const resp = await fetch('/api/update/check', { cache: 'no-store' });
      if (!resp.ok) throw new Error('本地更新服务未启用（请使用独立桌面版 EXE）');
      const data = await resp.json();
      lastCheckResult = data;

      const loc = data.local || { appVersion: '3.5.0', engineVersion: '3.5.0', isHotUpdated: false, repo: 'XiaoZi-Shao/K230Blockly-Studio' };
      applyVersionToUI(loc.appVersion);
      updateVersionMeta.textContent = `当前软件版本 v${loc.appVersion} · 内核 v${loc.engineVersion}${loc.isHotUpdated ? '（已热更新）' : '（出厂内置）'} · 仓库：${loc.repo}`;
      updateResetBtn.hidden = !loc.isHotUpdated;

      if (!data.ok || data.offline) {
        updateBody.innerHTML = `
          <div class="chk-item warn">
            <h4>📡 当前无法连接到 GitHub 更新服务器</h4>
            <p>原因：${esc(data.error || '当前电脑未联网或仓库尚未发布 update_manifest.json')}</p>
            <div class="chk-fix">💡 本软件完全支持离线使用，断网不会影响任何积木编程、串口运行与烧录功能。</div>
          </div>`;
        return;
      }

      if (!data.hasUpdate) {
        updateBody.innerHTML = `
          <div class="chk-item ok">
            <h4>🎉 当前已是最新版本（v${esc(loc.appVersion)}）</h4>
            <p>远程 GitHub 仓库最新版本为 v${esc(data.remote.appVersion)}（发布日期：${esc(data.remote.releaseDate || '-')}），无需更新。</p>
          </div>`;
        return;
      }

      const notes = Array.isArray(data.remote.notes) && data.remote.notes.length
        ? data.remote.notes.map((n) => `<li>${esc(n)}</li>`).join('')
        : '<li>优化积木体验与问题修复</li>';

      if (data.updateType === 'hot') {
        updateBody.innerHTML = `
          <div class="chk-item ok">
            <h4>⚡ 发现新版本 v${esc(data.remote.appVersion)}（支持 3 秒极速热更新）</h4>
            <p>本次仅更新积木、教程、驱动库与界面资源，无需重新下载 70MB 安装包，安全不覆盖原有工程：</p>
            <ul style="margin:6px 0 6px 18px;padding:0;font-size:12.5px;line-height:1.6;">${notes}</ul>
            <div class="chk-fix">✨ 更新通道已就绪：${esc(data.mirrorBase || 'GitHub API + 5 线路自动容灾')}</div>
          </div>`;
        updatePrimaryBtn.textContent = '⚡ 立即 3 秒热更新';
        updatePrimaryBtn.hidden = false;
      } else {
        updateBody.innerHTML = `
          <div class="chk-item warn">
            <h4>📦 发现底层架构大版本 v${esc(data.remote.appVersion)}（需要安装新版 EXE）</h4>
            <p>本次更新包含底层桌面引擎升级（要求内核 ≥ v${esc(data.remote.minEngineVersion)}），热更新无法覆盖底层内核，建议直接下载新版安装包覆盖安装（保留所有个人文件）：</p>
            <ul style="margin:6px 0 6px 18px;padding:0;font-size:12.5px;line-height:1.6;">${notes}</ul>
          </div>`;
        updatePrimaryBtn.textContent = '⬇️ 一键下载新版 EXE 并安装';
        updatePrimaryBtn.hidden = false;
      }
    } catch (err) {
      updateBody.innerHTML = `
        <div class="chk-item warn">
          <h4>ℹ️ 仅独立桌面版 EXE 支持一键自动更新</h4>
          <p>${esc(err.message)}</p>
        </div>`;
    }
  }

  updatePrimaryBtn.addEventListener('click', async () => {
    if (!lastCheckResult || !lastCheckResult.hasUpdate) return;
    updatePrimaryBtn.disabled = true;

    if (lastCheckResult.updateType === 'hot') {
      updatePrimaryBtn.textContent = '⏳ 正在下载并校验热更新...';
      try {
        const resp = await fetch('/api/update/apply-hot', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ mirrorBase: lastCheckResult.mirrorBase || '' })
        });
        const res = await resp.json();
        if (!res.ok) throw new Error(res.error || '热更新失败');
        updateBody.innerHTML = `
          <div class="chk-item ok">
            <h4>✅ 热更新已完成（v${esc(res.newVersion)}，共更新 ${res.updatedCount} 个文件）</h4>
            <p>新版本已安全就绪！点击下方按钮立即刷新界面生效。</p>
          </div>`;
        updatePrimaryBtn.textContent = '🚀 立即重启界面生效';
        updatePrimaryBtn.disabled = false;
        updatePrimaryBtn.onclick = async () => {
          await fetch('/api/update/reload', { method: 'POST' });
        };
      } catch (err) {
        updateBody.innerHTML = `<div class="chk-item err"><h4>❌ 热更新下载中断</h4><p>${esc(err.message)}</p></div>`;
        updatePrimaryBtn.textContent = '🔄 重试热更新';
        updatePrimaryBtn.disabled = false;
      }
    } else {
      updatePrimaryBtn.textContent = '⬇️ 正在下载新版 EXE 安装包...';
      try {
        const resp = await fetch('/api/update/download-exe', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ exeUrl: lastCheckResult.remote.fullInstallerUrl })
        });
        const res = await resp.json();
        if (!res.ok) throw new Error(res.error || '下载失败');
        updateBody.innerHTML = res.mode === 'launched'
          ? '<div class="chk-item ok"><h4>✅ 新版安装程序已启动！</h4><p>请按照弹出的中文安装向导完成覆盖安装，安装前可关闭本窗口。</p></div>'
          : '<div class="chk-item ok"><h4>🌐 已在浏览器打开 GitHub Releases 下载页</h4><p>请下载最新的 Win64 Setup.exe 后双击覆盖安装即可。</p></div>';
        updatePrimaryBtn.hidden = true;
      } catch (err) {
        updateBody.innerHTML = `<div class="chk-item err"><h4>❌ 下载大版本安装包失败</h4><p>${esc(err.message)}</p></div>`;
        updatePrimaryBtn.textContent = '🔄 重试下载';
        updatePrimaryBtn.disabled = false;
      }
    }
  });

  updateResetBtn.addEventListener('click', async () => {
    if (!confirm('确定清除热更新缓存并恢复到安装包内置的出厂版本吗？')) return;
    await fetch('/api/update/reset-hot', { method: 'POST' });
    await fetch('/api/update/reload', { method: 'POST' });
  });


  // v4.2: 启动时静默检查 GitHub 更新，有新版则在顶部工具栏显示「↑ 新版 vX.Y」提醒胶囊
  const btnUpdateNotify = document.getElementById('btnUpdateNotify');
  const updateNotifyText = document.getElementById('updateNotifyText');
  if (btnUpdateNotify) {
    btnUpdateNotify.addEventListener('click', openModal);
    setTimeout(async () => {
      try {
        const resp = await fetch('/api/update/check?silent=1&t=' + Date.now(), { cache: 'no-store' });
        if (!resp.ok) return;
        const data = await resp.json();
        if (data && data.ok && data.updateType && data.updateType !== 'none' && data.remote && data.remote.appVersion) {
          const ver = String(data.remote.appVersion).replace(/^v/i, '');
          if (updateNotifyText) updateNotifyText.textContent = `新版 v${ver}`;
          btnUpdateNotify.title = `发现新版本 v${ver}，点击查看更新内容并一键升级`;
          btnUpdateNotify.hidden = false;
        }
      } catch (_) {}
    }, 2500);
  }

  btnCheckUpdate.addEventListener('click', openModal);
  btnCloseUpdate.addEventListener('click', closeModal);
  btnCloseUpdate2.addEventListener('click', closeModal);
  updateModal.addEventListener('click', (e) => { if (e.target === updateModal) closeModal(); });
})();
