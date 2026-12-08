import React, { useState, useMemo, useEffect } from "react";
import {
  Calculator,
  Plus,
  Trash2,
  Copy,
  Check,
  Search,
  Clock,
  Zap,
  Building2,
  RotateCcw,
  ChevronDown,
  ChevronUp,
  ArrowRight,
  FlaskConical,
} from "lucide-react";
import {
  ALL_BUILDINGS,
  BUILDING_BY_ID,
  BUILDING_CATEGORIES,
  BuildingCategory,
  formatDurationSeconds,
} from "../data/buildingsCalculatorData";
import { formatCompactNumber, formatExactNumber } from "../data/sanctuaryData";

export interface PlanItem {
  buildingId: number;
  from: number;
  to: number;
}

interface AllBuildingsCalculatorProps {
  externalPlanTrigger?: { items: PlanItem[]; nonce: number } | null;
}

const STORAGE_KEY = "last_asylum_buildings_calc_plan_v1";
const SPEED_STORAGE_KEY = "last_asylum_buildings_calc_speed_v1";

const DEFAULT_PLAN: PlanItem[] = [{ buildingId: 1001, from: 24, to: 25 }];

function loadInitialPlan(): PlanItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PLAN;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_PLAN;
    const valid = parsed.filter(
      (x): x is PlanItem =>
        x &&
        typeof x.buildingId === "number" &&
        Boolean(BUILDING_BY_ID[x.buildingId]) &&
        typeof x.from === "number" &&
        typeof x.to === "number" &&
        x.from >= 0 &&
        x.to > x.from &&
        x.to <= BUILDING_BY_ID[x.buildingId].max
    );
    return valid.length > 0 ? valid : DEFAULT_PLAN;
  } catch {
    return DEFAULT_PLAN;
  }
}

export const AllBuildingsCalculator: React.FC<AllBuildingsCalculatorProps> = ({
  externalPlanTrigger,
}) => {
  const [plan, setPlan] = useState<PlanItem[]>(loadInitialPlan);
  const [speedBonus, setSpeedBonus] = useState<number>(() => {
    try {
      const saved = Number(localStorage.getItem(SPEED_STORAGE_KEY));
      return Number.isFinite(saved) && saved >= 0 ? saved : 100;
    } catch {
      return 100;
    }
  });

  // Add-building browser state
  const [selectedCategory, setSelectedCategory] = useState<BuildingCategory | "all">("all");
  const [buildingSearch, setBuildingSearch] = useState<string>("");
  const [selectedToAddId, setSelectedToAddId] = useState<number>(1007); // 1st Lab default

  // Inspector table building
  const [inspectedBuildingId, setInspectedBuildingId] = useState<number>(1001);
  const [exactNumbers, setExactNumbers] = useState<boolean>(false);

  // Optional player resources & speedups stock
  const [showStockPanel, setShowStockPanel] = useState<boolean>(false);
  const [stockGrainM, setStockGrainM] = useState<string>("");
  const [stockTimberM, setStockTimberM] = useState<string>("");
  const [stockHerbM, setStockHerbM] = useState<string>("");
  const [stockSpeedupHours, setStockSpeedupHours] = useState<string>("");

  const [copiedSummary, setCopiedSummary] = useState<boolean>(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(plan));
    } catch {
      // ignore storage errors
    }
  }, [plan]);

  useEffect(() => {
    try {
      localStorage.setItem(SPEED_STORAGE_KEY, String(speedBonus));
    } catch {
      // ignore
    }
  }, [speedBonus]);

  // Apply external trigger (e.g. from Sanctuary tab button)
  useEffect(() => {
    if (externalPlanTrigger && externalPlanTrigger.items.length > 0) {
      setPlan(externalPlanTrigger.items);
      setInspectedBuildingId(externalPlanTrigger.items[0].buildingId);
    }
  }, [externalPlanTrigger]);

  // Filtered buildings for adding & level inspector
  const filteredCatalog = useMemo(() => {
    const q = buildingSearch.trim().toLowerCase();
    return ALL_BUILDINGS.filter((b) => {
      if (selectedCategory !== "all" && b.cat !== selectedCategory) return false;
      if (q && !b.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [selectedCategory, buildingSearch]);

  // Keep dropdown selection synced if filtered list changes
  useEffect(() => {
    if (
      filteredCatalog.length > 0 &&
      !filteredCatalog.some((b) => b.id === selectedToAddId)
    ) {
      setSelectedToAddId(filteredCatalog[0].id);
    }
  }, [filteredCatalog, selectedToAddId]);

  const addOrFocusBuilding = (buildingId: number, targetTo?: number) => {
    const def = BUILDING_BY_ID[buildingId];
    if (!def) return;

    setPlan((prev) => {
      const existing = prev.find((p) => p.buildingId === buildingId);
      if (existing) {
        if (targetTo && targetTo > existing.to && targetTo <= def.max) {
          return prev.map((p) =>
            p.buildingId === buildingId ? { ...p, to: targetTo } : p
          );
        }
        return prev;
      }

      // If Sanctuary is in the plan, try to find the last level already required by Sanctuary <= sanc.from
      let smartFrom: number | null = null;
      const sancInPlan = prev.find((p) => p.buildingId === 1001);
      if (sancInPlan && targetTo !== undefined && buildingId !== 1001) {
        const sancDef = BUILDING_BY_ID[1001];
        if (sancDef) {
          let prevMax = 0;
          for (const lvl of sancDef.levels) {
            if (lvl[0] <= sancInPlan.from) {
              for (const [rid, rlvl] of lvl[7]) {
                if (rid === buildingId && rlvl > prevMax) prevMax = rlvl;
              }
            }
          }
          if (prevMax > 0 && prevMax < targetTo) smartFrom = prevMax;
        }
      }

      const defaultFrom =
        smartFrom !== null
          ? smartFrom
          : targetTo !== undefined
          ? Math.max(0, targetTo - 1)
          : def.max === 1
          ? 0
          : Math.min(def.max - 1, 20);
      const defaultTo =
        targetTo !== undefined
          ? Math.min(def.max, targetTo)
          : Math.min(def.max, defaultFrom + 1);
      return [...prev, { buildingId, from: defaultFrom, to: defaultTo }];
    });
    setInspectedBuildingId(buildingId);
  };

  const updatePlanItem = (buildingId: number, patch: Partial<PlanItem>) => {
    const def = BUILDING_BY_ID[buildingId];
    if (!def) return;
    setPlan((prev) =>
      prev.map((item) => {
        if (item.buildingId !== buildingId) return item;
        const nextFrom = patch.from !== undefined ? patch.from : item.from;
        let nextTo = patch.to !== undefined ? patch.to : item.to;
        if (nextTo <= nextFrom) {
          nextTo = Math.min(def.max, nextFrom + 1);
        }
        return { ...item, from: nextFrom, to: nextTo };
      })
    );
  };

  const removePlanItem = (buildingId: number) => {
    setPlan((prev) => prev.filter((p) => p.buildingId !== buildingId));
  };

  const handleResetPlan = () => {
    setPlan(DEFAULT_PLAN);
    setInspectedBuildingId(1001);
  };

  // Detailed calculation per plan item and total
  const calculated = useMemo(() => {
    const speedFactor = 1 + Math.max(0, speedBonus) / 100;

    let totalGrain = 0;
    let totalTimber = 0;
    let totalHerb = 0;
    let totalBaseSec = 0;
    let totalPowerGain = 0;
    let totalHeroExp = 0;
    const reqMaxMap = new Map<number, number>();
    const reqNeededByMap = new Map<number, string[]>();
    const planById = new Map(plan.map((p) => [p.buildingId, p]));

    const rows = plan.map((item) => {
      const def = BUILDING_BY_ID[item.buildingId];
      if (!def) {
        return {
          item,
          def: null,
          grain: 0,
          timber: 0,
          herb: 0,
          baseSec: 0,
          adjustedSec: 0,
          powerGain: 0,
          heroExp: 0,
          rowReqs: [] as { id: number; name: string; level: number }[],
        };
      }

      const levelsInRange = def.levels.filter(
        (lvl) => lvl[0] > item.from && lvl[0] <= item.to
      );

      let grain = 0;
      let timber = 0;
      let herb = 0;
      let baseSec = 0;
      let heroExp = 0;
      const rowReqMap = new Map<number, number>();

      for (const lvl of levelsInRange) {
        grain += lvl[1];
        timber += lvl[2];
        herb += lvl[3];
        baseSec += lvl[4];
        heroExp += lvl[6];
        for (const [reqId, reqLvl] of lvl[7]) {
          const prevMax = reqMaxMap.get(reqId) || 0;
          if (reqLvl > prevMax) reqMaxMap.set(reqId, reqLvl);

          const prevRowMax = rowReqMap.get(reqId) || 0;
          if (reqLvl > prevRowMax) rowReqMap.set(reqId, reqLvl);

          const reqInPlan = planById.get(reqId);
          if (!reqInPlan || reqInPlan.from < reqLvl) {
            const callers = reqNeededByMap.get(reqId) || [];
            const label = `${def.name} ур.${item.to}`;
            if (!callers.includes(label)) {
              callers.push(label);
              reqNeededByMap.set(reqId, callers);
            }
          }
        }
      }

      const rowReqs = Array.from(rowReqMap.entries())
        .filter(([id, level]) => {
          const inPlan = planById.get(id);
          return !inPlan || inPlan.from < level;
        })
        .map(([id, level]) => ({
          id,
          name: BUILDING_BY_ID[id]?.name || `#${id}`,
          level,
        }))
        .sort((a, b) => b.level - a.level);

      const fromLevelRow =
        item.from > 0 ? def.levels.find((l) => l[0] === item.from) : undefined;
      const toLevelRow = def.levels.find((l) => l[0] === item.to);
      const fromPower = fromLevelRow ? fromLevelRow[5] : 0;
      const toPower = toLevelRow ? toLevelRow[5] : fromPower;
      const powerGain = Math.max(0, toPower - fromPower);

      totalGrain += grain;
      totalTimber += timber;
      totalHerb += herb;
      totalBaseSec += baseSec;
      totalPowerGain += powerGain;
      totalHeroExp += heroExp;

      return {
        item,
        def,
        grain,
        timber,
        herb,
        baseSec,
        adjustedSec: baseSec / speedFactor,
        powerGain,
        heroExp,
        rowReqs,
      };
    });

    const totalAdjustedSec = totalBaseSec / speedFactor;
    const speedupSec = (Number.parseFloat(stockSpeedupHours) || 0) * 3600;
    const remainingSec = Math.max(0, totalAdjustedSec - speedupSec);

    const grainHave = (Number.parseFloat(stockGrainM) || 0) * 1_000_000;
    const timberHave = (Number.parseFloat(stockTimberM) || 0) * 1_000_000;
    const herbHave = (Number.parseFloat(stockHerbM) || 0) * 1_000_000;

    // Exclude prerequisites already satisfied at the starting `from` level in the plan (e.g. Sanctuary 27 when upgrading 27 -> 28)
    const prerequisites = Array.from(reqMaxMap.entries())
      .map(([buildingId, requiredLevel]) => {
        const def = BUILDING_BY_ID[buildingId];
        const inPlan = plan.find((p) => p.buildingId === buildingId);
        const alreadyStartedAtOrAbove = inPlan ? inPlan.from >= requiredLevel : false;
        const isCovered = inPlan ? inPlan.to >= requiredLevel : false;
        const neededBy = reqNeededByMap.get(buildingId) || [];
        return {
          buildingId,
          name: def?.name || `#${buildingId}`,
          requiredLevel,
          inPlan,
          alreadyStartedAtOrAbove,
          isCovered,
          neededBy,
        };
      })
      .filter((req) => !req.alreadyStartedAtOrAbove)
      .sort((a, b) => b.requiredLevel - a.requiredLevel);

    const missingPrerequisitesCount = prerequisites.filter((p) => !p.isCovered).length;

    return {
      rows,
      totalGrain,
      totalTimber,
      totalHerb,
      totalBaseSec,
      totalAdjustedSec,
      remainingSec,
      totalPowerGain,
      totalHeroExp,
      prerequisites,
      missingPrerequisitesCount,
      reqNeededByMap,
      deficitGrain: Math.max(0, totalGrain - grainHave),
      deficitTimber: Math.max(0, totalTimber - timberHave),
      deficitHerb: Math.max(0, totalHerb - herbHave),
      hasStockValues:
        Boolean(stockGrainM) ||
        Boolean(stockTimberM) ||
        Boolean(stockHerbM) ||
        Boolean(stockSpeedupHours),
    };
  }, [plan, speedBonus, stockGrainM, stockTimberM, stockHerbM, stockSpeedupHours]);

  const handleAddMissingPrerequisites = () => {
    setPlan((prev) => {
      const next = [...prev];
      const sancInPlan = prev.find((p) => p.buildingId === 1001);

      for (const req of calculated.prerequisites) {
        if (req.isCovered) continue;
        const def = BUILDING_BY_ID[req.buildingId];
        if (!def) continue;
        const existingIdx = next.findIndex((p) => p.buildingId === req.buildingId);
        if (existingIdx !== -1) {
          if (next[existingIdx].to < req.requiredLevel) {
            next[existingIdx] = {
              ...next[existingIdx],
              to: Math.min(def.max, req.requiredLevel),
            };
          }
        } else {
          let smartFrom = Math.max(0, req.requiredLevel - 1);
          if (sancInPlan && req.buildingId !== 1001) {
            const sancDef = BUILDING_BY_ID[1001];
            if (sancDef) {
              let prevMax = 0;
              for (const lvl of sancDef.levels) {
                if (lvl[0] <= sancInPlan.from) {
                  for (const [rid, rlvl] of lvl[7]) {
                    if (rid === req.buildingId && rlvl > prevMax) prevMax = rlvl;
                  }
                }
              }
              if (prevMax > 0 && prevMax < req.requiredLevel) {
                smartFrom = prevMax;
              }
            }
          }
          next.push({
            buildingId: req.buildingId,
            from: smartFrom,
            to: Math.min(def.max, req.requiredLevel),
          });
        }
      }
      return next;
    });
  };

  const handleCopySummary = () => {
    const lines = calculated.rows
      .filter((r) => r.def)
      .map(
        (r) =>
          `• ${r.def!.name}: ${r.item.from} ➔ ${r.item.to} ур. (З: ${formatCompactNumber(
            r.grain
          )}, Д: ${formatCompactNumber(r.timber)}, Т: ${formatCompactNumber(
            r.herb
          )}, ⏱ ${formatDurationSeconds(r.adjustedSec)})`
      );
    const reqList = calculated.prerequisites
      .map((p) => `${p.name} ур.${p.requiredLevel}`)
      .join(", ");

    const text = `🏗️ ПЛАН СТРОИТЕЛЬСТВА (бонус скорости +${speedBonus}%):
${lines.join("\n")}

ИТОГО:
• Зерно: ${formatCompactNumber(calculated.totalGrain)}
• Древесина: ${formatCompactNumber(calculated.totalTimber)}
• Трава: ${formatCompactNumber(calculated.totalHerb)}
• Время (с бонусом +${speedBonus}%): ${formatDurationSeconds(calculated.totalAdjustedSec)} (без бонуса: ${formatDurationSeconds(calculated.totalBaseSec)})
• Мощь: +${formatExactNumber(calculated.totalPowerGain)} | Противоядие: ${formatCompactNumber(calculated.totalHeroExp)}
${reqList ? `\nТребуемые здания: ${reqList}` : ""}`;

    navigator.clipboard.writeText(text);
    setCopiedSummary(true);
    setTimeout(() => setCopiedSummary(false), 2500);
  };

  const inspectedBuilding = BUILDING_BY_ID[inspectedBuildingId] || ALL_BUILDINGS[0];
  const speedFactor = 1 + Math.max(0, speedBonus) / 100;

  return (
    <div className="space-y-6">
      {/* Main Planner Card */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 sm:p-6 shadow-xs space-y-5">
        {/* Top Row: Heading + Speed Control + Copy/Reset */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex-shrink-0">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                Калькулятор ресурсов и времени по всем 41 зданиям
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                Добавьте одно или несколько зданий в очередь - получите суммарные ресурсы, точное время с учётом скорости строительства и список требуемых построек.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleCopySummary}
              disabled={plan.length === 0}
              className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-40 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              {copiedSummary ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Расчёт скопирован</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Скопировать расчёт</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleResetPlan}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold border border-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Сбросить</span>
            </button>
          </div>
        </div>

        {/* Add Building Toolbar + Construction Speed */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-end bg-slate-50 border border-slate-200 rounded-2xl p-4">
          {/* Category Filter + Building Search/Select */}
          <div className="lg:col-span-8 space-y-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
              <button
                type="button"
                onClick={() => setSelectedCategory("all")}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                  selectedCategory === "all"
                    ? "bg-slate-900 text-white"
                    : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                }`}
              >
                Все ({ALL_BUILDINGS.length})
              </button>
              {(Object.keys(BUILDING_CATEGORIES) as BuildingCategory[]).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold whitespace-nowrap cursor-pointer transition-colors ${
                    selectedCategory === cat
                      ? "bg-slate-900 text-white"
                      : "bg-white text-slate-700 border border-slate-200 hover:bg-slate-100"
                  }`}
                >
                  {BUILDING_CATEGORIES[cat]}
                </button>
              ))}
            </div>

            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative sm:w-52">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={buildingSearch}
                  onChange={(e) => setBuildingSearch(e.target.value)}
                  placeholder="Фильтр по названию..."
                  className="w-full bg-white border border-slate-300 rounded-xl pl-9 pr-3 py-2 text-xs sm:text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <select
                value={selectedToAddId}
                onChange={(e) => setSelectedToAddId(Number(e.target.value))}
                className="flex-1 bg-white border border-slate-300 rounded-xl px-3 py-2 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
              >
                {filteredCatalog.length > 0 ? (
                  filteredCatalog.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} (макс. {b.max} ур.)
                    </option>
                  ))
                ) : (
                  <option value={0}>Ничего не найдено</option>
                )}
              </select>

              <button
                type="button"
                disabled={filteredCatalog.length === 0}
                onClick={() => addOrFocusBuilding(selectedToAddId)}
                className="flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-40 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>Добавить в план</span>
              </button>
            </div>
          </div>

          {/* Construction Speed Bonus */}
          <div className="lg:col-span-4 space-y-2 border-t lg:border-t-0 lg:border-l border-slate-200 pt-3 lg:pt-0 lg:pl-4">
            <div className="flex items-center justify-between gap-2">
              <label className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                <Zap className="w-3.5 h-3.5 text-amber-600" />
                <span>Скорость строительства (%)</span>
              </label>
              <span className="text-[11px] font-mono text-slate-500 tabular-nums">
                ×{(1 + Math.max(0, speedBonus) / 100).toFixed(2)} темп
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <input
                type="number"
                min={0}
                max={2000}
                value={speedBonus}
                onChange={(e) => setSpeedBonus(Math.max(0, Number(e.target.value) || 0))}
                className="w-24 bg-white border border-slate-300 rounded-xl px-3 py-2 text-sm font-mono font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
              <button
                type="button"
                onClick={() => setSpeedBonus((s) => s + 50)}
                title="Прибавить бафф Министра Строительства (+50%)"
                className="px-2.5 py-2 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-900 border border-amber-300 text-xs font-bold cursor-pointer whitespace-nowrap"
              >
                +50% Министр
              </button>
              <button
                type="button"
                onClick={() => setSpeedBonus(0)}
                className="px-2.5 py-2 rounded-xl bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 text-xs font-semibold cursor-pointer"
              >
                0%
              </button>
            </div>
          </div>
        </div>

        {/* Active Plan Queue */}
        {plan.length === 0 ? (
          <div className="p-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 text-center space-y-2">
            <p className="text-sm font-bold text-slate-700">
              Очередь расчёта пуста
            </p>
            <p className="text-xs text-slate-500">
              Выберите нужное здание выше и нажмите «Добавить в план», чтобы рассчитать точные затраты.
            </p>
            <button
              type="button"
              onClick={handleResetPlan}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-amber-600 text-white text-xs font-bold hover:bg-amber-700 cursor-pointer"
            >
              <Building2 className="w-3.5 h-3.5" />
              <span>Добавить Святилище 24 ➔ 25</span>
            </button>
          </div>
        ) : (
          <div className="space-y-2.5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs text-slate-600 font-semibold">
              <span>Выбранные здания в плане ({plan.length})</span>
              <span className="text-[11px] text-slate-500">
                В «С» задайте ваш текущий уровень (или нажмите 🗑, если здание уже построено)
              </span>
            </div>

            <div className="divide-y divide-slate-200 border border-slate-200 rounded-2xl overflow-hidden bg-white">
              {calculated.rows.map(({ item, def, grain, timber, herb, adjustedSec, powerGain, rowReqs }) => {
                if (!def) return null;
                const isInspected = inspectedBuildingId === def.id;
                const neededBy = (calculated.reqNeededByMap.get(def.id) || []).filter(
                  (label) => !label.startsWith(def.name + " ")
                );

                return (
                  <div
                    key={def.id}
                    className={`p-3.5 sm:px-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 transition-colors ${
                      isInspected ? "bg-amber-50/40" : "hover:bg-slate-50/80"
                    }`}
                  >
                    {/* Left: Building name + context + From/To selectors */}
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4">
                      <button
                        type="button"
                        onClick={() => setInspectedBuildingId(def.id)}
                        className="text-left group flex items-start gap-2 cursor-pointer min-w-[215px]"
                      >
                        <Building2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isInspected ? "text-amber-600" : "text-slate-400 group-hover:text-amber-600"
                          }`}
                        />
                        <div className="min-w-0">
                          <span className="text-sm font-extrabold text-slate-900 group-hover:text-amber-800 block">
                            {def.name}
                          </span>
                          {neededBy.length > 0 && (
                            <span className="text-[11px] text-sky-800 font-medium block leading-tight mt-0.5">
                              Требуется для: {neededBy.join(", ")}
                              {def.id === 5006 ? " (достаточно 1 шт.)" : ""}
                            </span>
                          )}
                          {rowReqs.length > 0 && (
                            <span className="text-[11px] text-slate-500 block leading-tight mt-0.5">
                              Нужны заранее: {rowReqs.map((r) => `${r.name} ур.${r.level}`).join(" · ")}
                            </span>
                          )}
                        </div>
                      </button>

                      <div className="flex items-center gap-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500">С</span>
                          <select
                            value={item.from}
                            onChange={(e) =>
                              updatePlanItem(def.id, { from: Number(e.target.value) })
                            }
                            className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                          >
                            {Array.from({ length: def.max }, (_, idx) => idx).map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl} ур.
                              </option>
                            ))}
                          </select>
                        </div>

                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 shrink-0" />

                        <div className="flex items-center gap-1.5">
                          <span className="text-[11px] font-bold text-slate-500">До</span>
                          <select
                            value={item.to}
                            onChange={(e) =>
                              updatePlanItem(def.id, { to: Number(e.target.value) })
                            }
                            className="bg-slate-50 border border-slate-300 rounded-lg px-2 py-1.5 text-xs font-mono font-bold text-slate-900 tabular-nums focus:outline-none focus:ring-2 focus:ring-amber-500"
                          >
                            {Array.from(
                              { length: def.max - item.from },
                              (_, idx) => item.from + 1 + idx
                            ).map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl} ур.
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>
                    </div>

                    {/* Right: Inline Row Totals + Remove */}
                    <div className="flex flex-wrap items-center justify-between lg:justify-end gap-x-4 gap-y-1.5 text-xs tabular-nums">
                      <div className="flex items-center gap-3 font-mono font-semibold">
                        <span className="text-amber-800">
                          🌾 {formatCompactNumber(grain)}
                        </span>
                        <span className="text-emerald-800">
                          🪵 {formatCompactNumber(timber)}
                        </span>
                        <span className="text-teal-800">
                          🌿 {herb > 0 ? formatCompactNumber(herb) : "—"}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 font-mono text-slate-700">
                        <span className="font-bold">⏱ {formatDurationSeconds(adjustedSec)}</span>
                        <span className="text-indigo-700 font-bold">
                          +{formatCompactNumber(powerGain)} мощи
                        </span>
                        <button
                          type="button"
                          onClick={() => removePlanItem(def.id)}
                          title="Удалить здание из плана"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Total Summary KPIs */}
        {plan.length > 0 && (
          <div className="space-y-4 pt-1">
            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 tabular-nums">
              <div className="p-3.5 rounded-2xl bg-amber-50/70 border border-amber-200">
                <span className="text-[11px] font-mono font-bold text-amber-800 uppercase block">
                  🌾 Зерно всего
                </span>
                <div className="text-lg font-black text-amber-950 mt-0.5 font-mono">
                  {formatCompactNumber(calculated.totalGrain)}
                </div>
                <div className="text-[11px] text-amber-800 font-mono">
                  {formatExactNumber(calculated.totalGrain)}
                </div>
                {stockGrainM !== "" && (
                  <div
                    className={`text-[11px] font-bold mt-1 ${
                      calculated.deficitGrain > 0 ? "text-rose-700" : "text-emerald-700"
                    }`}
                  >
                    {calculated.deficitGrain > 0
                      ? `Не хватает: ${formatCompactNumber(calculated.deficitGrain)}`
                      : "Ресурсов хватает"}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-emerald-50/70 border border-emerald-200">
                <span className="text-[11px] font-mono font-bold text-emerald-800 uppercase block">
                  🪵 Древесина всего
                </span>
                <div className="text-lg font-black text-emerald-950 mt-0.5 font-mono">
                  {formatCompactNumber(calculated.totalTimber)}
                </div>
                <div className="text-[11px] text-emerald-800 font-mono">
                  {formatExactNumber(calculated.totalTimber)}
                </div>
                {stockTimberM !== "" && (
                  <div
                    className={`text-[11px] font-bold mt-1 ${
                      calculated.deficitTimber > 0 ? "text-rose-700" : "text-emerald-700"
                    }`}
                  >
                    {calculated.deficitTimber > 0
                      ? `Не хватает: ${formatCompactNumber(calculated.deficitTimber)}`
                      : "Ресурсов хватает"}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-teal-50/70 border border-teal-200">
                <span className="text-[11px] font-mono font-bold text-teal-800 uppercase block">
                  🌿 Трава всего
                </span>
                <div className="text-lg font-black text-teal-950 mt-0.5 font-mono">
                  {formatCompactNumber(calculated.totalHerb)}
                </div>
                <div className="text-[11px] text-teal-800 font-mono">
                  {formatExactNumber(calculated.totalHerb)}
                </div>
                {stockHerbM !== "" && (
                  <div
                    className={`text-[11px] font-bold mt-1 ${
                      calculated.deficitHerb > 0 ? "text-rose-700" : "text-emerald-700"
                    }`}
                  >
                    {calculated.deficitHerb > 0
                      ? `Не хватает: ${formatCompactNumber(calculated.deficitHerb)}`
                      : "Ресурсов хватает"}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-sky-50/70 border border-sky-200">
                <span className="text-[11px] font-mono font-bold text-sky-800 uppercase flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  <span>Время (+{speedBonus}%)</span>
                </span>
                <div className="text-lg font-black text-sky-950 mt-0.5 font-mono">
                  {formatDurationSeconds(calculated.totalAdjustedSec)}
                </div>
                <div className="text-[11px] text-sky-800 font-mono">
                  Без бонуса: {formatDurationSeconds(calculated.totalBaseSec)}
                </div>
                {stockSpeedupHours !== "" && (
                  <div className="text-[11px] font-bold text-indigo-800 mt-1">
                    {calculated.remainingSec > 0
                      ? `Останется ждать: ${formatDurationSeconds(calculated.remainingSec)}`
                      : "Закрывается ускорениями"}
                  </div>
                )}
              </div>

              <div className="p-3.5 rounded-2xl bg-indigo-50/70 border border-indigo-200 col-span-2 lg:col-span-1">
                <span className="text-[11px] font-mono font-bold text-indigo-800 uppercase flex items-center gap-1">
                  <FlaskConical className="w-3 h-3" />
                  <span>Мощь и Противоядие</span>
                </span>
                <div className="text-lg font-black text-indigo-950 mt-0.5 font-mono">
                  +{formatCompactNumber(calculated.totalPowerGain)}
                </div>
                <div className="text-[11px] text-indigo-800 font-mono">
                  Противоядие: {formatCompactNumber(calculated.totalHeroExp)}
                </div>
              </div>
            </div>

            {/* Optional Stock Inputs Drawer */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowStockPanel((v) => !v)}
                className="w-full px-4 py-2.5 flex items-center justify-between text-xs font-bold text-slate-700 hover:bg-slate-100/70 transition-colors cursor-pointer"
              >
                <span>
                  Указать свои запасы (ресурсы в млн и ускорения в часах) - чтобы увидеть нехватку
                </span>
                {showStockPanel ? (
                  <ChevronUp className="w-4 h-4 text-slate-500" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500" />
                )}
              </button>

              {showStockPanel && (
                <div className="p-4 border-t border-slate-200 grid grid-cols-2 lg:grid-cols-4 gap-3 bg-white">
                  <div>
                    <label className="block text-[11px] font-bold text-amber-800 mb-1">
                      Моё зерно (млн)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      placeholder="Напр. 150"
                      value={stockGrainM}
                      onChange={(e) => setStockGrainM(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-emerald-800 mb-1">
                      Моя древесина (млн)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      placeholder="Напр. 150"
                      value={stockTimberM}
                      onChange={(e) => setStockTimberM(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-teal-800 mb-1">
                      Моя трава (млн)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="0.1"
                      placeholder="Напр. 45"
                      value={stockHerbM}
                      onChange={(e) => setStockHerbM(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-sky-800 mb-1">
                      Ускорения стройки (часов)
                    </label>
                    <input
                      type="number"
                      min={0}
                      step="1"
                      placeholder="Напр. 120"
                      value={stockSpeedupHours}
                      onChange={(e) => setStockSpeedupHours(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl px-3 py-1.5 text-sm font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Combined Prerequisites for Entire Plan */}
            {calculated.prerequisites.length > 0 && (
              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      Обязательные здания для этого плана ({calculated.prerequisites.length})
                    </h3>
                    <p className="text-xs text-slate-600">
                      {calculated.missingPrerequisitesCount > 0
                        ? "Зелёным отмечены здания, уже добавленные в план сверху. Нажмите на недостающее здание, чтобы добавить его."
                        : "Все требуемые здания уже включены в план сверху (если какое-то уже построено у вас - удалите его из списка выше)."}
                    </p>
                  </div>
                  {calculated.missingPrerequisitesCount > 0 && (
                    <button
                      type="button"
                      onClick={handleAddMissingPrerequisites}
                      className="px-3 py-1.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap self-start sm:self-auto"
                    >
                      + Добавить недостающие ({calculated.missingPrerequisitesCount})
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-2">
                  {calculated.prerequisites.map((req) => (
                    <button
                      key={req.buildingId}
                      type="button"
                      onClick={() =>
                        req.isCovered
                          ? setInspectedBuildingId(req.buildingId)
                          : addOrFocusBuilding(req.buildingId, req.requiredLevel)
                      }
                      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold transition-colors cursor-pointer ${
                        req.isCovered
                          ? "bg-emerald-50 text-emerald-900 border-emerald-300"
                          : "bg-white text-slate-900 border-amber-300 hover:bg-amber-50"
                      }`}
                    >
                      {req.isCovered ? (
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                      ) : (
                        <Plus className="w-3.5 h-3.5 text-amber-600" />
                      )}
                      <span>
                        {req.name} ур.{req.requiredLevel}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Building Level-by-Level Reference Table */}
      <div className="rounded-2xl bg-white border border-slate-200 shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 border-b border-slate-200 bg-slate-50/70 flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-base sm:text-lg font-extrabold text-slate-900">
              Справочник уровней: {inspectedBuilding.name} (1–{inspectedBuilding.max} ур.)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Стоимость, время (+{speedBonus}% скорости), прирост мощи, противоядие и требования для каждого уровня
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={inspectedBuildingId}
              onChange={(e) => setInspectedBuildingId(Number(e.target.value))}
              className="bg-white border border-slate-300 rounded-xl px-3 py-1.5 text-xs sm:text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500"
            >
              {ALL_BUILDINGS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.name} ({b.max} ур.)
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={() => setExactNumbers((v) => !v)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 cursor-pointer whitespace-nowrap"
            >
              {exactNumbers ? "Точные числа" : "Компактные (млн/млрд)"}
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-100/80 text-slate-700 font-mono font-bold uppercase text-[11px] border-b border-slate-200">
                <th className="py-2.5 px-3 text-center w-14">Ур.</th>
                <th className="py-2.5 px-3 text-amber-800">🌾 Зерно</th>
                <th className="py-2.5 px-3 text-emerald-800">🪵 Древесина</th>
                <th className="py-2.5 px-3 text-teal-800">🌿 Трава</th>
                <th className="py-2.5 px-3 text-sky-900">⏱ Время (+{speedBonus}%)</th>
                <th className="py-2.5 px-3 text-indigo-800">Мощь</th>
                <th className="py-2.5 px-3 text-purple-800">Противоядие</th>
                <th className="py-2.5 px-3 text-slate-800 min-w-[200px]">Требования</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspectedBuilding.levels.map((lvl, idx) => {
                const [level, grain, timber, herb, timeSec, power, heroExp, requires] = lvl;
                const prevPower = idx > 0 ? inspectedBuilding.levels[idx - 1][5] : 0;
                const powerDelta = Math.max(0, power - prevPower);
                const adjustedSec = timeSec / speedFactor;

                return (
                  <tr
                    key={level}
                    className={`hover:bg-amber-50/40 transition-colors ${
                      level % 2 === 0 ? "bg-white" : "bg-slate-50/40"
                    }`}
                  >
                    <td className="py-2.5 px-3 text-center">
                      <span className="inline-flex w-7 h-7 rounded-lg bg-slate-900 text-white font-mono font-bold text-xs items-center justify-center">
                        {level}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                      {exactNumbers ? formatExactNumber(grain) : formatCompactNumber(grain)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                      {exactNumbers ? formatExactNumber(timber) : formatCompactNumber(timber)}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800">
                      {herb > 0
                        ? exactNumbers
                          ? formatExactNumber(herb)
                          : formatCompactNumber(herb)
                        : "—"}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-sky-900 whitespace-nowrap">
                      {formatDurationSeconds(adjustedSec)}
                      {speedBonus > 0 && timeSec > 10 && (
                        <span className="text-[10px] text-slate-400 ml-1">
                          ({formatDurationSeconds(timeSec)})
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-800">
                      +{formatExactNumber(powerDelta)}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-purple-800">
                      {heroExp > 0
                        ? exactNumbers
                          ? formatExactNumber(heroExp)
                          : formatCompactNumber(heroExp)
                        : "—"}
                    </td>
                    <td className="py-2.5 px-3">
                      {requires.length > 0 ? (
                        <div className="flex flex-wrap gap-1">
                          {requires.map(([reqId, reqLvl]) => {
                            const reqDef = BUILDING_BY_ID[reqId];
                            return (
                              <button
                                key={`${reqId}-${reqLvl}`}
                                type="button"
                                onClick={() => setInspectedBuildingId(reqId)}
                                className="px-2 py-0.5 rounded-md bg-slate-100 hover:bg-amber-100 text-slate-800 border border-slate-200 text-[11px] font-medium cursor-pointer transition-colors"
                              >
                                {reqDef?.name || `#${reqId}`} ур.{reqLvl}
                              </button>
                            );
                          })}
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
