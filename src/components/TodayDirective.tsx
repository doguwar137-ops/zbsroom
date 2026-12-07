import React, { useState } from "react";
import {
  ShieldAlert,
  CheckCircle2,
  AlertTriangle,
  Flame,
  Copy,
  Check,
  Sparkles,
  Zap,
  Lock,
  ArrowRight,
  Info,
  FlaskConical,
  Castle,
  Crown,
  Gem,
  Microscope,
} from "lucide-react";
import { DUEL_DAYS } from "../data/allianceData";
import { DuelDay } from "../types";

interface TodayDirectiveProps {
  selectedDayIndex: number;
  setSelectedDayIndex: (idx: number) => void;
  onOpenRules?: () => void;
  onOpenSanctuary?: () => void;
  onOpenGearRoadmap?: () => void;
  onOpenMinisters?: () => void;
  onOpenEraRevival?: () => void;
  onOpenDemonKings?: () => void;
  onOpenAwakening?: () => void;
  onOpenHeroSkills?: () => void;
  onOpenCursedPotion?: () => void;
  onOpenCrystalValley?: () => void;
  onOpenResearch?: () => void;
}

export const TodayDirective: React.FC<TodayDirectiveProps> = ({
  selectedDayIndex,
  setSelectedDayIndex,
  onOpenRules,
  onOpenSanctuary,
  onOpenGearRoadmap,
  onOpenMinisters,
  onOpenEraRevival,
  onOpenDemonKings,
  onOpenAwakening,
  onOpenHeroSkills,
  onOpenCursedPotion,
  onOpenCrystalValley,
  onOpenResearch,
}) => {
  const [copiedMail, setCopiedMail] = useState(false);
  const currentDay: DuelDay = DUEL_DAYS[selectedDayIndex] || DUEL_DAYS[0];

  const handleCopyOrder = () => {
    const text =
      currentDay.exactMailTemplate ||
      `${currentDay.name.toUpperCase()}
${currentDay.phaseName}
Главные задачи: ${currentDay.allowedActions.join(", ")}
Дополнительно: ${currentDay.tips.join(", ")}`;

    navigator.clipboard.writeText(text);
    setCopiedMail(true);
    setTimeout(() => setCopiedMail(false), 2500);
  };

  const isFalconClaimDay =
    currentDay.falconRule?.action === "CLAIM" ||
    currentDay.falconRule?.action === "CLAIM_PREVIOUS" ||
    currentDay.falconRule?.action === "CLAIM_ALL";

  const shortDayLabels = ["ПН", "ВТ", "СР", "ЧТ", "ПТ", "СБ", "ВС"];

  return (
    <div id="today-directive-container" className="space-y-4 sm:space-y-6">
      {/* Day Selector Pills: 7-column compact single row on mobile, full pills on sm+ */}
      <div className="grid grid-cols-7 gap-1 sm:flex sm:flex-wrap sm:items-center sm:gap-1.5 pb-1">
        {DUEL_DAYS.map((day, idx) => {
          const isSelected = selectedDayIndex === idx;
          const isFalconDay =
            day.id === "monday" || day.id === "wednesday" || day.id === "friday";
          return (
            <button
              key={day.id}
              id={`day-tab-${day.id}`}
              onClick={() => setSelectedDayIndex(idx)}
              className={`relative px-1.5 sm:px-3.5 py-2 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-2 cursor-pointer ${
                isSelected
                  ? "bg-amber-600 text-white shadow-xs sm:scale-[1.01]"
                  : "bg-white hover:bg-slate-100 text-slate-700 hover:text-slate-900 border border-slate-200 shadow-2xs"
              }`}
            >
              <span className="text-[10px] sm:text-xs opacity-75">Д{idx + 1}</span>
              <span className="sm:hidden text-[11px] font-extrabold leading-tight">
                {shortDayLabels[idx]}
              </span>
              <span className="hidden sm:inline">{day.name}</span>
              {isFalconDay ? (
                <>
                  <span
                    className={`sm:hidden w-1.5 h-1.5 rounded-full ${
                      isSelected ? "bg-emerald-200" : "bg-emerald-500"
                    }`}
                    title="День сдачи Сокола"
                  />
                  <span className="hidden sm:inline-block text-[10px] px-1 py-0.2 rounded bg-emerald-100 text-emerald-800 border border-emerald-300 font-semibold">
                    Сокол
                  </span>
                </>
              ) : null}
            </button>
          );
        })}
      </div>

      {/* Main Tactical Directive Card */}
      <div className="relative rounded-2xl bg-white border border-slate-200 p-3.5 sm:p-6 shadow-2xs overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-200 pb-4 sm:pb-5">
          <div>
            <div className="flex items-center gap-2 mb-1.5 flex-wrap">
              <span className="px-2.5 py-1 rounded-md bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold font-mono tracking-wide">
                ФАЗА {currentDay.phaseNumber} ИЗ 7
              </span>
              <span className="px-2.5 py-1 rounded-md bg-slate-100 text-slate-700 border border-slate-200 text-xs font-semibold">
                {currentDay.badge}
              </span>
            </div>
            <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight leading-snug">
              {currentDay.name}: {currentDay.phaseName}
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 mt-1 max-w-3xl">
              {currentDay.focus}
            </p>
          </div>

          {/* Action buttons */}
          <div className="flex items-center w-full lg:w-auto">
            <button
              id="copy-order-btn"
              onClick={handleCopyOrder}
              className="flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-300 transition-colors shadow-2xs cursor-pointer w-full sm:w-auto"
            >
              {copiedMail ? (
                <>
                  <Check className="w-4 h-4 text-emerald-600" />
                  <span className="text-emerald-700 font-bold">Скопировано для уведомления!</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4 text-slate-500" />
                  <span>Скопировать для уведомления альянса</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Falcon Rules Hero Alert */}
        {currentDay.falconRule && (
        <div className="mt-4 sm:mt-5">
          <div
            className={`rounded-xl p-3.5 sm:p-5 border transition-all ${
              isFalconClaimDay
                ? "bg-emerald-50 border-emerald-200 text-emerald-900 shadow-2xs"
                : "bg-rose-50 border-rose-200 text-rose-900 shadow-2xs"
            }`}
          >
            <div className="flex flex-col sm:flex-row items-start gap-3 sm:gap-3.5">
              <div
                className={`p-2 sm:p-2.5 rounded-lg flex-shrink-0 ${
                  isFalconClaimDay ? "bg-emerald-200 text-emerald-800" : "bg-rose-200 text-rose-800"
                }`}
              >
                {isFalconClaimDay ? (
                  <CheckCircle2 className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-700" />
                ) : (
                  <Lock className="w-5 h-5 sm:w-6 sm:h-6 text-rose-700" />
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
                  <span
                    className={`text-[11px] font-extrabold uppercase px-2 py-0.5 rounded tracking-wide font-mono ${
                      isFalconClaimDay
                        ? "bg-emerald-200/80 text-emerald-900 border border-emerald-300"
                        : "bg-rose-200/80 text-rose-900 border border-rose-300"
                    }`}
                  >
                    ПРАВИЛА ЗАДАНИЙ СОКОЛА
                  </span>
                  <span className="text-xs text-slate-500 font-mono font-medium">
                    Соколиная башня
                  </span>
                  <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-rose-500 text-white font-mono flex items-center gap-1 shadow-2xs">
                    <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
                    🔴 Красный кружок = Выполнено
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-bold mt-1.5 text-slate-900">
                  {currentDay.falconRule.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-relaxed">
                  {currentDay.falconRule.description}
                </p>

                {/* Clear Explanatory Step Badge for Falcon Mission mechanics */}
                <div className={`mt-3 p-3 rounded-lg border text-xs leading-relaxed ${
                  isFalconClaimDay 
                    ? "bg-emerald-100/70 border-emerald-300 text-emerald-950" 
                    : "bg-amber-50 border-amber-300 text-amber-950"
                }`}>
                  <div className="font-extrabold flex items-center gap-1.5 mb-1.5">
                    {isFalconClaimDay ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                        <span>ИНСТРУКЦИЯ СДАЧИ: ЖМЕМ «ЗАБРАТЬ ВСЕ»</span>
                      </>
                    ) : (
                      <>
                        <span className="text-base leading-none">🔴</span>
                        <span>ПОЧЕМУ ВАЖНО ВЫПОЛНЯТЬ, НО НЕ ЗАБИРАТЬ:</span>
                      </>
                    )}
                  </div>
                  {isFalconClaimDay ? (
                    <div className="space-y-1">
                      <p>
                        Заходите в Соколиную башню и жмите кнопку <strong>«Забрать все»</strong> по всем накопленным заданиям с <strong>красными кружками 🔴</strong>! Все накопленные очки мгновенно зачтутся в суточные цели Дуэли Альянсов!
                      </p>
                      <p className="text-emerald-900 font-bold bg-emerald-100/60 p-2 rounded-lg border border-emerald-300">
                        ⚡ <strong>Важное уточнение:</strong> если после сбора в течение дня у вас появляются новые задания в башне - обязательно отправляйте отряды, выполняйте их и сразу забирайте награды весь день до конца суток!
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-1">
                      <p>
                        <strong>1. Задания ОБЯЗАТЕЛЬНО выполнять:</strong> отправляйте отряды на все задания в башне, не давайте компасам простаивать!
                      </p>
                      <p>
                        <strong>2. Дождитесь КРАСНОГО КРУЖКА 🔴:</strong> появление красного кружка означает, что задание успешно завершено. Оно <strong>НЕ пропадет</strong> и <strong>НЕ сгорит</strong>!
                      </p>
                      <p className="text-rose-800 font-bold">
                        3. Кнопку «Забрать» НЕ трогаем! Держим все готовые миссии на карте башни до дня сдачи (например, до пятницы на фазу войск).
                      </p>
                    </div>
                  )}
                </div>

                {currentDay.falconRule.warning && (
                  <p
                    className={`text-xs font-bold mt-2.5 flex items-center gap-1.5 ${
                      isFalconClaimDay ? "text-emerald-700" : "text-rose-700"
                    }`}
                  >
                    <AlertTriangle className="w-3.5 h-3.5 flex-shrink-0" />
                    {currentDay.falconRule.warning}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
        )}

        {/* Elixir Race Banner (Mon–Wed: Registration, Thu: Matchmaking/Reminder, Fri: Battle Day) */}
        {(currentDay.id === "monday" ||
          currentDay.id === "tuesday" ||
          currentDay.id === "wednesday") && (
          <div className="mt-4 p-4 sm:p-5 rounded-xl bg-purple-50/80 border border-purple-200 text-slate-900 shadow-2xs space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-purple-200/80 pb-3">
              <div className="flex items-start sm:items-center gap-3">
                <div className="p-2.5 rounded-xl bg-purple-100 border border-purple-200 text-purple-700 flex-shrink-0">
                  <FlaskConical className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-purple-200/80 text-purple-900 border border-purple-300">
                      ГОНКА ЗА ЭЛИКСИРОМ • РЕГИСТРАЦИЯ (ПН - СР)
                    </span>
                    {currentDay.id === "wednesday" && (
                      <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-rose-500 text-white animate-pulse">
                        ПОСЛЕДНИЙ ДЕНЬ ЗАПИСИ!
                      </span>
                    )}
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                    Обязательно зарегистрируйтесь в удобное время в Команду А или Б!
                  </h3>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-white border border-purple-200/80 shadow-2xs flex items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-purple-950 block">
                    ⚔️ Команда А (Пятница)
                  </span>
                  <span className="text-xs text-slate-600">
                    Длительность матча: 30 минут
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-purple-100 border border-purple-300 text-purple-900 font-mono font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  14:00 МСК
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-purple-200/80 shadow-2xs flex items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-purple-950 block">
                    ⚔️ Команда Б (Пятница)
                  </span>
                  <span className="text-xs text-slate-600">
                    Длительность матча: 30 минут
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-purple-100 border border-purple-300 text-purple-900 font-mono font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  23:00 МСК
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-300 text-amber-950 text-xs sm:text-sm leading-relaxed flex items-start gap-2">
              <span className="font-extrabold text-amber-700 shrink-0">💬 Важно:</span>
              <span>
                Регистрация открыта <strong>с понедельника по среду</strong> (в четверг - подбор соперника, в пятницу - битва).{" "}
                <strong>Если вы сами не можете зарегистрироваться - напишите игроку R4, он вам подскажет как это сделать.</strong>
              </span>
            </div>
          </div>
        )}

        {currentDay.id === "thursday" && (
          <div className="mt-4 p-4 sm:p-5 rounded-xl bg-indigo-50/80 border border-indigo-200 text-slate-900 shadow-2xs space-y-3">
            <div className="flex items-start sm:items-center gap-3 border-b border-indigo-200/80 pb-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex-shrink-0">
                <FlaskConical className="w-5 h-5 text-indigo-600" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-200/80 text-indigo-900 border border-indigo-300">
                    ГОНКА ЗА ЭЛИКСИРОМ • ПОДБОР СОПЕРНИКА
                  </span>
                  <span className="text-xs font-bold text-indigo-800">
                    НАПОМИНАНИЕ НА ЗАВТРА
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                  Сегодня идет подбор соперника - завтра в пятницу Битва!
                </h3>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
              Не забудьте запланировать время на завтрашнюю пятницу! Длительность матча составляет <strong>30 минут</strong>:
              {" "}<strong>Команда А - в 14:00 по МСК</strong>, <strong>Команда Б - в 23:00 по МСК</strong>.
            </p>
          </div>
        )}

        {currentDay.id === "friday" && (
          <div className="mt-4 p-4 sm:p-5 rounded-xl bg-rose-50/90 border border-rose-300 text-slate-900 shadow-2xs space-y-3">
            <div className="flex items-start sm:items-center gap-3 border-b border-rose-200 pb-3">
              <div className="p-2.5 rounded-xl bg-rose-200 border border-rose-300 text-rose-800 flex-shrink-0">
                <FlaskConical className="w-5 h-5 text-rose-700" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-rose-600 text-white">
                    СЕГОДНЯ БИТВА • ГОНКА ЗА ЭЛИКСИРОМ
                  </span>
                  <span className="text-xs font-bold text-rose-800">
                    МАТЧ ДЛИТСЯ 30 МИНУТ
                  </span>
                </div>
                <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                  Сегодня проходит Гонка за эликсиром - всем участникам быть в сети!
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
              <div className="p-3 rounded-xl bg-white border border-rose-200 shadow-2xs flex items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-slate-900 block">
                    ⚔️ Команда А
                  </span>
                  <span className="text-xs text-slate-600">
                    Длительность матча: 30 минут
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 text-rose-900 font-mono font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  14:00 по МСК
                </span>
              </div>

              <div className="p-3 rounded-xl bg-white border border-rose-200 shadow-2xs flex items-center justify-between gap-2">
                <div>
                  <span className="font-extrabold text-slate-900 block">
                    ⚔️ Команда Б
                  </span>
                  <span className="text-xs text-slate-600">
                    Длительность матча: 30 минут
                  </span>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-rose-100 border border-rose-300 text-rose-900 font-mono font-extrabold text-xs sm:text-sm whitespace-nowrap">
                  23:00 по МСК
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Monday Special Banner: Epigraphs and Raven Upgrade System */}
        {currentDay.id === "monday" && (
          <div className="mt-4 p-5 rounded-xl bg-amber-50/70 border border-amber-200 text-slate-900 shadow-2xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-amber-200/80 pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-700">
                  <Sparkles className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 border border-amber-300">
                      СИСТЕМА ЭПИГРАФОВ И ВОРОНА
                    </span>
                    <span className="text-xs font-bold text-amber-800">ГЛАВНЫЙ СЕКРЕТ ПОНЕДЕЛЬНИКА</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                    Как это работает и почему именно в понедельник:
                  </h3>
                </div>
              </div>
            </div>

            {/* 2 Core Principles */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              <div className="p-3.5 rounded-xl bg-white border border-amber-200/80 space-y-1.5 shadow-2xs">
                <div className="flex items-center gap-2 text-amber-800 font-bold text-xs">
                  <Zap className="w-4 h-4 text-amber-600 flex-shrink-0" />
                  <span>1. Набор очков для Дуэли</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Понедельник стал ключевым днем, когда за прокачку системы Ворона (использование эссенций, фруктов) и за открытие сундуков с эпиграфами начисляется <strong>огромное количество очков в зачет состязания</strong>.
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white border border-amber-200/80 space-y-1.5 shadow-2xs">
                <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>2. Двойная выгода</span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  Копить сундуки эпиграфов (зеленые, синие, фиолетовые, золотые) в течение недели и открывать их <strong>исключительно по понедельникам</strong> считается самой эффективной стратегией. Вы одновременно развиваете Ворона и продвигаете свой альянс к наградам этапа.
                </p>
              </div>
            </div>

            {/* Critical Rules to Remember */}
            <div className="p-4 rounded-xl bg-white border border-amber-200 space-y-2 shadow-2xs">
              <div className="text-xs font-bold text-amber-900 uppercase tracking-wide flex items-center gap-1.5">
                <Info className="w-4 h-4 text-amber-600" />
                <span>Что важно помнить при работе с эпиграфами:</span>
              </div>
              <ul className="space-y-2 text-xs text-slate-700">
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>
                    <strong>Строгая привязка к фракциям:</strong> Эпиграфы жестко привязаны к типам отрядов (<span className="font-semibold text-amber-800">Воины</span>, <span className="font-semibold text-sky-800">Стрелки/Рейнджеры</span>, <span className="font-semibold text-purple-800">Маги/Колдуны</span>). Очки в дуэли вы получите за любые действия, но для боевой мощи крафтите эпиграфы <strong>только под класс вашего основного отряда</strong>.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-amber-600 font-bold">•</span>
                  <span>
                    <strong>Мастерская эпиграфов:</strong> Чтобы крафтить топовые оранжевые (UR) эпиграфы, ваше здание мастерской должно быть прокачано <strong>до 20-го уровня</strong>.
                  </span>
                </li>
              </ul>
            </div>
          </div>
        )}

        {/* Tuesday Special Banner: Sanctuary Upgrade Table */}
        {currentDay.id === "tuesday" && onOpenSanctuary && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50/70 border border-amber-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex-shrink-0">
                <Castle className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-bold uppercase px-2 py-0.5 rounded bg-amber-200/80 text-amber-900 border border-amber-300">
                    СТРОИТЕЛЬСТВО 1–30 УРОВНЯ
                  </span>
                  <span className="text-xs font-bold text-amber-900">ЭКОНОМИЯ РЕСУРСОВ</span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Стройте только обязательные постройки для Святилища, чтобы не тратить ценные ресурсы на лишнее!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenSanctuary}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Таблица прокачки</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Saturday Special Banner: Shields and Teleportation */}
        {currentDay.id === "saturday" && (
          <div className="mt-4 space-y-4">
            {/* How to Move (Free Raid Teleport) */}
            <div className="p-4 sm:p-5 rounded-xl bg-indigo-50/70 border border-indigo-200 text-slate-900 shadow-2xs space-y-4">
              <div className="flex items-center gap-3 border-b border-indigo-200 pb-3">
                <div className="p-2.5 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex-shrink-0">
                  <Zap className="w-5 h-5 text-indigo-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-200/80 text-indigo-900 border border-indigo-300">
                      СУББОТНИЙ РЕЙД
                    </span>
                    <span className="text-xs font-bold text-indigo-800">БЕСПЛАТНЫЙ ПЕРЕНОС</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                    Как перемещаться в субботу (через «Рейд»)
                  </h3>
                </div>
              </div>

              {/* 4 Steps */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm">
                <div className="p-3 rounded-xl bg-white border border-indigo-200/80 shadow-2xs flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-mono font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    1
                  </span>
                  <div>
                    <div className="font-extrabold text-slate-900">Откройте меню дуэли</div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">
                      На главном экране игры нажмите на иконку <strong>«Дуэль»</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-indigo-200/80 shadow-2xs flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-mono font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    2
                  </span>
                  <div>
                    <div className="font-extrabold text-slate-900">Перейдите во вкладку «Рейд»</div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">
                      В верхней части окна выберите раздел <strong>«Рейд»</strong>.
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-indigo-200/80 shadow-2xs flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-mono font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    3
                  </span>
                  <div>
                    <div className="font-extrabold text-slate-900">Запустите рейд</div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">
                      Нажмите кнопку <strong>«Пойти»</strong> (межсерверные рейды <strong>не расходуют</strong> ваши продвинутые телепорты).
                    </p>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-white border border-indigo-200/80 shadow-2xs flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-lg bg-indigo-600 text-white font-mono font-extrabold text-xs flex items-center justify-center flex-shrink-0 mt-0.5">
                    4
                  </span>
                  <div>
                    <div className="font-extrabold text-slate-900">Выберите позицию</div>
                    <p className="text-slate-700 mt-0.5 leading-relaxed">
                      После переноса на сервер противника найдите свободное место на карте и нажмите <strong>«Перенос»</strong>.
                    </p>
                  </div>
                </div>
              </div>

              {/* Important Tips */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-white border border-indigo-200/90 shadow-2xs space-y-2.5">
                <div className="text-xs font-mono font-extrabold uppercase tracking-wider text-indigo-900 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Важные советы по перемещению:
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                  <div className="p-2.5 rounded-lg bg-emerald-50/70 border border-emerald-200">
                    <strong className="text-emerald-950">🛡️ Защита:</strong> Ваш щит остается активным на протяжении всего процесса перемещения, поэтому вы защищены от нападений.
                  </div>
                  <div className="p-2.5 rounded-lg bg-amber-50/70 border border-amber-200">
                    <strong className="text-amber-950">⏱️ Ограничение (Кулдаун):</strong> Перезарядка функции бесплатного рейда составляет <strong>3 минуты</strong>. По истечении этого времени вы сможете снова повторить маневр.
                  </div>
                  <div className="p-2.5 rounded-lg bg-sky-50/70 border border-sky-200">
                    <strong className="text-sky-950">🏠 Возврат домой:</strong> Чтобы вернуться на свой домашний сервер, нажмите на <strong>синюю кнопку с белой стрелкой</strong> на панели таймера. После этого выберите новое бесплатное место для своего замка.
                  </div>
                  <div className="p-2.5 rounded-lg bg-purple-50/70 border border-purple-200">
                    <strong className="text-purple-950">🔄 Локальное перемещение:</strong> Схема отлично работает для бесплатного перемещения внутри домашнего сервера: прыгаете через «Рейд» на чужую карту и сразу возвращаетесь обратно, чтобы бесплатно сменить позицию у себя дома.
                  </div>
                </div>
              </div>
            </div>

            {/* Shields and Safety */}
            <div className="p-4 sm:p-5 rounded-xl bg-rose-50/70 border border-rose-200 text-slate-900 shadow-2xs space-y-3.5">
              <div className="flex items-center gap-3 border-b border-rose-200 pb-3">
                <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex-shrink-0">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-rose-200/80 text-rose-900 border border-rose-300">
                      ВОЙНА СЕРВЕРОВ (КВК)
                    </span>
                    <span className="text-xs font-bold text-rose-800">ПРАВИЛА БЕЗОПАСНОСТИ</span>
                  </div>
                  <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-0.5">
                    Щиты и боевое безумие
                  </h3>
                </div>
              </div>

              <div className="space-y-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                <p className="p-3 rounded-xl bg-white border border-rose-200/80 shadow-2xs">
                  Защитный щит желательно активировать ещё в пятницу вечером. Во время КвК вашу крепость может атаковать не только дуэльный соперник, но и любые другие игроки вражеского королевства.
                </p>
                <p className="p-3 rounded-xl bg-white border border-rose-200/80 shadow-2xs">
                  Помните: после вашей собственной атаки щит автоматически снимается и включается режим <strong>«боевого безумия»</strong>. Он длится <strong>15 минут</strong>. Если в течение этого времени вы не совершите новых атак, режим спадет и вы снова сможете надеть щит. В этот опасный период лучше сразу телепортироваться в безопасную точку - подальше от места сбора альянса. Возвращаться на территорию своего альянса рекомендуется только после того, как вы снова будете под защитой щита.
                </p>
                <p className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-950 font-medium shadow-2xs">
                  В сумке всегда должен быть запас из щитов и нескольких телепортов. Бесплатного 8-часового щита обычно не хватает, чтобы перекрыть весь опасный период события.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Ministers Guide Banner (Highlighted especially on Tuesday & Wednesday) */}
        {onOpenMinisters && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex-shrink-0">
                <Crown className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                    ГАЙД ПО МИНИСТРАМ (5 МИНУТ НА ЗАПУСК)
                  </span>
                  {currentDay.id === "tuesday" && (
                    <span className="text-xs font-bold text-amber-800">
                      🏗️ Вторник: Министр Строительства (+50% к скорости)
                    </span>
                  )}
                  {currentDay.id === "wednesday" && (
                    <span className="text-xs font-bold text-sky-800">
                      🔬 Среда: Министр Развития (+50% к скорости)
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Перед запуском долгой стройки или науки обязательно возьмите должность министра! Бафф фиксируется при нажатии кнопки «Улучшить» / «Исследовать».
                </p>
              </div>
            </div>
            <button
              onClick={onOpenMinisters}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Памятка (4 шага)</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Research Priority Guide Banner */}
        {onOpenResearch && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 flex-shrink-0">
                <Microscope className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-sky-100 text-sky-900 border border-sky-200">
                    ПРИОРИТЕТ ИССЛЕДОВАНИЙ
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Развитие → Экономика → Дуэль → Солдат и Отряд 1 → Т10 → Караван
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Цветник (Трава), супер-награды Дуэли (4–6 и 7–9), Солдат и Отряд 1, подготовка к Т10 и Караван!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenResearch}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Гайд по науке</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Gear Upgrade Roadmap Banner */}
        {onOpenGearRoadmap && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex-shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-900 border border-amber-200">
                    ДОРОЖНАЯ КАРТА СНАРЯЖЕНИЯ
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Оптимальный порядок (Шаги 1–28)
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Как правильно прокачивать снаряжение для Марлены, Зои, Даскала, Артура и Харпер до 40 ур. и 5★!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenGearRoadmap}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Открыть карту снаряжения</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Hero Skills Priority Guide Banner */}
        {onOpenHeroSkills && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex-shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-200">
                    ГАЙД ПО НАВЫКАМ ГЕРОЕВ
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Воины • Рейнджеры • Колдуны (Схемы 10/15 → 30)
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  В каком порядке качать способности Марлены, Зои, Красной Леди, Синтии, Ульфрида, Джокера, Николь и других героев без потери значков!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenHeroSkills}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Гайд по навыкам</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Hero Awakening Guide Banner */}
        {onOpenAwakening && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-rose-100 border border-rose-200 text-rose-700 flex-shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-rose-100 text-rose-900 border border-rose-200">
                    ПРОБУЖДЕНИЕ ГЕРОЕВ
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Марлена (1–7) • Синтия (15–21) • Анни (29–35)
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Окна по 7 дней, 10★ + 50 фрагментов (и путь без доната), почему нельзя делить универсалки на троих и разбор уровней 1–40!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenAwakening}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Гайд по пробуждению</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Era of Revival Season Guide Banner */}
        {onOpenEraRevival && (
          <div className="mt-4 p-3.5 sm:p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-2xs">
            <div className="flex items-start sm:items-center gap-3">
              <div className="p-2.5 rounded-xl bg-indigo-100 border border-indigo-200 text-indigo-700 flex-shrink-0">
                <Flame className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-[10px] font-mono font-extrabold uppercase px-2 py-0.5 rounded bg-indigo-100 text-indigo-900 border border-indigo-200">
                    СЕЗОН «ЭРА ВОЗРОЖДЕНИЯ»
                  </span>
                  <span className="text-xs font-bold text-slate-700">
                    Статуя Лорда • Пробуждение Марлены • UR-Клэр • Оружие Даскала
                  </span>
                </div>
                <p className="text-xs text-slate-700 mt-0.5">
                  Полный разбор двухмесячного сезона: какую ветку специализации выбрать («Умелец» или «Командир»), как получать фрагменты эксклюзивного оружия и пробуждения!
                </p>
              </div>
            </div>
            <button
              onClick={onOpenEraRevival}
              className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
            >
              <span>Гайд по Эре</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Allowed Actions */}
        <div className="mt-5">
          <div className="rounded-xl bg-slate-50 border border-emerald-200 p-4 shadow-2xs">
            <div className="flex items-center gap-2 mb-3">
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800">
                Что ДЕЛАТЬ сегодня (Тратить / Качать):
              </h4>
            </div>
            <ul className="space-y-2">
              {currentDay.allowedActions.map((action, i) => (
                <li
                  key={i}
                  className="text-xs sm:text-sm text-slate-700 flex items-start gap-2"
                >
                  <span className="text-emerald-600 font-bold mt-0.5">•</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Accumulation Mode Block */}
        {currentDay.accumulation && currentDay.accumulation.length > 0 && (
          <div className="mt-4 p-4 rounded-xl bg-amber-50/60 border border-amber-200 text-xs">
            <div className="font-bold text-amber-800 mb-2 flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-amber-600" />
              <span>Накопительный режим - Что мы копим сегодня:</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5 mt-1">
              {currentDay.accumulation.map((item, i) => (
                <div key={i} className="bg-white p-2.5 rounded-lg border border-amber-100 flex flex-col justify-between shadow-3xs">
                  <div>
                    <span className="font-semibold text-slate-800 block">{item.item}</span>
                    <span className="text-[11px] text-slate-600 mt-0.5 block">{item.description}</span>
                  </div>
                  <div className="mt-2.5 flex items-center gap-1 text-[10px] font-bold text-amber-800 bg-amber-100/60 px-2 py-0.5 rounded-md w-fit">
                    <span className="uppercase font-mono text-[9px] text-amber-900 opacity-80">Понадобится:</span>
                    <span>{item.targetDay}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Pro Tips / Tactical Guidance */}
        {currentDay.tips && currentDay.tips.length > 0 && (
          <div className="mt-5 rounded-xl bg-slate-50 border border-slate-200 p-4 shadow-2xs">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-1.5 mb-3">
              <Info className="w-4 h-4 text-amber-600" />
              Тактические советы на сегодня:
            </h4>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {currentDay.tips.map((tip, i) => (
                <li key={i} className="text-xs text-slate-700 leading-relaxed flex items-start gap-2 bg-white p-2.5 rounded-lg border border-slate-200">
                  <span className="text-amber-600 font-bold mt-0.5">•</span>
                  <span>{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Mandatory Tech Donation & Server Policy Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-sky-50 via-white to-amber-50 border border-sky-300 p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-2xs">
        <div className="flex items-start gap-3.5">
          <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200 mt-0.5 flex-shrink-0">
            <FlaskConical className="w-5 h-5 text-sky-600" />
          </div>
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold text-sky-950">ОБЯЗАТЕЛЬНЫЙ РЕГЛАМЕНТ</span>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 border border-rose-200 flex items-center gap-1">
                👍 Взнос строго по рекомендации
              </span>
            </div>
            <p className="text-xs text-slate-700 leading-relaxed max-w-3xl">
              Взносы в «Исследование альянса» делаем каждый день строго в технологию со значком «Палец вверх» 👍. 
              Грабим караваны только на чужих серверах с обязательной галочкой защиты! Сжигать соседей запрещено.
            </p>
          </div>
        </div>

        {onOpenRules && (
          <button
            onClick={onOpenRules}
            className="flex-shrink-0 px-4 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 cursor-pointer border border-sky-700 self-stretch sm:self-auto justify-center"
          >
            <span>Правила Альянса</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      {/* Demon Kings Full Guide Banner */}
      {onOpenDemonKings && (
        <div className="rounded-xl bg-gradient-to-r from-amber-50 via-white to-rose-50 border border-amber-300 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-amber-100 border border-amber-200 text-amber-700 flex-shrink-0">
              <Crown className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-extrabold text-amber-950">
                  Короли демонов: лучшие отряды и разгон урона
                </h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-amber-200/80 text-amber-950 border border-amber-300">
                  КОНТРФРАКЦИЯ +50% • БЕЗ ТАНКОВ
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Воин (бьём Рейнджерами), Рейнджер (Колдунами), Колдун (Воинами). Топ-пятёрки, замены (Белл / Билли), красные мечи +10%, фиол перчатки, эпиграфы Ворона и чек-лист из 13 пунктов!
              </p>
            </div>
          </div>
          <button
            onClick={onOpenDemonKings}
            className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Гайд: Короли демонов</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Cursed Potion Quick Tactical Banner */}
      {onOpenCursedPotion && (
        <div className="rounded-xl bg-gradient-to-r from-emerald-50 via-white to-purple-50 border border-emerald-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-emerald-100 border border-emerald-200 text-emerald-700 flex-shrink-0">
              <FlaskConical className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-extrabold text-emerald-950">
                  Ивент «Проклятое зелье»: тактика сбора и выживания
                </h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-200/80 text-emerald-900 border border-emerald-300">
                  БЕСПЛАТНОЕ ТП • КД 5 МИН
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Уровни 1–26 - скраю под щитом на аптечки, 27–28 - в центре на кости зверя. 1-й отряд полный, 2-й и 3-й по 1 синему герою! При атаке отзываем войска и делаем ТП!
              </p>
            </div>
          </div>
          <button
            onClick={onOpenCursedPotion}
            className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Гайд по Зелью</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Crystal Valley Guide Banner */}
      {onOpenCrystalValley && (
        <div className="rounded-xl bg-gradient-to-r from-sky-50 via-white to-indigo-50 border border-sky-200 p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-2xs">
          <div className="flex items-start sm:items-center gap-3">
            <div className="p-2.5 rounded-xl bg-sky-100 border border-sky-200 text-sky-700 flex-shrink-0">
              <Gem className="w-5 h-5 text-sky-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h4 className="text-sm font-extrabold text-sky-950">
                  Долина кристальных скоплений: маршрут на 350K–450K+ кристаллов
                </h4>
                <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-sky-200/80 text-sky-900 border border-sky-300">
                  30 МИН • АРМИЯ НЕ ТЕРЯЕТСЯ • 10–12 И 20–22 МИН
                </span>
              </div>
              <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
                Старт возле 2–3 крыс, навыки (Право → Право → Лево → Лево → Право/Лево), захват плитки раз в 60 сек (+5000), мгновенные кристаллы на 10–12 и 20–22 минутах, ТП (6 мин КД)!
              </p>
            </div>
          </div>
          <button
            onClick={onOpenCrystalValley}
            className="w-full sm:w-auto justify-center px-4 py-2.5 sm:py-2 rounded-xl bg-sky-600 hover:bg-sky-700 text-white text-xs font-bold transition-all shadow-xs flex items-center gap-1.5 flex-shrink-0 cursor-pointer"
          >
            <span>Гайд по Долине</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Strict Cheese Trap Rules Reminder */}
      <div className="rounded-xl bg-gradient-to-r from-amber-50 via-white to-orange-50 border border-amber-200 p-4 flex items-center justify-between gap-4 flex-wrap shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-100 border border-amber-200">
            <ShieldAlert className="w-5 h-5 text-amber-700" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-amber-950">
              Стратегия Сырной Ловушки
            </h4>
            <p className="text-xs text-slate-600">
              Перед началом события запускаем Боевое безумие на 15 мин (разведка на «бомжа»). Остановка сразу при получении всех личных наград!
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
