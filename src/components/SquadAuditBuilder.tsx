import React, { useState, useMemo, useEffect, useRef } from "react";
import {
  SlidersHorizontal,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Copy,
  Check,
  RotateCcw,
  Swords,
  Zap,
  Shield,
  ArrowRight,
  Star,
  Image as ImageIcon,
  X,
  ChevronDown,
  ChevronUp,
} from "lucide-react";

interface SquadAuditBuilderProps {
  onOpenGearRoadmap?: () => void;
  onOpenHeroSkills?: () => void;
}

type FactionId = "warriors" | "rangers" | "warlocks";
type HeroRole = "dd-main" | "dd-sub" | "tank" | "support";

interface HeroDefinition {
  id: string;
  name: string;
  faction: FactionId;
  factionLabel: string;
  role: HeroRole;
  roleLabel: string;
  isTempUR?: boolean;
  baseSkillLevel: number;
  /** Exact 4 skill names (slot 1..4) */
  skillNames: [string, string, string, string];
  /** Priority order of 0-based skill indices (first = highest priority, last = lowest) */
  skillPriority: [number, number, number, number];
  /** Whether slot 0 (auto-attack) should be kept low until key skills hit 30 */
  delayAutoAttack: boolean;
  specialTip?: string;
}

const HERO_CATALOG: HeroDefinition[] = [
  // ВОИНЫ
  {
    id: "marlena",
    name: "Марлена",
    faction: "warriors",
    factionLabel: "Воины",
    role: "dd-main",
    roleLabel: "Главный ДД",
    baseSkillLevel: 15,
    skillNames: [
      "Рассечение небес (авто)",
      "Бесподобный клинок (ульта)",
      "Багровое цветение (актив.)",
      "Воля воеводы (пассивка)",
    ],
    skillPriority: [1, 2, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "zoya",
    name: "Зоя",
    faction: "warriors",
    factionLabel: "Воины",
    role: "dd-sub",
    roleLabel: "Второй ДД",
    baseSkillLevel: 15,
    skillNames: [
      "Автоатака",
      "Высший навык",
      "Вихрь (+20% энерго-урона)",
      "Пассивка (крит)",
    ],
    skillPriority: [1, 2, 0, 3],
    delayAutoAttack: false,
    specialTip: "Вихрь Зои даёт +20% к энерго-урону - идеальная связка с Марленой.",
  },
  {
    id: "claire",
    name: "Клэр (UR)",
    faction: "warriors",
    factionLabel: "Воины",
    role: "dd-sub",
    roleLabel: "Временный ДД",
    isTempUR: true,
    baseSkillLevel: 15,
    skillNames: [
      "Улучш. Священное знамя (авто)",
      "Небесный суд (ульта)",
      "Ливень стрел (актив.)",
      "Зов храбрых (урон по монстрам)",
    ],
    skillPriority: [1, 2, 3, 0],
    delayAutoAttack: true,
    specialTip:
      "Возвышенная Клэр отлично помогает в PvE за счёт «Зова храбрых», но в PvP её стоит заменить на Зою (3–4★+), переставив оранжевый шмот.",
  },
  {
    id: "arthur",
    name: "Артур",
    faction: "warriors",
    factionLabel: "Воины",
    role: "tank",
    roleLabel: "Основной танк",
    baseSkillLevel: 10,
    skillNames: [
      "Боевой щит (авто)",
      "Сокрушение (срез физ. урона)",
      "Непоколебимость (личный щит)",
      "Несгибаемая воля (защита танков)",
    ],
    skillPriority: [2, 1, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "daskal",
    name: "Даскал",
    faction: "warriors",
    factionLabel: "Воины",
    role: "tank",
    roleLabel: "Командный танк",
    baseSkillLevel: 10,
    skillNames: [
      "Боевая воля (авто)",
      "Кровавая защита (масс. щит)",
      "Смертельный прокол (отхил)",
      "Решительный бой (щит на ДД)",
    ],
    skillPriority: [1, 3, 2, 0],
    delayAutoAttack: true,
  },
  {
    id: "harper",
    name: "Харпер",
    faction: "warriors",
    factionLabel: "Воины",
    role: "support",
    roleLabel: "Саппорт-баффер",
    baseSkillLevel: 10,
    skillNames: [
      "Пузырь (авто)",
      "Звук боевой флейты (бафф атаки)",
      "Сфера жизни (сейв раненого)",
      "Воинский гимн (атака воинов)",
    ],
    skillPriority: [1, 3, 2, 0],
    delayAutoAttack: true,
  },

  // СТРЕЛКИ
  {
    id: "red-lady",
    name: "Красная Леди",
    faction: "rangers",
    factionLabel: "Стрелки",
    role: "dd-main",
    roleLabel: "Главный ДД",
    baseSkillLevel: 15,
    skillNames: ["Автоатака", "Высший навык", "Активный навык", "Пассивка"],
    skillPriority: [1, 2, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "cynthia",
    name: "Синтия",
    faction: "rangers",
    factionLabel: "Стрелки",
    role: "dd-sub",
    roleLabel: "Второй ДД",
    baseSkillLevel: 15,
    skillNames: ["Автоатака", "Высший навык", "Активный навык", "Пассивка"],
    skillPriority: [1, 2, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "louis",
    name: "Луи",
    faction: "rangers",
    factionLabel: "Стрелки",
    role: "tank",
    roleLabel: "Танк",
    baseSkillLevel: 10,
    skillNames: ["Автоатака", "Высший навык", "Активный защитный", "Пассивка"],
    skillPriority: [1, 3, 2, 0],
    delayAutoAttack: true,
  },
  {
    id: "shadow",
    name: "Шэдоу",
    faction: "rangers",
    factionLabel: "Стрелки",
    role: "tank",
    roleLabel: "Дебаффер / Танк",
    baseSkillLevel: 10,
    skillNames: ["Автоатака", "Высший навык", "Дебафф-навык", "Пассивка"],
    skillPriority: [2, 1, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "bell",
    name: "Белл",
    faction: "rangers",
    factionLabel: "Стрелки",
    role: "support",
    roleLabel: "Саппорт",
    baseSkillLevel: 10,
    skillNames: ["Автоатака", "Высший навык", "Лечение", "Пассивка"],
    skillPriority: [1, 3, 2, 0],
    delayAutoAttack: true,
  },

  // ЧЕРНОКНИЖНИКИ
  {
    id: "joker",
    name: "Джокер",
    faction: "warlocks",
    factionLabel: "Чернокнижники",
    role: "dd-main",
    roleLabel: "Главный ДД",
    baseSkillLevel: 15,
    skillNames: ["Автоатака", "Высший навык", "Активный навык", "Пассивка (крит)"],
    skillPriority: [1, 2, 0, 3],
    delayAutoAttack: false,
  },
  {
    id: "annie",
    name: "Анни",
    faction: "warlocks",
    factionLabel: "Чернокнижники",
    role: "dd-sub",
    roleLabel: "Второй ДД",
    baseSkillLevel: 15,
    skillNames: ["Автоатака", "Высший навык", "Активный навык", "Пассивка"],
    skillPriority: [1, 2, 3, 0],
    delayAutoAttack: true,
  },
  {
    id: "ulfrid",
    name: "Ульфрид",
    faction: "warlocks",
    factionLabel: "Чернокнижники",
    role: "tank",
    roleLabel: "Танк",
    baseSkillLevel: 10,
    skillNames: ["Автоатака", "Высший защитный", "Отражение", "Пассивка снижения урона"],
    skillPriority: [2, 3, 1, 0],
    delayAutoAttack: true,
  },
  {
    id: "billy",
    name: "Билли",
    faction: "warlocks",
    factionLabel: "Чернокнижники",
    role: "tank",
    roleLabel: "Танк",
    baseSkillLevel: 10,
    skillNames: ["Автоатака", "Высший навык", "Активный защитный", "Пассивка"],
    skillPriority: [2, 3, 1, 0],
    delayAutoAttack: true,
  },
  {
    id: "nicole",
    name: "Николь",
    faction: "warlocks",
    factionLabel: "Чернокнижники",
    role: "support",
    roleLabel: "Саппорт",
    baseSkillLevel: 15,
    skillNames: ["Автоатака", "Высший навык", "Лечение", "Пассивка"],
    skillPriority: [2, 1, 3, 0],
    delayAutoAttack: true,
  },
];

const HERO_BY_ID: Record<string, HeroDefinition> = Object.fromEntries(
  HERO_CATALOG.map((h) => [h.id, h])
);

interface GearSlotState {
  level: number;
  stars: number;
}

interface HeroSlotState {
  heroId: string;
  stars: number; // 1 to 5 (0.5 step)
  gear: {
    sword: GearSlotState;
    armor: GearSlotState;
    gloves: GearSlotState;
    boots: GearSlotState;
  };
  skills: [number, number, number, number];
}

const STORAGE_KEY = "last_asylum_squad_audit_builder_v1";

function createDefaultSlot(
  heroId: string,
  stars: number,
  gear: HeroSlotState["gear"],
  skills: [number, number, number, number]
): HeroSlotState {
  return { heroId, stars, gear, skills };
}

const PRESETS: Record<string, { label: string; desc: string; slots: HeroSlotState[] }> = {
  warriors_claire: {
    label: "Воины (с Клэр UR)",
    desc: "Артур, Даскал, Марлена, Клэр UR, Харпер",
    slots: [
      createDefaultSlot(
        "arthur",
        5,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [21, 25, 20, 21]
      ),
      createDefaultSlot(
        "daskal",
        3,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [15, 15, 15, 15]
      ),
      createDefaultSlot(
        "marlena",
        5,
        { sword: { level: 40, stars: 3 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 1 }, boots: { level: 40, stars: 0 } },
        [24, 30, 26, 22]
      ),
      createDefaultSlot(
        "claire",
        5,
        { sword: { level: 41, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 0 }, boots: { level: 40, stars: 0 } },
        [20, 21, 20, 22]
      ),
      createDefaultSlot(
        "harper",
        3.5,
        { sword: { level: 24, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 20, stars: 0 }, boots: { level: 40, stars: 0 } },
        [17, 20, 19, 16]
      ),
    ],
  },
  warriors_meta: {
    label: "Воины (Мета с Зоей)",
    desc: "Артур, Даскал, Марлена, Зоя, Харпер",
    slots: [
      createDefaultSlot(
        "arthur",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 20, 25, 20]
      ),
      createDefaultSlot(
        "daskal",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 25, 15, 20]
      ),
      createDefaultSlot(
        "marlena",
        5,
        { sword: { level: 40, stars: 1 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 1 }, boots: { level: 40, stars: 0 } },
        [15, 30, 25, 20]
      ),
      createDefaultSlot(
        "zoya",
        4,
        { sword: { level: 40, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 0 }, boots: { level: 20, stars: 0 } },
        [15, 20, 20, 15]
      ),
      createDefaultSlot(
        "harper",
        4,
        { sword: { level: 20, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 20, stars: 0 }, boots: { level: 20, stars: 0 } },
        [10, 25, 15, 20]
      ),
    ],
  },
  rangers: {
    label: "Стрелки (5/5)",
    desc: "Луи, Шэдоу, Красная Леди, Синтия, Белл",
    slots: [
      createDefaultSlot(
        "louis",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 20, 15, 20]
      ),
      createDefaultSlot(
        "shadow",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 20, 20, 20]
      ),
      createDefaultSlot(
        "red-lady",
        5,
        { sword: { level: 40, stars: 1 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 1 }, boots: { level: 20, stars: 0 } },
        [15, 30, 25, 20]
      ),
      createDefaultSlot(
        "cynthia",
        4,
        { sword: { level: 40, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 0 }, boots: { level: 20, stars: 0 } },
        [15, 20, 20, 15]
      ),
      createDefaultSlot(
        "bell",
        4,
        { sword: { level: 20, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 20, stars: 0 }, boots: { level: 20, stars: 0 } },
        [10, 20, 15, 20]
      ),
    ],
  },
  warlocks: {
    label: "Чернокнижники (5/5)",
    desc: "Ульфрид, Билли, Джокер, Анни, Николь",
    slots: [
      createDefaultSlot(
        "ulfrid",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 15, 25, 20]
      ),
      createDefaultSlot(
        "billy",
        4,
        { sword: { level: 10, stars: 0 }, armor: { level: 40, stars: 0 }, gloves: { level: 10, stars: 0 }, boots: { level: 40, stars: 0 } },
        [10, 15, 25, 20]
      ),
      createDefaultSlot(
        "joker",
        5,
        { sword: { level: 40, stars: 1 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 1 }, boots: { level: 20, stars: 0 } },
        [20, 30, 20, 15]
      ),
      createDefaultSlot(
        "annie",
        4,
        { sword: { level: 40, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 40, stars: 0 }, boots: { level: 20, stars: 0 } },
        [15, 20, 20, 15]
      ),
      createDefaultSlot(
        "nicole",
        4,
        { sword: { level: 20, stars: 0 }, armor: { level: 20, stars: 0 }, gloves: { level: 20, stars: 0 }, boots: { level: 20, stars: 0 } },
        [15, 20, 25, 20]
      ),
    ],
  },
};

function loadSavedSquad(): HeroSlotState[] {
  if (typeof window === "undefined") return PRESETS.warriors_claire.slots;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return PRESETS.warriors_claire.slots;
    const parsed: unknown = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length === 5) {
      const valid = parsed.every(
        (slot) =>
          slot &&
          typeof slot.heroId === "string" &&
          Boolean(HERO_BY_ID[slot.heroId]) &&
          typeof slot.stars === "number" &&
          slot.gear &&
          Array.isArray(slot.skills) &&
          slot.skills.length === 4
      );
      if (valid) return parsed as HeroSlotState[];
    }
  } catch {
    // ignore corrupted storage
  }
  return PRESETS.warriors_claire.slots;
}

interface AuditIssue {
  priority: "high" | "medium" | "low";
  category: "Навыки" | "Снаряжение" | "Состав и звёзды";
  title: string;
  details: string;
}

interface ActionStep {
  step: number;
  target: string;
  action: string;
  reason: string;
}

interface HeroAuditCard {
  hero: HeroDefinition;
  slot: HeroSlotState;
  status: "good" | "warning" | "critical";
  notes: string[];
  nextSkillHint: string;
}

interface AuditReport {
  score: number;
  factionSummary: string;
  roadmapStage: string;
  verdict: string;
  strengths: string[];
  issues: AuditIssue[];
  actionPlan: ActionStep[];
  heroCards: HeroAuditCard[];
}

function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

function meetsGear(g: GearSlotState, minLevel: number, minStars = 0): boolean {
  return g.level >= minLevel && g.stars >= minStars;
}

function runSquadAudit(slots: HeroSlotState[]): AuditReport {
  const entries = slots.map((slot) => ({
    slot,
    hero: HERO_BY_ID[slot.heroId] ?? HERO_CATALOG[0],
  }));

  const strengths: string[] = [];
  const issues: AuditIssue[] = [];
  const rawActions: Array<{ weight: number; target: string; action: string; reason: string }> = [];
  let penalty = 0;

  // 1. Faction synergy
  const factionCounts: Record<FactionId, number> = { warriors: 0, rangers: 0, warlocks: 0 };
  for (const { hero } of entries) {
    factionCounts[hero.faction] += 1;
  }
  const factionLabels: Record<FactionId, string> = {
    warriors: "Воины",
    rangers: "Стрелки",
    warlocks: "Чернокнижники",
  };
  const sortedFactions = (Object.entries(factionCounts) as [FactionId, number][])
    .filter(([, count]) => count > 0)
    .sort((a, b) => b[1] - a[1]);

  const topFaction = sortedFactions[0];
  let factionSummary = "";
  if (topFaction[1] === 5) {
    factionSummary = `${factionLabels[topFaction[0]]} 5/5 - полный фракционный бонус`;
    strengths.push(
      `Собран чистый моно-отряд (${factionLabels[topFaction[0]]} 5/5) - активирован максимальный бонус фракции.`
    );
  } else if (topFaction[1] === 4) {
    factionSummary = `${factionLabels[topFaction[0]]} 4/5 + 1 чужой фракции`;
    penalty += 1.0;
    issues.push({
      priority: "medium",
      category: "Состав и звёзды",
      title: "Нет полного бонуса фракции 5/5",
      details: `У вас 4 героя фракции «${factionLabels[topFaction[0]]}» и 1 герой другой фракции. Замена 5-го героя на «своего» даст ощутимый командный прирост.`,
    });
  } else {
    factionSummary = sortedFactions.map(([f, c]) => `${factionLabels[f]} ${c}`).join(" + ");
    penalty += 2.0;
    issues.push({
      priority: "high",
      category: "Состав и звёзды",
      title: "Смешанный отряд теряет фракционный бонус",
      details: `Сейчас состав разбит (${factionSummary}). Для максимальной боевой мощи соберите 5 героев одной фракции.`,
    });
  }

  // Duplicate hero check
  const seenIds = new Set<string>();
  let hasDuplicate = false;
  for (const { hero } of entries) {
    if (seenIds.has(hero.id)) hasDuplicate = true;
    seenIds.add(hero.id);
  }
  if (hasDuplicate) {
    penalty += 1.5;
    issues.push({
      priority: "high",
      category: "Состав и звёзды",
      title: "Выбраны повторяющиеся герои",
      details: "В одном отряде не может быть двух одинаковых героев - выберите 5 разных персонажей.",
    });
  }

  // Roles grouping
  const tanks = entries.filter((e) => e.hero.role === "tank");
  const mainDds = entries.filter((e) => e.hero.role === "dd-main");
  const subDds = entries.filter((e) => e.hero.role === "dd-sub");
  const allDds = [...mainDds, ...subDds];
  const supports = entries.filter((e) => e.hero.role === "support");
  const backline = [...allDds, ...supports];
  const primaryDd = mainDds[0] ?? allDds[0];

  if (tanks.length < 2) {
    penalty += 0.8;
    issues.push({
      priority: "medium",
      category: "Состав и звёзды",
      title: "Меньше 2 танков на первой линии",
      details: "Классическая надёжная схема - 2 танка спереди, 2 ДД и 1 саппорт сзади, чтобы задняя линия успевала дать ульты.",
    });
  }

  // 2. Stars & Claire UR check
  for (const { hero, slot } of entries) {
    if (hero.isTempUR) {
      const avgSkill = Math.round(slot.skills.reduce((a, b) => a + b, 0) / 4);
      issues.push({
        priority: avgSkill >= 20 ? "medium" : "low",
        category: "Состав и звёзды",
        title: `${hero.name} - временный второй ДД (план замены на Зою)`,
        details: `Навыки ${hero.name} сейчас в среднем ~${avgSkill} ур. Не тратьте в неё медали навыков дальше в ущерб Марлене, Харперу и танкам. Как только Зоя выйдет на 3–4★, просто переставьте оранжевый шмот с ${hero.name} на Зою (+20% к энерго-урону от вихря).`,
      });
      rawActions.push({
        weight: 42,
        target: `${hero.name} → Зоя`,
        action: "Остановить трату медалей в Клэр и копить осколки Зои",
        reason: "Оранжевое снаряжение с Клэр целиком перейдёт на Зою, а её вихрь усилит урон Марлены на +20%.",
      });
    } else if (slot.stars < 4) {
      const isKey = hero.role === "dd-main" || hero.role === "support" || hero.role === "tank";
      if (isKey) {
        penalty += 0.35;
        issues.push({
          priority: hero.role === "dd-main" ? "high" : "medium",
          category: "Состав и звёзды",
          title: `${hero.name}: только ${slot.stars}★ (нужно дотянуть до 4★)`,
          details: `На ${slot.stars}★ ограничена прокачка ключевой пассивки «${hero.skillNames[3]}» и общих статов. Приоритетно подтяните ${hero.name} до 4★ осколками.`,
        });
        rawActions.push({
          weight: hero.role === "dd-main" ? 95 : 58,
          target: `${hero.name} (звёзды)`,
          action: `Поднять с ${slot.stars}★ до 4★`,
          reason: `Разблокирует высокие уровни 4-го навыка «${hero.skillNames[3]}» и резко повысит живучесть/бафф.`,
        });
      }
    }
  }

  // 3. Gear Roadmap (Steps 1–28 check)
  interface RoadmapCheck {
    stepNum: number;
    label: string;
    target: string;
    action: string;
    reason: string;
    done: boolean;
  }

  const roadmapChecks: RoadmapCheck[] = [];
  const ddsForGear = allDds.length > 0 ? allDds : entries.slice(0, 1);
  const tanksForGear = tanks.length > 0 ? tanks : [];
  const supportsForGear = supports.length > 0 ? supports : [];

  if (primaryDd) {
    roadmapChecks.push({
      stepNum: 1,
      label: "Шаг 1",
      target: `${primaryDd.hero.name} - Меч`,
      action: "Поднять меч до Lv.40",
      reason: "Шаг 1 дорожной карты: максимальный базовый урон главного ДД.",
      done: meetsGear(primaryDd.slot.gear.sword, 40),
    });
  }
  if (tanksForGear.length > 0) {
    roadmapChecks.push({
      stepNum: 2,
      label: "Шаг 2",
      target: `Танки (${tanksForGear.map((t) => t.hero.name).join(" / ")}) - Ботинки`,
      action: "Поднять ботинки до Lv.40",
      reason: "Шаг 2 дорожной карты: защита и живучесть первой линии.",
      done: tanksForGear.every((t) => meetsGear(t.slot.gear.boots, 40)),
    });
  }
  if (primaryDd) {
    roadmapChecks.push({
      stepNum: 3,
      label: "Шаг 3",
      target: `${primaryDd.hero.name} - Перчатки`,
      action: "Поднять перчатки до Lv.40",
      reason: "Шаг 3 дорожной карты: второй главный слот атаки для ДД.",
      done: meetsGear(primaryDd.slot.gear.gloves, 40),
    });
  }
  if (tanksForGear.length > 0) {
    roadmapChecks.push({
      stepNum: 4,
      label: "Шаг 4",
      target: `Танки (${tanksForGear.map((t) => t.hero.name).join(" / ")}) - Броня`,
      action: "Поднять броню до Lv.20",
      reason: "Шаг 4 дорожной карты: базовый запас ОЗ для танков.",
      done: tanksForGear.every((t) => meetsGear(t.slot.gear.armor, 20)),
    });
  }
  if (primaryDd) {
    roadmapChecks.push({
      stepNum: 5,
      label: "Шаг 5",
      target: `${primaryDd.hero.name} - Меч`,
      action: "Поднять меч до 1★",
      reason: "Шаг 5 дорожной карты: первый звёздный скачок урона.",
      done: meetsGear(primaryDd.slot.gear.sword, 40, 1),
    });
    roadmapChecks.push({
      stepNum: 7,
      label: "Шаг 7",
      target: `${primaryDd.hero.name} - Перчатки`,
      action: "Поднять перчатки до 1★",
      reason: "Шаг 7 дорожной карты: усиление крита/атаки главного ДД.",
      done: meetsGear(primaryDd.slot.gear.gloves, 40, 1),
    });
  }
  if (tanksForGear.length > 0) {
    roadmapChecks.push({
      stepNum: 10,
      label: "Шаг 10",
      target: `Танки (${tanksForGear.map((t) => t.hero.name).join(" / ")}) - Броня`,
      action: "Поднять броню до Lv.40",
      reason: "Шаг 10 дорожной карты: крепкая первая линия к середине игры.",
      done: tanksForGear.every((t) => meetsGear(t.slot.gear.armor, 40)),
    });
  }
  if (primaryDd) {
    roadmapChecks.push({
      stepNum: 11,
      label: "Шаг 11",
      target: `${primaryDd.hero.name} - Меч`,
      action: `Довести меч с ${primaryDd.slot.gear.sword.stars}★ до 4★`,
      reason: "Шаг 11 дорожной карты: главный скачок урона всего отряда.",
      done: meetsGear(primaryDd.slot.gear.sword, 40, 4),
    });
  }
  if (backline.length > 0) {
    roadmapChecks.push({
      stepNum: 12,
      label: "Шаг 12",
      target: `Задняя линия (${backline.map((b) => b.hero.name).join(" / ")}) - Ботинки`,
      action: "Поднять ботинки всем героям задней линии до Lv.40",
      reason: "Шаг 12 дорожной карты: стабильная выживаемость ДД и саппорта.",
      done: backline.every((b) => meetsGear(b.slot.gear.boots, 40)),
    });
    const lowArmorBackline = backline.filter((b) => !meetsGear(b.slot.gear.armor, 40));
    roadmapChecks.push({
      stepNum: 13,
      label: "Шаг 13",
      target: `Задняя линия (${(lowArmorBackline.length ? lowArmorBackline : backline).map((b) => b.hero.name).join(" / ")}) - Броня`,
      action: "Поднять броню с Lv.20 до Lv.40 (начать с главного ДД)",
      reason: "Шаг 13 дорожной карты: чтобы ДД и саппорт не падали от чужих АОЕ-ульт до своего залпа.",
      done: lowArmorBackline.length === 0,
    });
  }
  if (tanksForGear.length > 0) {
    roadmapChecks.push({
      stepNum: 14,
      label: "Шаг 14",
      target: `Танки (${tanksForGear.map((t) => t.hero.name).join(" / ")}) - Ботинки`,
      action: "Качать ботинки танков в звёзды (цель 5★)",
      reason: "Шаг 14 дорожной карты: максимальная стойкость передней линии.",
      done: tanksForGear.every((t) => meetsGear(t.slot.gear.boots, 40, 5)),
    });
  }
  if (primaryDd) {
    roadmapChecks.push({
      stepNum: 15,
      label: "Шаг 15",
      target: `${primaryDd.hero.name} - Перчатки`,
      action: `Довести перчатки с ${primaryDd.slot.gear.gloves.stars}★ до 4★`,
      reason: "Шаг 15 дорожной карты: закрепляем взрывной урон главного ДД.",
      done: meetsGear(primaryDd.slot.gear.gloves, 40, 4),
    });
  }
  if (tanksForGear.length > 0) {
    roadmapChecks.push({
      stepNum: 16,
      label: "Шаг 16",
      target: `Танки - Перчатки и Меч`,
      action: "Поднять перчатки (шаг 16) и меч (шаг 17) танков до Lv.40",
      reason: "Только после 4★ оружия/перчаток у ДД и 5★ ботинок у танков.",
      done: tanksForGear.every(
        (t) => meetsGear(t.slot.gear.gloves, 40) && meetsGear(t.slot.gear.sword, 40)
      ),
    });
  }

  const firstUndone = roadmapChecks.find((c) => !c.done);
  const completedRoadmapCount = roadmapChecks.filter((c) => c.done).length;
  let roadmapStage = "Этап III • Поздняя игра (шаги 18–28)";
  if (firstUndone) {
    if (firstUndone.stepNum <= 9) {
      roadmapStage = `Этап I • Базовый старт (сейчас ${firstUndone.label})`;
    } else if (firstUndone.stepNum <= 17) {
      roadmapStage = `Этап II • Средний рубеж (сейчас ${firstUndone.label})`;
    }
  }

  // Add top 2 undone gear roadmap steps to action plan
  const nextGearSteps = roadmapChecks.filter((c) => !c.done).slice(0, 2);
  nextGearSteps.forEach((gs, idx) => {
    rawActions.push({
      weight: idx === 0 ? 88 : 74,
      target: `${gs.target} (${gs.label})`,
      action: gs.action,
      reason: gs.reason,
    });
  });

  // Check gear mistakes (overleveled tank weapons / support weapons)
  let tanksGearClean = tanksForGear.length > 0;
  for (const { hero, slot } of tanksForGear) {
    const tankDefenseReady = meetsGear(slot.gear.boots, 40) && meetsGear(slot.gear.armor, 40);
    const ddMainStarsReady = primaryDd
      ? meetsGear(primaryDd.slot.gear.sword, 40, 4)
      : true;

    if ((slot.gear.sword.level > 20 || slot.gear.gloves.level > 20) && (!tankDefenseReady || !ddMainStarsReady)) {
      tanksGearClean = false;
      penalty += 0.6;
      issues.push({
        priority: "medium",
        category: "Снаряжение",
        title: `У танка ${hero.name} рано прокачаны меч/перчатки`,
        details: `Сейчас меч Lv.${slot.gear.sword.level}, перчатки Lv.${slot.gear.gloves.level}. Танкам сначала нужны ботинки и броня до Lv.40 и звёзды главного ДД (до шагов 16–17 карты).`,
      });
    }
  }
  if (
    tanksGearClean &&
    tanksForGear.every(
      (t) => meetsGear(t.slot.gear.armor, 40) && meetsGear(t.slot.gear.boots, 40)
    )
  ) {
    strengths.push(
      `Грамотное снаряжение на танках (${tanksForGear.map((t) => t.hero.name).join(" и ")}): броня и ботинки уже на Lv.40, ресурсы не слиты в лишнюю атаку.`
    );
  }

  for (const { hero, slot } of supportsForGear) {
    const primarySwordStars = primaryDd ? primaryDd.slot.gear.sword.stars : 0;
    if (slot.gear.sword.level > 20 && primarySwordStars < 4) {
      penalty += 0.3;
      issues.push({
        priority: "low",
        category: "Снаряжение",
        title: `У саппорта ${hero.name} меч выше Lv.20 (Lv.${slot.gear.sword.level})`,
        details: `${hero.name} - саппорт, а не ДД. Не качайте ему меч дальше - руду и чертежи выгоднее вложить в меч/перчатки главного ДД и броню задней линии.`,
      });
    }
  }

  if (primaryDd && meetsGear(primaryDd.slot.gear.sword, 40, 1)) {
    strengths.push(
      `Правильный фокус в главного ДД (${primaryDd.hero.name}): меч уже Lv.${primaryDd.slot.gear.sword.level} (${primaryDd.slot.gear.sword.stars}★)${
        primaryDd.slot.gear.gloves.stars > 0
          ? `, перчатки Lv.${primaryDd.slot.gear.gloves.level} (${primaryDd.slot.gear.gloves.stars}★)`
          : ""
      }.`
    );
  }

  // 4. Per-hero Skills & Individual Cards
  const heroCards: HeroAuditCard[] = [];

  for (const { hero, slot } of entries) {
    const heroNotes: string[] = [];
    let heroStatus: "good" | "warning" | "critical" = "good";

    const [p1, p2, p3, p4] = hero.skillPriority;
    const autoLv = slot.skills[0];
    const p1Lv = slot.skills[p1];
    const p2Lv = slot.skills[p2];
    const p3Lv = slot.skills[p3];

    // Check if primary skill is maxed on main DD
    if (hero.role === "dd-main" && p1Lv >= 30) {
      strengths.push(
        `Главный навык ${hero.name} «${hero.skillNames[p1]}» уже доведён до максимума (Lv.30).`
      );
    }

    // Overleveled auto-attack check
    if (hero.delayAutoAttack && !hero.isTempUR) {
      const keyUnfinished = p1Lv < 30 || p2Lv < 30;
      const autoThreshold = hero.baseSkillLevel + 3;
      if (autoLv > autoThreshold && keyUnfinished && (autoLv >= p1Lv - 2 || autoLv >= p2Lv)) {
        heroStatus = autoLv >= p1Lv ? "critical" : "warning";
        penalty += 0.45;
        const nextKeyIdx = p1Lv < 30 ? p1 : p2;
        const msg = `1-й навык «${hero.skillNames[0]}» поднят до Lv.${autoLv}, хотя ключевой «${hero.skillNames[nextKeyIdx]}» ещё Lv.${slot.skills[nextKeyIdx]}. Остановите автоатаку!`;
        heroNotes.push(msg);
        issues.push({
          priority: hero.role === "dd-main" || hero.role === "tank" ? "high" : "medium",
          category: "Навыки",
          title: `${hero.name}: перекачана автоатака (Lv.${autoLv})`,
          details: `«${hero.skillNames[0]}» (1-й слот) можно было оставить на Lv.${hero.baseSkillLevel}. Больше не тратьте туда медали, пока «${hero.skillNames[p1]}» (Lv.${p1Lv}) и «${hero.skillNames[p2]}» (Lv.${p2Lv}) не дойдут до Lv.30.`,
        });
      }
    }

    // Priority inversion check (p2 or p3 lagging behind lower priority or unfinished)
    if (!hero.isTempUR) {
      if (p1Lv < 30 && p1Lv < p2Lv - 2) {
        if (heroStatus === "good") heroStatus = "warning";
        penalty += 0.35;
        heroNotes.push(
          `Главный приоритет «${hero.skillNames[p1]}» (Lv.${p1Lv}) отстаёт от «${hero.skillNames[p2]}» (Lv.${p2Lv}) - подтяните его первым.`
        );
        issues.push({
          priority: "high",
          category: "Навыки",
          title: `${hero.name}: отстаёт главный навык «${hero.skillNames[p1]}»`,
          details: `Сейчас Lv.${p1Lv}, тогда как менее приоритетный «${hero.skillNames[p2]}» уже Lv.${p2Lv}. Сначала доведите «${hero.skillNames[p1]}» до Lv.30.`,
        });
      }

      if (p2Lv < 25 && p2Lv < p3Lv - 1) {
        if (heroStatus === "good") heroStatus = "warning";
        penalty += 0.25;
        heroNotes.push(
          `Важный навык «${hero.skillNames[p2]}» (Lv.${p2Lv}) отстаёт - качайте его раньше «${hero.skillNames[p3]}» (Lv.${p3Lv}).`
        );
      }

      // Specific high-impact skill action recommendations
      const nextSkillIdx =
        p1Lv < 30 ? p1 : p2Lv < 30 ? p2 : p3Lv < 30 ? p3 : p4;
      const nextSkillLv = slot.skills[nextSkillIdx];

      if (nextSkillLv < 30) {
        const isTopHero = hero.role === "dd-main" || hero.role === "support" || hero.role === "tank";
        if (isTopHero) {
          rawActions.push({
            weight:
              hero.role === "dd-main"
                ? 92
                : hero.role === "support"
                  ? 82
                  : hero.id === "arthur"
                    ? 76
                    : 68,
            target: `${hero.name} - «${hero.skillNames[nextSkillIdx]}»`,
            action: `Поднять с Lv.${nextSkillLv} → Lv.30`,
            reason: `Приоритетный навык для роли «${hero.roleLabel}» (слот ${nextSkillIdx + 1}).`,
          });
        }
      }

      const nextSkillHint =
        nextSkillLv < 30
          ? `Следующий навык: «${hero.skillNames[nextSkillIdx]}» (Lv.${nextSkillLv} → 30)`
          : "Все ключевые навыки на максимуме (Lv.30)!";

      if (heroNotes.length === 0) {
        heroNotes.push(
          slot.stars < 4
            ? `Прокачка идёт в верном направлении. По мере роста звёзд (${slot.stars}★ → 4★) качайте «${hero.skillNames[p1]}» и «${hero.skillNames[p2]}».`
            : `Сбалансированная прокачка под роль «${hero.roleLabel}». ${nextSkillHint}.`
        );
      }

      if (hero.specialTip) {
        heroNotes.push(hero.specialTip);
      }

      heroCards.push({
        hero,
        slot,
        status: heroStatus,
        notes: heroNotes,
        nextSkillHint,
      });
    } else {
      // Temp UR hero (Claire)
      const avgLv = Math.round(slot.skills.reduce((a, b) => a + b, 0) / 4);
      heroCards.push({
        hero,
        slot,
        status: avgLv >= 20 ? "warning" : "good",
        notes: [
          hero.specialTip || "Временный второй ДД до появления Зои.",
          `Навыки уже ~Lv.${avgLv} - этого достаточно, дальнейшие медали лучше направить в основных легендарных героев.`,
        ],
        nextSkillHint: "Остановить прокачку навыков и копить на Зою",
      });
    }
  }

  // Fallback strength if none
  if (strengths.length === 0) {
    strengths.push("База отряда собрана - следуйте пошаговому плану ниже, чтобы быстро выровнять перекосы.");
  }

  // Sort issues by priority
  const prioOrder = { high: 0, medium: 1, low: 2 };
  issues.sort((a, b) => prioOrder[a.priority] - prioOrder[b.priority]);

  // Deduplicate and pick top 6 action steps
  const actionPlan: ActionStep[] = rawActions
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 6)
    .map((item, idx) => ({
      step: idx + 1,
      target: item.target,
      action: item.action,
      reason: item.reason,
    }));

  const score = Number(clamp(10 - penalty, 2, 10).toFixed(1));

  let verdict = "";
  if (score >= 8.5) {
    verdict = `Отличная, грамотно собранная пачка! Пройдено ${completedRoadmapCount} из ${roadmapChecks.length} ключевых вех дорожной карты. Остались точечные усиления по плану ниже.`;
  } else if (score >= 6.5) {
    verdict = `Крепкий рабочий отряд (${roadmapStage}), но есть несколько перекосов по навыкам или вещам. Если исправить 2–3 верхних пункта из плана - боевая мощь ощутимо вырастет без лишних трат.`;
  } else {
    verdict = `В сборке есть заметные перекосы, из-за которых часть ресурсов работает не на максимум. Начните с пунктов с меткой «СРОЧНО» - это даст самый быстрый скачок силы.`;
  }

  return {
    score,
    factionSummary,
    roadmapStage,
    verdict,
    strengths,
    issues,
    actionPlan,
    heroCards,
  };
}

export const SquadAuditBuilder: React.FC<SquadAuditBuilderProps> = ({
  onOpenGearRoadmap,
  onOpenHeroSkills,
}) => {
  const [slots, setSlots] = useState<HeroSlotState[]>(loadSavedSquad);
  const [copied, setCopied] = useState(false);
  const [expandedHeroIdx, setExpandedHeroIdx] = useState<number | null>(null);
  const [refImageUrl, setRefImageUrl] = useState<string | null>(null);
  const refInput = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
    } catch {
      // ignore storage errors
    }
  }, [slots]);

  useEffect(() => {
    return () => {
      if (refImageUrl) URL.revokeObjectURL(refImageUrl);
    };
  }, [refImageUrl]);

  const report = useMemo(() => runSquadAudit(slots), [slots]);

  const updateSlot = (index: number, updater: (prev: HeroSlotState) => HeroSlotState) => {
    setSlots((prev) => prev.map((s, idx) => (idx === index ? updater(s) : s)));
  };

  const applyPreset = (presetKey: string) => {
    const preset = PRESETS[presetKey];
    if (!preset) return;
    setSlots(preset.slots.map((s) => ({
      ...s,
      gear: {
        sword: { ...s.gear.sword },
        armor: { ...s.gear.armor },
        gloves: { ...s.gear.gloves },
        boots: { ...s.gear.boots },
      },
      skills: [...s.skills] as [number, number, number, number],
    })));
  };

  const handleCopyReport = () => {
    const lines = [
      `📊 РАЗБОР ОТРЯДА (${report.score}/10) • ${report.factionSummary}`,
      `Этап снаряжения: ${report.roadmapStage}`,
      "",
      `Итог: ${report.verdict}`,
      "",
      "✅ Плюсы:",
      ...report.strengths.map((s) => `• ${s}`),
      "",
      report.issues.length > 0 ? "⚠️ Что поправить:" : "",
      ...report.issues.map((i) => `• [${i.category}] ${i.title} - ${i.details}`),
      "",
      "🎯 План действий:",
      ...report.actionPlan.map((p) => `${p.step}. ${p.target}: ${p.action}`),
    ].filter((l, i, arr) => !(l === "" && arr[i - 1] === ""));

    navigator.clipboard.writeText(lines.join("\n"));
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const getScoreTone = (score: number) => {
    if (score >= 8) return "bg-emerald-50 border-emerald-300 text-emerald-800";
    if (score >= 6) return "bg-amber-50 border-amber-300 text-amber-900";
    return "bg-rose-50 border-rose-300 text-rose-800";
  };

  const getPriorityBadge = (priority: AuditIssue["priority"]) => {
    if (priority === "high") return { label: "СРОЧНО", cls: "bg-rose-100 text-rose-800 border-rose-300" };
    if (priority === "medium") return { label: "ВАЖНО", cls: "bg-amber-100 text-amber-900 border-amber-300" };
    return { label: "СОВЕТ", cls: "bg-slate-100 text-slate-700 border-slate-300" };
  };

  const gearKeys: Array<{ key: keyof HeroSlotState["gear"]; label: string }> = [
    { key: "sword", label: "Меч" },
    { key: "armor", label: "Броня" },
    { key: "gloves", label: "Перчатки" },
    { key: "boots", label: "Ботинки" },
  ];

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold uppercase tracking-wider mb-2">
            <SlidersHorizontal className="w-4 h-4 text-amber-600" />
            <span>Бесплатный конструктор разбора • Без API</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Быстрый разбор отряда, навыков и снаряжения
          </h1>
          <p className="text-sm text-slate-600 mt-1 max-w-3xl">
            Укажите ваших 5 героев, их звёзды, уровни снаряжения и 4 навыков - разбор пересчитывается мгновенно прямо в браузере по дорожной карте 1–28 и гайду навыков альянса (данные сохраняются автоматически).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={refInput}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              if (refImageUrl) URL.revokeObjectURL(refImageUrl);
              setRefImageUrl(URL.createObjectURL(file));
              e.target.value = "";
            }}
          />
          <button
            type="button"
            onClick={() => refInput.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
            title="Открыть свой скриншот рядом для удобного ввода цифр (остаётся только у вас в браузере)"
          >
            <ImageIcon className="w-3.5 h-3.5 text-amber-600" />
            <span>{refImageUrl ? "Сменить скрин-шпаргалку" : "Открыть скрин рядом"}</span>
          </button>

          {onOpenGearRoadmap && (
            <button
              type="button"
              onClick={onOpenGearRoadmap}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
            >
              <Swords className="w-3.5 h-3.5 text-amber-600" />
              <span>Карта 1–28</span>
            </button>
          )}
          {onOpenHeroSkills && (
            <button
              type="button"
              onClick={onOpenHeroSkills}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 transition-colors cursor-pointer"
            >
              <Zap className="w-3.5 h-3.5 text-amber-600" />
              <span>Гайд навыков</span>
            </button>
          )}
        </div>
      </div>

      {/* Presets Bar */}
      <div className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
            Быстрый шаблон:
          </span>
          {Object.entries(PRESETS).map(([key, preset]) => (
            <button
              key={key}
              type="button"
              onClick={() => applyPreset(key)}
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-100 hover:bg-amber-100 text-slate-800 hover:text-amber-950 border border-slate-200 hover:border-amber-300 transition-colors cursor-pointer"
              title={preset.desc}
            >
              {preset.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => applyPreset("warriors_meta")}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Сбросить шаблон</span>
        </button>
      </div>

      {/* Optional Local Screenshot Reference Preview */}
      {refImageUrl && (
        <div className="rounded-2xl bg-white border border-amber-300 p-4 shadow-2xs space-y-2.5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold text-amber-900 uppercase tracking-wider">
              Ваш скриншот для сверки (хранится локально в браузере)
            </span>
            <button
              type="button"
              onClick={() => {
                URL.revokeObjectURL(refImageUrl);
                setRefImageUrl(null);
              }}
              className="p-1 rounded-lg bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-700 cursor-pointer"
              aria-label="Закрыть скриншот"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="max-h-[420px] overflow-auto rounded-xl border border-slate-200 bg-slate-950/5 flex justify-center p-2">
            <img
              src={refImageUrl}
              alt="Скриншот отряда для сверки"
              className="max-h-[390px] w-auto object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      {/* 5-Hero Squad Input Editor */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
            1. Параметры вашего отряда (5 героев)
          </h2>
          <span className="text-xs text-slate-500 font-medium hidden sm:inline">
            Слоты навыков: 1-й Авто • 2-й Высший • 3-й Активный • 4-й Пассивка
          </span>
        </div>

        <div className="grid grid-cols-1 gap-3">
          {slots.map((slot, idx) => {
            const hero = HERO_BY_ID[slot.heroId] ?? HERO_CATALOG[0];
            const isMobileExpanded = expandedHeroIdx === idx;

            return (
              <div
                key={idx}
                className="rounded-2xl bg-white border border-slate-200 p-4 shadow-2xs space-y-3"
              >
                {/* Top Hero Row: Slot # + Hero Select + Stars */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-2.5 flex-1 min-w-[220px]">
                    <span className="w-7 h-7 rounded-lg bg-slate-900 text-amber-400 font-extrabold text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>

                    <select
                      value={slot.heroId}
                      onChange={(e) =>
                        updateSlot(idx, (prev) => ({ ...prev, heroId: e.target.value }))
                      }
                      className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-1.5 text-sm font-extrabold text-slate-900 focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      <optgroup label="Воины">
                        {HERO_CATALOG.filter((h) => h.faction === "warriors").map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.roleLabel})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Стрелки">
                        {HERO_CATALOG.filter((h) => h.faction === "rangers").map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.roleLabel})
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Чернокнижники">
                        {HERO_CATALOG.filter((h) => h.faction === "warlocks").map((h) => (
                          <option key={h.id} value={h.id}>
                            {h.name} ({h.roleLabel})
                          </option>
                        ))}
                      </optgroup>
                    </select>

                    <span className="text-[11px] font-mono font-bold px-2 py-0.5 rounded-md bg-slate-100 border border-slate-200 text-slate-600">
                      {hero.factionLabel} • {hero.roleLabel}
                    </span>
                  </div>

                  {/* Hero Red Stars */}
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold text-slate-500 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-rose-500 fill-rose-500" />
                      Звёзды:
                    </span>
                    <select
                      value={slot.stars}
                      onChange={(e) =>
                        updateSlot(idx, (prev) => ({ ...prev, stars: Number(e.target.value) }))
                      }
                      className="rounded-xl border border-slate-300 bg-white px-2.5 py-1 text-xs font-extrabold text-rose-700 focus:outline-none focus:border-amber-500 cursor-pointer"
                    >
                      {[1, 1.5, 2, 2.5, 3, 3.5, 4, 4.5, 5].map((st) => (
                        <option key={st} value={st}>
                          {st}★
                        </option>
                      ))}
                    </select>

                    <button
                      type="button"
                      onClick={() => setExpandedHeroIdx(isMobileExpanded ? null : idx)}
                      className="lg:hidden inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs font-bold cursor-pointer"
                    >
                      <span>{isMobileExpanded ? "Скрыть" : "Шмот / Навыки"}</span>
                      {isMobileExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>

                {/* Gear & Skills Grid */}
                <div
                  className={`${
                    isMobileExpanded ? "grid" : "hidden lg:grid"
                  } grid-cols-1 xl:grid-cols-2 gap-3 pt-2 border-t border-slate-100`}
                >
                  {/* 4 Gear Slots */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Снаряжение (уровень + золотые ★)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {gearKeys.map(({ key, label }) => {
                        const g = slot.gear[key];
                        return (
                          <div
                            key={key}
                            className="rounded-lg bg-white border border-slate-200 p-2 space-y-1.5"
                          >
                            <div className="text-[11px] font-extrabold text-slate-700">
                              {label}
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-mono text-slate-400">Lv.</span>
                              <input
                                type="number"
                                min={0}
                                max={80}
                                value={g.level}
                                onChange={(e) => {
                                  const val = clamp(Number(e.target.value) || 0, 0, 80);
                                  updateSlot(idx, (prev) => ({
                                    ...prev,
                                    gear: {
                                      ...prev.gear,
                                      [key]: { ...prev.gear[key], level: val },
                                    },
                                  }));
                                }}
                                className="w-full rounded-md border border-slate-300 px-1.5 py-0.5 text-xs font-extrabold text-slate-900 focus:outline-none focus:border-amber-500"
                              />
                            </div>
                            <select
                              value={g.stars}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                updateSlot(idx, (prev) => ({
                                  ...prev,
                                  gear: {
                                    ...prev.gear,
                                    [key]: { ...prev.gear[key], stars: val },
                                  },
                                }));
                              }}
                              className="w-full rounded-md border border-slate-200 bg-amber-50/60 px-1.5 py-0.5 text-[11px] font-bold text-amber-800 focus:outline-none cursor-pointer"
                            >
                              {[0, 1, 2, 3, 4, 5].map((st) => (
                                <option key={st} value={st}>
                                  {st}★ зв.
                                </option>
                              ))}
                            </select>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* 4 Skill Slots */}
                  <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-3 space-y-2">
                    <div className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                      Навыки (слоты 1–4 слева направо, ур. 1–30)
                    </div>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {hero.skillNames.map((skillName, sIdx) => {
                        const isTopPrio = hero.skillPriority[0] === sIdx;
                        const isAuto = sIdx === 0 && hero.delayAutoAttack;
                        return (
                          <div
                            key={sIdx}
                            className={`rounded-lg border p-2 space-y-1.5 ${
                              isTopPrio
                                ? "bg-amber-50/70 border-amber-300"
                                : "bg-white border-slate-200"
                            }`}
                          >
                            <div
                              className="text-[10px] font-bold text-slate-700 leading-tight min-h-[26px] line-clamp-2"
                              title={skillName}
                            >
                              {sIdx + 1}. {skillName}
                            </div>
                            <div className="flex items-center gap-1">
                              <span className="text-[10px] font-mono text-slate-400">Lv.</span>
                              <input
                                type="number"
                                min={1}
                                max={30}
                                value={slot.skills[sIdx]}
                                onChange={(e) => {
                                  const val = clamp(Number(e.target.value) || 1, 1, 30);
                                  updateSlot(idx, (prev) => {
                                    const nextSkills = [...prev.skills] as [
                                      number,
                                      number,
                                      number,
                                      number,
                                    ];
                                    nextSkills[sIdx] = val;
                                    return { ...prev, skills: nextSkills };
                                  });
                                }}
                                className="w-full rounded-md border border-slate-300 bg-white px-1.5 py-0.5 text-xs font-extrabold text-slate-900 focus:outline-none focus:border-amber-500"
                              />
                            </div>
                            <div className="text-[9px] font-mono font-bold text-slate-400">
                              {isTopPrio
                                ? "★ Главный"
                                : isAuto
                                  ? "Последний"
                                  : `Приор. #${hero.skillPriority.indexOf(sIdx) + 1}`}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Live Audit Results */}
      <div className="space-y-5 pt-2">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-base sm:text-lg font-extrabold text-slate-900 flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-amber-600" />
            <span>2. Готовый разбор вашего отряда</span>
          </h2>
        </div>

        {/* Verdict Header */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 text-white text-xs font-extrabold">
                  <Shield className="w-3.5 h-3.5 text-amber-400" />
                  {report.factionSummary}
                </span>
                <span className="px-2.5 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900 text-xs font-bold">
                  {report.roadmapStage}
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-800 font-medium leading-relaxed">
                {report.verdict}
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <div
                className={`px-4 py-2.5 rounded-2xl border text-center min-w-[92px] ${getScoreTone(
                  report.score
                )}`}
              >
                <div className="text-[10px] font-mono font-bold uppercase tracking-wider opacity-80">
                  Оценка
                </div>
                <div className="text-2xl font-extrabold leading-tight">
                  {report.score}
                  <span className="text-xs font-bold opacity-70">/10</span>
                </div>
              </div>

              <button
                type="button"
                onClick={handleCopyReport}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                  copied
                    ? "bg-emerald-600 text-white border-emerald-600"
                    : "bg-slate-100 hover:bg-slate-200 text-slate-800 border-slate-300"
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Скопировано!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    <span>Для уведомления альянса</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Strengths & Issues */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="rounded-2xl bg-white border border-emerald-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-base font-extrabold text-emerald-900">
              <CheckCircle2 className="w-5 h-5 text-emerald-600" />
              <span>Что сделано правильно</span>
            </div>
            <ul className="space-y-2.5">
              {report.strengths.map((item, i) => (
                <li
                  key={i}
                  className="flex items-start gap-2.5 text-sm text-slate-800 bg-emerald-50/50 border border-emerald-100 rounded-xl p-3"
                >
                  <Check className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl bg-white border border-rose-200 p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2 text-base font-extrabold text-rose-900">
              <AlertTriangle className="w-5 h-5 text-rose-600" />
              <span>Что стоит исправить ({report.issues.length})</span>
            </div>
            {report.issues.length === 0 ? (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 text-sm font-bold text-emerald-800">
                Критических перекосов не найдено! Продолжайте плановую прокачку по дорожной карте.
              </div>
            ) : (
              <div className="space-y-2.5">
                {report.issues.map((issue, i) => {
                  const badge = getPriorityBadge(issue.priority);
                  return (
                    <div
                      key={i}
                      className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1.5"
                    >
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[10px] font-mono font-extrabold px-1.5 py-0.5 rounded border ${badge.cls}`}
                        >
                          {badge.label}
                        </span>
                        <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                          {issue.category}
                        </span>
                        <span className="text-sm font-extrabold text-slate-900">
                          {issue.title}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        {issue.details}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Action Plan */}
        {report.actionPlan.length > 0 && (
          <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-200">
              <div>
                <h3 className="text-lg font-extrabold text-slate-900">
                  Пошаговый план улучшений по приоритету
                </h3>
                <p className="text-xs text-slate-500">
                  Сверху - действия с максимальным приростом боевой мощи прямо сейчас
                </p>
              </div>
              {onOpenGearRoadmap && (
                <button
                  type="button"
                  onClick={onOpenGearRoadmap}
                  className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 hover:text-amber-900 cursor-pointer"
                >
                  <span>Открыть карту снаряжения 1–28</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {report.actionPlan.map((step) => (
                <div
                  key={step.step}
                  className="flex items-start gap-3 p-3.5 rounded-xl bg-amber-50/40 border border-amber-200/80"
                >
                  <div className="w-8 h-8 rounded-xl bg-amber-600 text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-2xs">
                    {step.step}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                      <span className="text-sm font-extrabold text-slate-900">
                        {step.target}
                      </span>
                      <span className="text-sm font-bold text-amber-800">
                        - {step.action}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-slate-600 mt-0.5">
                      {step.reason}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Per-Hero Cards */}
        <div className="rounded-2xl bg-white border border-slate-200 p-5 sm:p-6 shadow-2xs space-y-4">
          <h3 className="text-lg font-extrabold text-slate-900">
            Персональный разбор по каждому герою
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {report.heroCards.map(({ hero, slot, status, notes, nextSkillHint }, idx) => {
              const style =
                status === "good"
                  ? {
                      badge: "bg-emerald-100 text-emerald-800 border-emerald-300",
                      label: "Отлично",
                      card: "border-emerald-200 bg-emerald-50/25",
                    }
                  : status === "critical"
                    ? {
                        badge: "bg-rose-100 text-rose-800 border-rose-300",
                        label: "Нужны правки",
                        card: "border-rose-200 bg-rose-50/25",
                      }
                    : {
                        badge: "bg-amber-100 text-amber-900 border-amber-300",
                        label: "Есть перекос",
                        card: "border-amber-200 bg-amber-50/25",
                      };

              return (
                <div
                  key={`${hero.id}-${idx}`}
                  className={`rounded-2xl border p-4 space-y-2.5 ${style.card}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-extrabold text-slate-900">
                        {hero.name}
                      </div>
                      <div className="text-xs font-semibold text-slate-600">
                        {hero.roleLabel} • {slot.stars}★
                      </div>
                    </div>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-md border shrink-0 ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>

                  <div className="space-y-1 text-xs bg-white/80 rounded-xl p-2.5 border border-slate-200/80">
                    <div>
                      <span className="font-bold text-slate-500">Шмот: </span>
                      <span className="text-slate-800 font-medium">
                        Меч {slot.gear.sword.level}
                        {slot.gear.sword.stars > 0 ? `(${slot.gear.sword.stars}★)` : ""} / Броня{" "}
                        {slot.gear.armor.level}
                        {slot.gear.armor.stars > 0 ? `(${slot.gear.armor.stars}★)` : ""} / Перч.{" "}
                        {slot.gear.gloves.level}
                        {slot.gear.gloves.stars > 0 ? `(${slot.gear.gloves.stars}★)` : ""} / Бот.{" "}
                        {slot.gear.boots.level}
                        {slot.gear.boots.stars > 0 ? `(${slot.gear.boots.stars}★)` : ""}
                      </span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-500">Навыки (1/2/3/4): </span>
                      <span className="text-slate-800 font-mono font-bold">
                        {slot.skills.join(" / ")}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    {notes.map((n, i) => (
                      <p key={i} className="text-xs text-slate-700 leading-relaxed font-medium">
                        {n}
                      </p>
                    ))}
                  </div>

                  <div className="pt-1 border-t border-slate-200/70 text-[11px] font-bold text-amber-800">
                    {nextSkillHint}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
