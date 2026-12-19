import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  ExternalLink,
  FolderGit2,
  FolderOpen,
  Maximize2,
  Monitor,
  Package,
  RefreshCw,
  Terminal,
  X,
} from 'lucide-react';

interface DesktopExeModalProps {
  open: boolean;
  onClose: () => void;
}

const GITHUB_REPO_STORAGE_KEY = 'td_pc_github_repo_v1';

const WORKFLOW_YAML = `name: Build Windows Setup EXE

on:
  push:
    branches:
      - main
      - master
  workflow_dispatch:

permissions:
  contents: write

jobs:
  build-windows-setup:
    name: Build Windows Installer (Setup .exe)
    runs-on: windows-latest

    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Setup Node.js 20
        uses: actions/setup-node@v4
        with:
          node-version: '20'

      - name: Install game dependencies
        run: npm install

      - name: Build 3D game bundle
        run: npm run build

      - name: Generate Windows game icon
        run: node desktop/scripts/generate-icon.mjs

      - name: Install desktop Electron packager
        working-directory: desktop
        run: npm install

      - name: Package Windows NSIS Setup .exe
        working-directory: desktop
        env:
          CSC_IDENTITY_AUTO_DISCOVERY: 'false'
        run: npm run dist:win

      - name: Upload Setup .exe artifact
        uses: actions/upload-artifact@v4
        with:
          name: TowerDefense-MilitaryVsZombies-Windows-Setup
          path: desktop/dist-exe/*.exe

      - name: Publish GitHub Release with Setup .exe
        uses: softprops/action-gh-release@v2
        with:
          tag_name: v1.0.\${{ github.run_number }}
          name: Tower Defense Military vs Zombies v1.0.\${{ github.run_number }}
          body: |
            Автоматическая облачная сборка установщика Windows (Setup .exe) с ярлыком на Рабочий стол.
            Скачайте прикреплённый .exe файл ниже и запустите установку на Windows 10/11.
          files: desktop/dist-exe/*.exe
`;

const GIT_COMMANDS = `git init
git add .
git commit -m "Tower Defense Windows Setup EXE"
git branch -M main
git remote add origin https://github.com/ВАШ_ЛОГИН/ВАШ_РЕПОЗИТОРИЙ.git
git push -u origin main`;

interface ReleaseAssetInfo {
  tagName: string;
  assetName: string;
  sizeMb: string;
  downloadUrl: string;
  publishedAt: string;
}

interface WorkflowRunInfo {
  status: string;
  conclusion: string | null;
  htmlUrl: string;
  updatedAt: string;
}

function normalizeRepoSlug(raw: string): string | null {
  const trimmed = raw.trim().replace(/\.git$/i, '').replace(/\/+$/, '');
  if (!trimmed) return null;
  const ghMatch = trimmed.match(/github\.com\/([^/\s]+\/[^/\s]+)/i);
  const candidate = ghMatch ? ghMatch[1] : trimmed;
  if (/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(candidate)) {
    return candidate;
  }
  return null;
}

function formatDateRu(iso: string): string {
  try {
    return new Date(iso).toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
}

function triggerFileDownload(filename: string, content: string) {
  const blob = new Blob([content], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export const DesktopExeModal: React.FC<DesktopExeModalProps> = ({
  open,
  onClose,
}) => {
  const [activeTab, setActiveTab] = useState<'cloud' | 'setup'>('cloud');
  const [repoInput, setRepoInput] = useState<string>(() => {
    try {
      return window.localStorage.getItem(GITHUB_REPO_STORAGE_KEY) ?? '';
    } catch {
      return '';
    }
  });
  const [checkState, setCheckState] = useState<
    'idle' | 'loading' | 'ready' | 'pending' | 'error'
  >('idle');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [releaseInfo, setReleaseInfo] = useState<ReleaseAssetInfo | null>(null);
  const [runInfo, setRunInfo] = useState<WorkflowRunInfo | null>(null);
  const [copiedGit, setCopiedGit] = useState(false);
  const [downloadingProject, setDownloadingProject] = useState(false);
  const [exportError, setExportError] = useState<string>('');

  useEffect(() => {
    if (!open) return;
    const slug = normalizeRepoSlug(repoInput);
    if (!slug) {
      setCheckState('idle');
    }
  }, [open, repoInput]);

  if (!open) return null;

  const isDesktop = Boolean(window.desktopApp?.isDesktop);
  const normalizedSlug = normalizeRepoSlug(repoInput);

  const handleCheckBuild = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const slug = normalizeRepoSlug(repoInput);
    if (!slug) {
      setCheckState('error');
      setErrorMsg(
        'Укажите репозиторий в формате логин/название или вставьте ссылку на GitHub.'
      );
      return;
    }

    try {
      window.localStorage.setItem(GITHUB_REPO_STORAGE_KEY, slug);
    } catch {
      // Ignore storage quota issues
    }
    setRepoInput(slug);
    setCheckState('loading');
    setErrorMsg('');
    setReleaseInfo(null);
    setRunInfo(null);

    try {
      const [relRes, runsRes] = await Promise.all([
        fetch(`https://api.github.com/repos/${slug}/releases/latest`, {
          headers: { Accept: 'application/vnd.github+json' },
        }),
        fetch(
          `https://api.github.com/repos/${slug}/actions/runs?per_page=1`,
          {
            headers: { Accept: 'application/vnd.github+json' },
          }
        ),
      ]);

      if (relRes.status === 404 && runsRes.status === 404) {
        setCheckState('error');
        setErrorMsg(
          'Репозиторий не найден или он приватный. Проверьте имя или откройте доступ к релизам.'
        );
        return;
      }

      if (relRes.status === 403 || runsRes.status === 403) {
        setCheckState('error');
        setErrorMsg(
          'Превышен лимит запросов GitHub API. Откройте вкладку Releases по ссылке ниже.'
        );
        return;
      }

      if (runsRes.ok) {
        const runsJson = (await runsRes.json()) as {
          workflow_runs?: Array<{
            status: string;
            conclusion: string | null;
            html_url: string;
            updated_at: string;
          }>;
        };
        const latest = runsJson.workflow_runs?.[0];
        if (latest) {
          setRunInfo({
            status: latest.status,
            conclusion: latest.conclusion,
            htmlUrl: latest.html_url,
            updatedAt: latest.updated_at,
          });
        }
      }

      if (relRes.ok) {
        const relJson = (await relRes.json()) as {
          tag_name?: string;
          published_at?: string;
          assets?: Array<{
            name: string;
            size: number;
            browser_download_url: string;
          }>;
        };
        const exeAsset = relJson.assets?.find((a) =>
          a.name.toLowerCase().endsWith('.exe')
        );
        if (exeAsset) {
          setReleaseInfo({
            tagName: relJson.tag_name ?? 'latest',
            assetName: exeAsset.name,
            sizeMb: (exeAsset.size / (1024 * 1024)).toFixed(1),
            downloadUrl: exeAsset.browser_download_url,
            publishedAt: relJson.published_at ?? '',
          });
          setCheckState('ready');
          return;
        }
      }

      setCheckState('pending');
    } catch {
      setCheckState('error');
      setErrorMsg(
        'Не удалось связаться с GitHub API. Проверьте подключение к интернету.'
      );
    }
  };

  const handleDownloadGithubProject = async () => {
    if (downloadingProject) return;
    setDownloadingProject(true);
    setExportError('');
    try {
      const res = await fetch('/api/download-github-project');
      if (!res.ok) {
        throw new Error('Server error');
      }
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'TowerDefense_MilitaryVsZombies_GitHub.zip';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch {
      setExportError(
        'Не удалось подготовить архив проекта. Попробуйте обновить страницу.'
      );
    } finally {
      setDownloadingProject(false);
    }
  };

  const handleCopyGit = async () => {
    try {
      await navigator.clipboard.writeText(GIT_COMMANDS);
      setCopiedGit(true);
      window.setTimeout(() => setCopiedGit(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleFullscreen = () => {
    if (window.desktopApp?.isDesktop) {
      void window.desktopApp.toggleFullscreen();
      return;
    }
    if (!document.fullscreenElement) {
      void document.documentElement.requestFullscreen().catch(() => {});
    } else {
      void document.exitFullscreen().catch(() => {});
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4">
      <div className="w-full max-w-2xl rounded-lg bg-[#1b1f2a] border border-white/15 shadow-2xl overflow-hidden text-slate-200">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-white/10 bg-[#151822]">
          <div className="flex items-center gap-3 min-w-0">
            <Monitor className="w-5 h-5 text-emerald-400 shrink-0" />
            <div className="min-w-0">
              <h2 className="text-base font-bold text-white truncate">
                ПК-игра Electron · Установщик Setup .exe
              </h2>
              <p className="text-xs text-slate-400 truncate">
                {isDesktop
                  ? 'Запущено в автономном Windows-приложении'
                  : 'Облачная сборка Windows Setup .exe с ярлыком и сохранениями на ПК'}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 text-slate-400 hover:text-white transition-colors shrink-0"
            aria-label="Закрыть окно"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Tab Switch */}
        <div className="px-5 pt-3.5 border-b border-white/10 bg-[#181c26]">
          <div className="inline-flex items-center gap-1 p-1 rounded-md bg-[#12151e] border border-white/10 mb-3">
            <button
              type="button"
              onClick={() => setActiveTab('cloud')}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'cloud'
                  ? 'bg-[#262d3d] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Сборка и загрузка Setup .exe
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('setup')}
              className={`px-3.5 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap shrink-0 ${
                activeTab === 'setup'
                  ? 'bg-[#262d3d] text-white'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Файлы для GitHub и сохранения
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-5 space-y-5 text-xs leading-relaxed max-h-[70vh] overflow-y-auto">
          {activeTab === 'cloud' ? (
            <>
              <div className="text-slate-300 space-y-1.5">
                <p>
                  На этом сервере работает Linux без компилятора Windows, поэтому
                  настоящий <strong className="text-white">Setup .exe</strong>{' '}
                  на базе Electron собирается автоматически на облачном сервере{' '}
                  <strong className="text-white">Windows (GitHub Actions)</strong>.
                  Установщик создаёт ярлык на Рабочем столе и сохраняет прогресс
                  на диск ПК в папку Windows <span className="font-mono text-white">AppData</span>.
                </p>
              </div>

              <form onSubmit={handleCheckBuild} className="space-y-2">
                <label
                  htmlFor="td-github-repo"
                  className="block font-semibold text-slate-200"
                >
                  Ваш GitHub-репозиторий (логин/репозиторий или ссылка)
                </label>
                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2">
                  <input
                    id="td-github-repo"
                    type="text"
                    value={repoInput}
                    onChange={(e) => setRepoInput(e.target.value)}
                    placeholder="например: ivanov/tower-defense-pc"
                    className="flex-1 min-w-0 px-3 py-2 rounded-md bg-[#12151e] border border-white/15 text-xs font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-emerald-400/70"
                  />
                  <button
                    type="submit"
                    disabled={checkState === 'loading'}
                    className="flex items-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                  >
                    <RefreshCw
                      className={`w-3.5 h-3.5 ${
                        checkState === 'loading' ? 'animate-spin' : ''
                      }`}
                    />
                    <span>Проверить сборку</span>
                  </button>
                </div>
              </form>

              {checkState === 'idle' && (
                <div className="pt-4 border-t border-white/10 space-y-3 text-slate-300">
                  <div className="font-semibold text-white">
                    Как получить готовый установщик Setup .exe за 3 шага:
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-3 rounded-md bg-[#232836] border border-white/10 space-y-1.5">
                      <div className="font-semibold text-sky-400">
                        01. Загрузите проект на GitHub
                      </div>
                      <p className="text-slate-300">
                        Скачайте готовый архив проекта ниже (в нём уже есть код,
                        Electron и сценарий сборки) и отправьте в свой репозиторий.
                      </p>
                    </div>
                    <div className="p-3 rounded-md bg-[#232836] border border-white/10 space-y-1.5">
                      <div className="font-semibold text-emerald-400">
                        02. Запустите Windows-сборку
                      </div>
                      <p className="text-slate-300">
                        Откройте вкладку Actions → Build Windows Setup EXE и
                        нажмите Run workflow (либо сделайте git push).
                      </p>
                    </div>
                    <div className="p-3 rounded-md bg-[#232836] border border-white/10 space-y-1.5">
                      <div className="font-semibold text-amber-300">
                        03. Скачайте Setup .exe
                      </div>
                      <p className="text-slate-300">
                        Вставьте ссылку на репозиторий выше и нажмите «Проверить
                        сборку» — появится кнопка загрузки готового Setup .exe.
                      </p>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                      type="button"
                      disabled={downloadingProject}
                      onClick={handleDownloadGithubProject}
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-sky-600 hover:bg-sky-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Package className="w-3.5 h-3.5" />
                      <span>
                        {downloadingProject
                          ? 'Упаковка проекта...'
                          : 'Скачать проект для GitHub (.zip)'}
                      </span>
                    </button>
                  </div>
                  {exportError && (
                    <div className="text-rose-300 text-xs">{exportError}</div>
                  )}
                </div>
              )}

              {checkState === 'loading' && (
                <div className="p-4 rounded-md bg-[#232836] border border-white/10 text-slate-300">
                  Проверяем статус GitHub Actions и последний релиз Setup .exe...
                </div>
              )}

              {checkState === 'ready' && releaseInfo && (
                <div className="p-4 rounded-md bg-[#1f2928] border border-emerald-400/40 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-bold text-emerald-300 text-sm">
                      Установщик Setup .exe готов к загрузке
                    </div>
                    <div className="flex items-center gap-2 font-mono tabular-nums text-[11px] text-slate-300">
                      <span>Версия {releaseInfo.tagName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{releaseInfo.sizeMb} МБ</span>
                      {releaseInfo.publishedAt && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{formatDateRu(releaseInfo.publishedAt)}</span>
                        </>
                      )}
                    </div>
                  </div>

                  <div className="font-mono text-xs text-slate-200 break-all">
                    {releaseInfo.assetName}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={releaseInfo.downloadUrl}
                      download={releaseInfo.assetName}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <Download className="w-3.5 h-3.5" />
                      <span>Скачать Setup .exe</span>
                    </a>
                    {normalizedSlug && (
                      <a
                        href={`https://github.com/${normalizedSlug}/actions`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#262d3d] hover:bg-[#313a4f] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Открыть Actions</span>
                      </a>
                    )}
                  </div>
                </div>
              )}

              {checkState === 'pending' && normalizedSlug && (
                <div className="p-4 rounded-md bg-[#232836] border border-white/10 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="font-semibold text-white">
                      Готовый Setup .exe пока не опубликован в Releases
                    </div>
                    {runInfo && (
                      <div className="font-mono tabular-nums text-[11px] text-slate-300">
                        <span>
                          Статус Actions:{' '}
                          {runInfo.status === 'in_progress' ||
                          runInfo.status === 'queued'
                            ? 'идёт сборка на Windows'
                            : runInfo.conclusion === 'failure'
                            ? 'ошибка сборки'
                            : runInfo.conclusion ?? runInfo.status}
                        </span>
                        <span className="mx-1.5" aria-hidden="true">
                          ·
                        </span>
                        <span>{formatDateRu(runInfo.updatedAt)}</span>
                      </div>
                    )}
                  </div>
                  <p className="text-slate-300">
                    Откройте вкладку Actions вашего репозитория и нажмите{' '}
                    <strong className="text-white">Run workflow</strong> для
                    задачи{' '}
                    <span className="font-mono text-sky-300">
                      Build Windows Setup EXE
                    </span>
                    . После завершения появится кнопка скачивания Setup .exe.
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    <a
                      href={
                        runInfo?.htmlUrl ??
                        `https://github.com/${normalizedSlug}/actions`
                      }
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-sky-600 hover:bg-sky-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                    >
                      <FolderGit2 className="w-3.5 h-3.5" />
                      <span>Перейти в GitHub Actions</span>
                    </a>
                    <a
                      href={`https://github.com/${normalizedSlug}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#2c3345] hover:bg-[#374056] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Открыть Releases</span>
                    </a>
                  </div>
                </div>
              )}

              {checkState === 'error' && (
                <div className="p-4 rounded-md bg-[#2a2024] border border-rose-400/40 space-y-2.5">
                  <div className="flex items-center gap-2 font-semibold text-rose-300">
                    <AlertTriangle className="w-4 h-4 shrink-0" />
                    <span>{errorMsg}</span>
                  </div>
                  {normalizedSlug && (
                    <a
                      href={`https://github.com/${normalizedSlug}/releases`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#262d3d] hover:bg-[#313a4f] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>Открыть Releases на GitHub</span>
                    </a>
                  )}
                </div>
              )}
            </>
          ) : (
            <>
              <div className="p-3.5 rounded-md bg-[#232836] border border-white/10 space-y-1.5">
                <div className="flex items-center gap-2 font-semibold text-white">
                  <FolderOpen className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>Автономные сохранения в ПК-версии (.exe)</span>
                </div>
                <p className="text-slate-300">
                  Установленная через <span className="font-mono text-white">Setup .exe</span> игра работает полностью без браузера и хранит ваш прогресс (уровень, кредиты, открытых бойцов, контракты) в файле на диске:
                </p>
                <div className="font-mono text-[11px] text-emerald-300 break-all">
                  %APPDATA%\Tower Defense Military vs Zombies\save-profile.json
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={downloadingProject}
                  onClick={handleDownloadGithubProject}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span>
                    {downloadingProject
                      ? 'Упаковка проекта...'
                      : 'Скачать проект для GitHub (.zip)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    triggerFileDownload('build-windows-exe.yml', WORKFLOW_YAML)
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#262d3d] hover:bg-[#313a4f] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Скачать build-windows-exe.yml</span>
                </button>
              </div>
              {exportError && (
                <div className="text-rose-300 text-xs">{exportError}</div>
              )}

              <div className="rounded-md bg-[#12151e] border border-white/10 overflow-hidden">
                <div className="flex items-center justify-between px-3.5 py-2 border-b border-white/10 bg-[#171b26]">
                  <span className="flex items-center gap-1.5 font-semibold text-slate-300">
                    <Terminal className="w-3.5 h-3.5 text-sky-400" />
                    <span>Команды отправки проекта на GitHub</span>
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyGit}
                    className="flex items-center gap-1 px-2.5 py-1 rounded bg-[#252b3b] hover:bg-[#31394e] text-[11px] font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
                  >
                    {copiedGit ? (
                      <>
                        <Check className="w-3 h-3 text-emerald-400" />
                        <span>Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Копировать</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className="p-3.5 font-mono text-[11px] text-emerald-300 overflow-x-auto">
                  {GIT_COMMANDS}
                </pre>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-t border-white/10 bg-[#151822]">
          <button
            type="button"
            onClick={handleFullscreen}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#262c3b] hover:bg-[#31384b] text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            <Maximize2 className="w-3.5 h-3.5 text-sky-400" />
            <span>Полный экран сейчас (F11)</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-md bg-[#2a3040] hover:bg-[#363d52] text-xs font-semibold text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            Закрыть
          </button>
        </div>
      </div>
    </div>
  );
};
