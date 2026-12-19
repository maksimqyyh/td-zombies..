import React, { useState } from 'react';
import { Check, Copy, Download, FileCode2, Sliders, X } from 'lucide-react';
import { TD_LUAU_SCRIPTS } from '../data/tdUnitsAndLuau';
import { UnitDefinition, UnitTypeId } from '../types/td';
import { buildTowerDefenseRbxlx } from '../utils/rbxlxBuilder';

interface RobloxStudioKitDrawerProps {
  open: boolean;
  units: UnitDefinition[];
  onClose: () => void;
  onUpdateUnit: (id: UnitTypeId, patch: Partial<UnitDefinition>) => void;
}

export const RobloxStudioKitDrawer: React.FC<RobloxStudioKitDrawerProps> = ({
  open,
  units,
  onClose,
  onUpdateUnit,
}) => {
  const [activeTab, setActiveTab] = useState<'export' | 'scripts' | 'stats'>('export');
  const [selectedScriptId, setSelectedScriptId] = useState(TD_LUAU_SCRIPTS[0].id);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const activeScript =
    TD_LUAU_SCRIPTS.find((s) => s.id === selectedScriptId) ?? TD_LUAU_SCRIPTS[0];
  const scriptCode = activeScript.buildSource(units);

  const handleDownloadRbxlx = () => {
    const xml = buildTowerDefenseRbxlx(units);
    const blob = new Blob([xml], { type: 'application/xml' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TowerDefense_MilitaryVsZombies.rbxlx';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopy = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    } catch {
      // Ignore clipboard restrictions
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-4xl h-[82vh] bg-[#1e2027] border border-white/15 rounded-lg flex flex-col overflow-hidden shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#252832] border-b border-white/10">
          <div>
            <h2 className="text-sm font-bold text-white">
              Экспорт в настоящий Roblox Studio (.rbxlx и Luau)
            </h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Готовая карта, 8 военных юнитов с 3D-превью и характеристиками в магазине, прокачка до 10 уровня, 100 случайных бафов и все Luau-скрипты.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded hover:bg-white/10 text-slate-300"
            aria-label="Закрыть"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation tabs */}
        <div className="flex items-center gap-2 px-5 py-2.5 bg-[#1a1c22] border-b border-white/10">
          <button
            type="button"
            onClick={() => setActiveTab('export')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'export'
                ? 'bg-[#0078d4] text-white'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Скачать .rbxlx (Всё сразу)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('scripts')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'scripts'
                ? 'bg-[#0078d4] text-white'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <FileCode2 className="w-3.5 h-3.5" />
            <span>Luau-скрипты (4 файла)</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('stats')}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-semibold transition-colors whitespace-nowrap ${
              activeTab === 'stats'
                ? 'bg-[#0078d4] text-white'
                : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            <Sliders className="w-3.5 h-3.5" />
            <span>Настройка баланса юнитов</span>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-hidden flex flex-col">
          {activeTab === 'export' && (
            <div className="p-6 overflow-y-auto space-y-5">
              <div className="p-5 rounded-lg bg-[#252832] border border-white/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="text-base font-bold text-white">
                    TowerDefense_MilitaryVsZombies.rbxlx
                  </h3>
                  <p className="text-xs text-slate-300 mt-1 max-w-xl leading-relaxed">
                    Содержит свободное 3D-лобби (выбор режима и магазин с 3D-моделями и характеристиками юнитов), дорогу с Waypoints, базу 100 HP с полоской здоровья, 8 военных юнитов (Пистолетчик со старта + 7 открываются в магазине), прокачку до 10 уровня со случайным бафом из 100 уникальных усилений и 6 видов зомби.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadRbxlx}
                  className="flex items-center justify-center gap-2 px-5 py-3 rounded-md bg-[#0078d4] hover:bg-[#0086ed] text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  <span>Скачать .rbxlx</span>
                </button>
              </div>

              <div className="grid sm:grid-cols-3 gap-4 text-xs">
                <div className="p-4 rounded-md bg-[#252832] border border-white/10 space-y-1.5">
                  <p className="font-semibold text-white">01. Скачайте файл</p>
                  <p className="text-slate-400 leading-relaxed">
                    Нажмите «Скачать .rbxlx» выше. Файл сохранится на компьютер в формате XML-проекта Roblox Studio.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-[#252832] border border-white/10 space-y-1.5">
                  <p className="font-semibold text-white">02. Откройте в Roblox Studio</p>
                  <p className="text-slate-400 leading-relaxed">
                    Запустите Roblox Studio на ПК и выберите <span className="text-slate-200 font-medium">File → Open from File...</span> или дважды кликните по файлу.
                  </p>
                </div>
                <div className="p-4 rounded-md bg-[#252832] border border-white/10 space-y-1.5">
                  <p className="font-semibold text-white">03. Нажмите Play (F5)</p>
                  <p className="text-slate-400 leading-relaxed">
                    Вы появитесь в Лобби: выберите режим, телепортируйтесь на карту, ставьте и прокачивайте солдат!
                  </p>
                </div>
              </div>

              <div className="p-4 rounded-md bg-[#181a20] border border-white/10 text-xs text-slate-300 space-y-2">
                <p className="font-semibold text-white">Что внутри файла .rbxlx:</p>
                <div className="grid sm:grid-cols-2 gap-2 font-mono text-[11px] text-slate-400">
                  <div>Workspace/Lobby (Спавн, 3 пада режимов, пад Магазина)</div>
                  <div>Workspace/Map (Дорога, База HQ 100 HP)</div>
                  <div>ReplicatedStorage/UnitModels (8 юнитов + пикап и FPV-дрон)</div>
                  <div>ReplicatedStorage/ZombieModels (6 видов зомби + HP)</div>
                  <div>ServerScriptService/TowerDefenseServer (Script)</div>
                  <div>StarterGui/TowerShopGui + PlacementClient</div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'scripts' && (
            <div className="flex-1 min-h-0 flex">
              <div className="w-60 border-r border-white/10 bg-[#1a1c22] p-2 space-y-1 overflow-y-auto">
                {TD_LUAU_SCRIPTS.map((scr) => (
                  <button
                    key={scr.id}
                    type="button"
                    onClick={() => setSelectedScriptId(scr.id)}
                    className={`w-full text-left px-3 py-2 rounded transition-colors ${
                      activeScript.id === scr.id
                        ? 'bg-[#0078d4] text-white'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="text-xs font-semibold truncate">{scr.name}</div>
                    <div className="text-[11px] opacity-80 truncate">
                      {scr.className}
                    </div>
                  </button>
                ))}
              </div>

              <div className="flex-1 flex flex-col min-w-0">
                <div className="flex items-center justify-between gap-4 px-4 py-2.5 bg-[#22252e] border-b border-white/10">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-white truncate">
                      Куда вставить: {activeScript.location}
                    </p>
                    <p className="text-[11px] text-slate-400 truncate">
                      {activeScript.description}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleCopy(activeScript.id, scriptCode)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#323642] hover:bg-[#3d4250] text-xs font-medium text-white whitespace-nowrap shrink-0"
                  >
                    {copiedId === activeScript.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Скопировано</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Копировать код</span>
                      </>
                    )}
                  </button>
                </div>

                <pre className="flex-1 overflow-auto p-4 bg-[#14161b] text-[#e2e8f0] font-mono text-xs leading-relaxed m-0">
                  <code>{scriptCode}</code>
                </pre>
              </div>
            </div>
          )}

          {activeTab === 'stats' && (
            <div className="p-5 overflow-y-auto space-y-3">
              <p className="text-xs text-slate-400">
                Изменения сразу применяются в 3D-игре и автоматически попадают в Luau-модуль UnitStats и файл .rbxlx.
              </p>

              <div className="space-y-2.5">
                {units.map((u) => (
                  <div
                    key={u.id}
                    className="p-3.5 rounded-md bg-[#252832] border border-white/10 grid grid-cols-1 md:grid-cols-[200px_1fr] gap-4 items-center"
                  >
                    <div>
                      <div className="text-sm font-semibold text-white">
                        {u.nameRu}
                      </div>
                      <div className="text-[11px] text-slate-400 font-mono">
                        {u.robloxName} · {u.roleRu}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-xs">
                      <label className="space-y-1">
                        <span className="text-slate-400 block">Магазин ($)</span>
                        <input
                          type="number"
                          min={0}
                          step={50}
                          value={u.unlockCost}
                          onChange={(e) =>
                            onUpdateUnit(u.id, {
                              unlockCost: Math.max(0, Number(e.target.value) || 0),
                            })
                          }
                          className="w-full bg-[#17191f] border border-white/10 rounded px-2.5 py-1.5 font-mono tabular-nums text-white focus:outline-none focus:border-[#00a2ff]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">Установка ($)</span>
                        <input
                          type="number"
                          min={25}
                          step={25}
                          value={u.cost}
                          onChange={(e) =>
                            onUpdateUnit(u.id, {
                              cost: Math.max(25, Number(e.target.value) || 50),
                            })
                          }
                          className="w-full bg-[#17191f] border border-white/10 rounded px-2.5 py-1.5 font-mono tabular-nums text-white focus:outline-none focus:border-[#00a2ff]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">Урон</span>
                        <input
                          type="number"
                          min={1}
                          value={u.damage}
                          onChange={(e) =>
                            onUpdateUnit(u.id, {
                              damage: Math.max(1, Number(e.target.value) || 1),
                            })
                          }
                          className="w-full bg-[#17191f] border border-white/10 rounded px-2.5 py-1.5 font-mono tabular-nums text-white focus:outline-none focus:border-[#00a2ff]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">Дальность</span>
                        <input
                          type="number"
                          min={5}
                          max={60}
                          value={u.range}
                          onChange={(e) =>
                            onUpdateUnit(u.id, {
                              range: Math.max(5, Number(e.target.value) || 10),
                            })
                          }
                          className="w-full bg-[#17191f] border border-white/10 rounded px-2.5 py-1.5 font-mono tabular-nums text-white focus:outline-none focus:border-[#00a2ff]"
                        />
                      </label>

                      <label className="space-y-1">
                        <span className="text-slate-400 block">Выстрелов/сек</span>
                        <input
                          type="number"
                          min={0.2}
                          max={20}
                          step={0.1}
                          value={u.fireRate}
                          onChange={(e) =>
                            onUpdateUnit(u.id, {
                              fireRate: Math.max(0.2, Number(e.target.value) || 1),
                            })
                          }
                          className="w-full bg-[#17191f] border border-white/10 rounded px-2.5 py-1.5 font-mono tabular-nums text-white focus:outline-none focus:border-[#00a2ff]"
                        />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
