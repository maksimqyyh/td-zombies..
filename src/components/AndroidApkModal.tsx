import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Download,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  RefreshCw,
  Rocket,
  Share,
  Smartphone,
  Trash2,
  X,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface AndroidApkModalProps {
  open: boolean;
  onClose: () => void;
}

type BuildStatus = 'unknown' | 'queued' | 'in_progress' | 'success' | 'failure';

interface RepoInfo {
  owner: string;
  repoName: string;
  filesUploaded: number;
  repoUrl: string;
  actionsUrl: string;
  releasesUrl: string;
}

interface StatusInfo {
  buildStatus: BuildStatus;
  runUrl: string;
  releasesUrl: string;
  apkDownloadUrl: string | null;
  apkName: string | null;
  apkSize: number;
  runNumber: number | null;
}

const GITHUB_TOKEN_CREATE_URL =
  'https://github.com/settings/tokens/new?scopes=repo,workflow&description=TD-Zombies-APK';

function isSafeGithubUrl(raw: string | null | undefined): raw is string {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'github.com' ||
      host.endsWith('.github.com') ||
      host === 'githubusercontent.com' ||
      host.endsWith('.githubusercontent.com')
    );
  } catch {
    return false;
  }
}

function formatFileSizeMb(bytes: number): string {
  if (!bytes || bytes <= 0) return '';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(1)} МБ`;
}

export const AndroidApkModal: React.FC<AndroidApkModalProps> = ({
  open,
  onClose,
}) => {
  const { canInstallPrompt, isInstalled, isIOS, install } = usePWAInstall();

  // Token lives strictly in React memory while the modal is open
  const [token, setToken] = useState('');
  const [showToken, setShowToken] = useState(false);
  const [repoName, setRepoName] = useState('td-zombies');

  const [uploading, setUploading] = useState(false);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [repoInfo, setRepoInfo] = useState<RepoInfo | null>(null);
  const [statusInfo, setStatusInfo] = useState<StatusInfo | null>(null);
  const [checkingStatus, setCheckingStatus] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [uploadStartedAt, setUploadStartedAt] = useState<number | null>(null);

  const handleClose = useCallback(() => {
    setToken('');
    setShowToken(false);
    setErrorText(null);
    onClose();
  }, [onClose]);

  const checkBuildStatus = useCallback(
    async (owner: string, rName: string, quiet = false) => {
      if (!quiet) setCheckingStatus(true);
      try {
        const res = await fetch('/api/github/status', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            owner,
            repoName: rName,
            token: token.trim() || undefined,
          }),
        });
        const data = (await res.json()) as Partial<StatusInfo> & {
          ok?: boolean;
          error?: string;
        };
        if (res.ok && data.ok && data.buildStatus) {
          setStatusInfo({
            buildStatus: data.buildStatus,
            runUrl: isSafeGithubUrl(data.runUrl)
              ? data.runUrl
              : `https://github.com/${owner}/${rName}/actions`,
            releasesUrl: isSafeGithubUrl(data.releasesUrl)
              ? data.releasesUrl
              : `https://github.com/${owner}/${rName}/releases`,
            apkDownloadUrl: isSafeGithubUrl(data.apkDownloadUrl)
              ? data.apkDownloadUrl
              : null,
            apkName: typeof data.apkName === 'string' ? data.apkName : null,
            apkSize: Number(data.apkSize) || 0,
            runNumber:
              typeof data.runNumber === 'number' ? data.runNumber : null,
          });
        }
      } catch {
        // Keep last known status; user can retry manually
      } finally {
        if (!quiet) setCheckingStatus(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (!open || !repoInfo) return;
    if (
      statusInfo?.buildStatus === 'success' &&
      statusInfo.apkDownloadUrl
    ) {
      return;
    }
    if (statusInfo?.buildStatus === 'failure') {
      return;
    }
    const timer = window.setInterval(() => {
      void checkBuildStatus(repoInfo.owner, repoInfo.repoName, true);
    }, 15000);
    return () => window.clearInterval(timer);
  }, [open, repoInfo, statusInfo?.buildStatus, statusInfo?.apkDownloadUrl, checkBuildStatus]);

  useEffect(() => {
    if (!open || !uploadStartedAt) return;
    if (
      (statusInfo?.buildStatus === 'success' && statusInfo.apkDownloadUrl) ||
      statusInfo?.buildStatus === 'failure'
    ) {
      return;
    }
    const tick = window.setInterval(() => {
      setElapsedSec(Math.max(0, Math.floor((Date.now() - uploadStartedAt) / 1000)));
    }, 1000);
    return () => window.clearInterval(tick);
  }, [open, uploadStartedAt, statusInfo?.buildStatus, statusInfo?.apkDownloadUrl]);

  if (!open) return null;

  const handleUploadAndBuild = async () => {
    const cleanToken = token.trim();
    const cleanRepo = repoName.trim() || 'td-zombies';

    if (!cleanToken) {
      setErrorText(
        'Сначала нажмите кнопку «Получить ключ на GitHub», скопируйте ключ и вставьте его в поле.'
      );
      return;
    }
    if (!/^[A-Za-z0-9_.-]{1,100}$/.test(cleanRepo) || cleanRepo === '.' || cleanRepo === '..') {
      setErrorText(
        'Имя репозитория может содержать только латинские буквы, цифры, дефис или точку.'
      );
      return;
    }

    setErrorText(null);
    setUploading(true);
    setStatusInfo(null);

    try {
      const res = await fetch('/api/github/push-android', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          token: cleanToken,
          repoName: cleanRepo,
        }),
      });
      const data = (await res.json()) as Partial<RepoInfo> & {
        ok?: boolean;
        error?: string;
      };

      if (!res.ok || !data.ok || !data.owner || !data.repoName) {
        setErrorText(
          data.error ??
            'Не удалось загрузить проект на GitHub. Проверьте ключ и интернет.'
        );
        return;
      }

      const info: RepoInfo = {
        owner: data.owner,
        repoName: data.repoName,
        filesUploaded: Number(data.filesUploaded) || 0,
        repoUrl: isSafeGithubUrl(data.repoUrl)
          ? data.repoUrl
          : `https://github.com/${data.owner}/${data.repoName}`,
        actionsUrl: isSafeGithubUrl(data.actionsUrl)
          ? data.actionsUrl
          : `https://github.com/${data.owner}/${data.repoName}/actions`,
        releasesUrl: isSafeGithubUrl(data.releasesUrl)
          ? data.releasesUrl
          : `https://github.com/${data.owner}/${data.repoName}/releases`,
      };

      setRepoInfo(info);
      setToken('');
      setShowToken(false);
      setUploadStartedAt(Date.now());
      setElapsedSec(0);
      setStatusInfo({
        buildStatus: 'queued',
        runUrl: info.actionsUrl,
        releasesUrl: info.releasesUrl,
        apkDownloadUrl: null,
        apkName: null,
        apkSize: 0,
        runNumber: null,
      });

      window.setTimeout(() => {
        void checkBuildStatus(info.owner, info.repoName, true);
      }, 4500);
    } catch {
      setErrorText('Ошибка соединения с сервером. Попробуйте ещё раз.');
    } finally {
      setUploading(false);
    }
  };

  const resetWizard = () => {
    setRepoInfo(null);
    setStatusInfo(null);
    setErrorText(null);
    setUploadStartedAt(null);
    setElapsedSec(0);
    setToken('');
  };

  const mins = Math.floor(elapsedSec / 60);
  const secs = elapsedSec % 60;
  const elapsedLabel = `${mins}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className="fixed inset-0 z-[90] bg-black/80 flex items-center justify-center p-3 sm:p-4"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg max-h-[92dvh] overflow-y-auto bg-[#1b202b] border border-white/15 rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-4 sm:px-5 py-3.5 bg-[#232938] border-b border-white/10">
          <div className="flex items-center gap-3 min-w-0">
            <img
              src="/icon.svg"
              alt="TD Zombies"
              className="w-10 h-10 rounded-lg border border-amber-400/40 shrink-0"
            />
            <div className="min-w-0">
              <h2 className="text-sm sm:text-base font-bold text-white truncate">
                Сборка Android .APK с телефона
              </h2>
              <p className="text-[11px] text-slate-400 truncate">
                Tower Defense: Военные vs Зомби
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label="Закрыть"
            className="w-10 h-10 flex items-center justify-center rounded-lg hover:bg-white/10 text-slate-300 shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-4 text-xs sm:text-sm text-slate-200">
          {/* Primary Section: 1-Click GitHub Cloud APK Builder */}
          <section className="p-4 rounded-xl bg-[#141922] border border-sky-500/45 space-y-4">
            <div className="flex items-start gap-2.5">
              <Rocket className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-white text-sm sm:text-base">
                  Автозагрузка в ваш GitHub (без ПК)
                </h3>
                <p className="text-xs text-slate-300 mt-1">
                  Игра сама создаст репозиторий, загрузит все файлы с иконкой и запустит облачную сборку настоящего файла{' '}
                  <span className="font-mono text-amber-300">.apk</span>.
                </p>
              </div>
            </div>

            {!repoInfo ? (
              <div className="space-y-3.5">
                {/* Step 1 */}
                <div className="p-3 rounded-lg bg-[#1b2230] border border-white/10 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-300">
                    <span className="w-5 h-5 rounded-full bg-sky-500/20 border border-sky-400/50 flex items-center justify-center text-[11px] text-sky-200 shrink-0">
                      1
                    </span>
                    <span>Получите ключ доступа GitHub</span>
                  </div>
                  <p className="text-[11px] text-slate-300 leading-relaxed">
                    На открывшейся странице галочки <b>repo</b> и <b>workflow</b> уже отмечены. Пролистайте вниз, нажмите зелёную кнопку{' '}
                    <b>Generate token</b> и скопируйте ключ.
                  </p>
                  <a
                    href={GITHUB_TOKEN_CREATE_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-xs sm:text-sm font-bold text-white"
                  >
                    <KeyRound className="w-4 h-4" />
                    <span>Получить ключ на GitHub</span>
                    <ExternalLink className="w-3.5 h-3.5 opacity-85" />
                  </a>
                </div>

                {/* Step 2 */}
                <div className="p-3 rounded-lg bg-[#1b2230] border border-white/10 space-y-3">
                  <div className="flex items-center gap-2 text-xs font-bold text-emerald-300">
                    <span className="w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-400/50 flex items-center justify-center text-[11px] text-emerald-200 shrink-0">
                      2
                    </span>
                    <span>Вставьте ключ и запустите сборку</span>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="gh-token-input"
                      className="block text-[11px] font-semibold text-slate-300"
                    >
                      Ключ GitHub (используется один раз, нигде не сохраняется)
                    </label>
                    <div className="flex items-center gap-1.5">
                      <input
                        id="gh-token-input"
                        type={showToken ? 'text' : 'password'}
                        value={token}
                        onChange={(e) => setToken(e.target.value)}
                        placeholder="ghp_..."
                        autoComplete="off"
                        spellCheck={false}
                        className="flex-1 min-w-0 h-11 px-3 rounded-lg bg-[#0f141d] border border-white/15 text-xs sm:text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                      />
                      <button
                        type="button"
                        onClick={() => setShowToken((v) => !v)}
                        aria-label={showToken ? 'Скрыть ключ' : 'Показать ключ'}
                        className="w-11 h-11 flex items-center justify-center rounded-lg bg-[#252d3e] hover:bg-[#30394d] text-slate-300 shrink-0"
                      >
                        {showToken ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                      {token && (
                        <button
                          type="button"
                          onClick={() => setToken('')}
                          aria-label="Очистить ключ"
                          className="w-11 h-11 flex items-center justify-center rounded-lg bg-[#252d3e] hover:bg-rose-900/60 text-slate-300 hover:text-rose-200 shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="gh-repo-input"
                      className="block text-[11px] font-semibold text-slate-300"
                    >
                      Имя репозитория на GitHub
                    </label>
                    <input
                      id="gh-repo-input"
                      type="text"
                      value={repoName}
                      onChange={(e) => setRepoName(e.target.value)}
                      placeholder="td-zombies"
                      autoComplete="off"
                      spellCheck={false}
                      className="w-full h-11 px-3 rounded-lg bg-[#0f141d] border border-white/15 text-xs sm:text-sm font-mono text-white placeholder:text-slate-500 focus:outline-none focus:border-sky-400"
                    />
                  </div>

                  {errorText && (
                    <div className="flex items-start gap-2 p-3 rounded-lg bg-rose-950/60 border border-rose-500/50 text-xs text-rose-200">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                      <span>{errorText}</span>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={uploading}
                    onClick={() => void handleUploadAndBuild()}
                    className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-600 hover:bg-emerald-500 disabled:bg-emerald-800/60 disabled:text-emerald-200 text-sm font-bold text-white shadow-lg"
                  >
                    {uploading ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Загрузка файлов в GitHub…</span>
                      </>
                    ) : (
                      <>
                        <Rocket className="w-4 h-4" />
                        <span>Загрузить проект и собрать .APK</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Step 3: Live Build Status & Download */
              <div className="space-y-3">
                <div className="p-3 rounded-lg bg-emerald-950/45 border border-emerald-500/40 text-xs text-emerald-200 flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                  <div>
                    <div className="font-bold text-emerald-300">
                      Загружено файлов: {repoInfo.filesUploaded}
                    </div>
                    <div className="text-slate-300 mt-0.5">
                      Репозиторий:{' '}
                      <span className="font-mono text-white">
                        {repoInfo.owner}/{repoInfo.repoName}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Live status banner */}
                {statusInfo?.apkDownloadUrl ? (
                  <div className="p-4 rounded-lg bg-emerald-900/40 border border-emerald-400/60 space-y-3">
                    <div className="flex items-center gap-2 text-emerald-300 font-bold text-sm">
                      <CheckCircle2 className="w-5 h-5 shrink-0" />
                      <span>Готово! Файл .APK собран</span>
                    </div>
                    <a
                      href={statusInfo.apkDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[48px] flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-sm font-black text-[#0a1210] shadow-lg"
                    >
                      <Download className="w-5 h-5" />
                      <span>
                        Скачать {statusInfo.apkName ?? 'TD_Zombies.apk'}
                        {statusInfo.apkSize > 0
                          ? ` (${formatFileSizeMb(statusInfo.apkSize)})`
                          : ''}
                      </span>
                    </a>
                    <p className="text-[11px] text-emerald-100/90">
                      После скачивания откройте файл и разрешите установку из неизвестных источников.
                    </p>
                  </div>
                ) : statusInfo?.buildStatus === 'failure' ? (
                  <div className="p-3.5 rounded-lg bg-rose-950/60 border border-rose-500/50 space-y-2 text-xs text-rose-200">
                    <div className="flex items-center gap-2 font-bold text-rose-300">
                      <AlertCircle className="w-4 h-4 shrink-0" />
                      <span>Сборка завершилась с ошибкой</span>
                    </div>
                    <p>
                      Откройте страницу Actions на GitHub, чтобы посмотреть причину, или попробуйте повторить загрузку.
                    </p>
                  </div>
                ) : (
                  <div className="p-3.5 rounded-lg bg-[#1b2230] border border-sky-400/40 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 text-sky-300 font-bold text-xs sm:text-sm">
                        <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                        <span>
                          {statusInfo?.buildStatus === 'in_progress'
                            ? 'Собирается Android .APK…'
                            : 'Запуск облачной сборки…'}
                        </span>
                      </div>
                      <span className="flex items-center gap-1 font-mono text-[11px] text-slate-300 shrink-0">
                        <Clock className="w-3.5 h-3.5 text-amber-300" />
                        {elapsedLabel}
                      </span>
                    </div>
                    <p className="text-[11px] text-slate-300">
                      Обычно сборка занимает 3–5 минут. Статус проверяется автоматически каждые 15 секунд — не закрывайте это окно.
                    </p>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={checkingStatus}
                    onClick={() =>
                      void checkBuildStatus(repoInfo.owner, repoInfo.repoName)
                    }
                    className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#252d3e] hover:bg-[#313b50] disabled:opacity-50 text-xs font-semibold text-white"
                  >
                    <RefreshCw
                      className={`w-4 h-4 ${checkingStatus ? 'animate-spin' : ''}`}
                    />
                    <span>Проверить сейчас</span>
                  </button>

                  <a
                    href={statusInfo?.runUrl ?? repoInfo.actionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="min-h-[44px] flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-[#252d3e] hover:bg-[#313b50] text-xs font-semibold text-sky-300"
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span>Открыть сборку</span>
                  </a>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <a
                    href={repoInfo.releasesUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-300 hover:underline flex items-center gap-1"
                  >
                    <ExternalLink className="w-3 h-3" />
                    <span>Раздел Releases</span>
                  </a>
                  <button
                    type="button"
                    onClick={resetWizard}
                    className="text-slate-400 hover:text-white underline underline-offset-2"
                  >
                    Загрузить заново
                  </button>
                </div>
              </div>
            )}
          </section>

          {/* Secondary Section: Instant PWA Home-Screen Install */}
          <section className="p-3.5 rounded-xl bg-emerald-950/30 border border-emerald-500/35 space-y-2.5">
            <div className="flex items-start gap-2.5">
              <Smartphone className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-emerald-300 text-xs sm:text-sm">
                  Играть прямо сейчас без APK (на экран телефона)
                </h3>
                <p className="text-[11px] text-slate-300 mt-0.5">
                  Иконка «TD Zombies», экран загрузки, меню и все звуки откроются на весь экран без браузера.
                </p>
              </div>
            </div>

            {isInstalled ? (
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-600/20 text-emerald-300 text-xs font-semibold">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Игра уже установлена на этом устройстве!</span>
              </div>
            ) : canInstallPrompt ? (
              <button
                type="button"
                onClick={() => void install()}
                className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-emerald-700 hover:bg-emerald-600 text-xs font-bold text-white"
              >
                <Download className="w-4 h-4" />
                <span>Установить игру на телефон</span>
              </button>
            ) : isIOS ? (
              <div className="p-2.5 rounded-lg bg-[#141922] border border-white/10 text-[11px] text-slate-300 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-white">
                  <Share className="w-3.5 h-3.5 text-sky-400" />
                  <span>Safari: «Поделиться» → «На экран „Домой“»</span>
                </div>
              </div>
            ) : (
              <p className="p-2.5 rounded-lg bg-[#141922] border border-white/10 text-[11px] text-slate-300">
                Chrome: нажмите <b>⋮</b> → <b>«Установить приложение»</b> или <b>«Добавить на главный экран»</b>.
              </p>
            )}
          </section>

          {/* Tertiary Fallback: Manual ZIP download */}
          <a
            href="/api/download-android-project"
            download="TowerDefense_Android_APK_Project.zip"
            className="w-full min-h-[42px] flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#232938] hover:bg-[#2d3548] border border-white/10 text-xs font-semibold text-slate-300"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Запасной вариант: скачать .ZIP проект вручную</span>
          </a>
        </div>
      </div>
    </div>
  );
};
