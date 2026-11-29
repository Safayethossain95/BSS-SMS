import React, { useState, useEffect, useRef } from 'react';
import { ChevronDown, Users, Check, SendHorizontal, RotateCcw } from 'lucide-react';
import type { ClassInfo, SectionInfo } from '../types';

interface FilterSectionProps {
  classes: ClassInfo[];
  selectedClassId: string;
  selectedSectionId: string;
  onClassChange: (classId: string) => void;
  onSectionChange: (sectionId: string) => void;
  onLoadStudents: () => void;
  alertSentToText: string;
  onAlertSentToChange: (value: string) => void;
  onResetAlertSentTo?: () => void;
  isAlertSentToCustom?: boolean;
  totalLoadedStudents: number;
  isLoading: boolean;
}

export const FilterSection: React.FC<FilterSectionProps> = ({
  classes,
  selectedClassId,
  selectedSectionId,
  onClassChange,
  onSectionChange,
  onLoadStudents,
  alertSentToText,
  onAlertSentToChange,
  onResetAlertSentTo,
  isAlertSentToCustom = false,
  totalLoadedStudents,
  isLoading,
}) => {
  const currentClass = classes.find((c) => c.id === selectedClassId);
  const sections: SectionInfo[] = currentClass ? currentClass.sections : [];
  const currentSection = sections.find((s) => s.id === selectedSectionId);

  const [isClassOpen, setIsClassOpen] = useState(false);
  const [isSectionOpen, setIsSectionOpen] = useState(false);

  const classDropdownRef = useRef<HTMLDivElement>(null);
  const sectionDropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on click outside or Escape key
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (classDropdownRef.current && !classDropdownRef.current.contains(e.target as Node)) {
        setIsClassOpen(false);
      }
      if (sectionDropdownRef.current && !sectionDropdownRef.current.contains(e.target as Node)) {
        setIsSectionOpen(false);
      }
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsClassOpen(false);
        setIsSectionOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="card p-3.5! sm:p-5! border border-gray-200 dark:border-zinc-800 bg-surface rounded-2xl shadow-card transition-colors relative z-20">
      <div className="flex flex-col xl:flex-row xl:items-end justify-between gap-3.5 sm:gap-4">

        {/* Row 1 on smaller displays: Class, Section, and Load together */}
        <div className="flex items-end gap-2 sm:gap-3 w-full xl:w-auto xl:flex-1 min-w-0">

          {/* Class Field with 260px fixed height scrollable dropdown */}
          <div ref={classDropdownRef} className="flex flex-col flex-1 xl:flex-initial xl:w-48 min-w-0 relative">
            <label
              htmlFor="class-select"
              className="text-[11px] font-bold uppercase tracking-wider text-ink-faint mb-1.5 select-none"
            >
              Class
            </label>
            <div className="relative w-full">
              <button
                id="class-select"
                type="button"
                onClick={() => {
                  setIsClassOpen(!isClassOpen);
                  setIsSectionOpen(false);
                }}
                className={`w-full bg-surface-2 border text-ink text-xs sm:text-sm font-medium rounded-full px-3 sm:px-4 py-2 outline-none flex items-center justify-between cursor-pointer transition-colors shadow-2xs select-none ${
                  isClassOpen
                    ? 'border-[#1b1e42] dark:border-accent ring-1 ring-[#1b1e42]/20 dark:ring-accent/20'
                    : 'border-gray-200 dark:border-zinc-800 hover:border-gray-300 dark:hover:border-zinc-700'
                }`}
                aria-haspopup="listbox"
                aria-expanded={isClassOpen}
              >
                <span className={currentClass ? 'text-ink font-semibold truncate' : 'text-ink-muted truncate'}>
                  {currentClass ? currentClass.name : 'Select Class'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-ink-muted transition-transform duration-200 shrink-0 ml-1.5 sm:ml-2 ${
                    isClassOpen ? 'rotate-180 text-ink' : ''
                  }`}
                />
              </button>

              {/* 260px fixed height scrollable dropdown menu */}
              {isClassOpen && (
                <div
                  role="listbox"
                  className="absolute top-full left-0 w-full min-w-[170px] sm:min-w-full mt-1.5 h-[260px] bg-surface border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-1.5 overflow-y-auto space-y-0.5 z-50 group-shifter-box"
                >
                  {classes.length === 0 ? (
                    <div className="text-xs text-ink-muted text-center py-10 italic">
                      No classes available
                    </div>
                  ) : (
                    classes.map((c) => {
                      const isSelected = c.id === selectedClassId;
                      return (
                        <div
                          key={c.id}
                          role="option"
                          aria-selected={isSelected}
                          onClick={() => {
                            onClassChange(c.id);
                            setIsClassOpen(false);
                          }}
                          className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors select-none flex items-center justify-between ${
                            isSelected
                              ? 'bg-[#1b1e42] dark:bg-accent text-white font-semibold shadow-2xs'
                              : 'text-ink hover:bg-surface-2'
                          }`}
                        >
                          <span className="truncate">{c.name}</span>
                          {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-2" />}
                        </div>
                      );
                    })
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Section Field with scrollable dropdown */}
          <div ref={sectionDropdownRef} className="flex flex-col flex-1 xl:flex-initial xl:w-44 min-w-0 relative">
            <label
              htmlFor="section-select"
              className="text-[11px] font-bold uppercase tracking-wider text-ink-faint mb-1.5 select-none"
            >
              Section
            </label>
            <div className="relative w-full">
              <button
                id="section-select"
                type="button"
                disabled={!selectedClassId || sections.length === 0}
                onClick={() => {
                  if (!selectedClassId || sections.length === 0) return;
                  setIsSectionOpen(!isSectionOpen);
                  setIsClassOpen(false);
                }}
                className={`w-full bg-surface-2 border text-ink text-xs sm:text-sm font-medium rounded-full px-3 sm:px-4 py-2 outline-none flex items-center justify-between cursor-pointer transition-colors shadow-2xs select-none disabled:opacity-50 disabled:cursor-not-allowed ${
                  isSectionOpen
                    ? 'border-[#1b1e42] dark:border-accent ring-1 ring-[#1b1e42]/20 dark:ring-accent/20'
                    : 'border-gray-200 dark:border-zinc-800 hover:border-gray-300 dark:hover:border-zinc-700'
                }`}
                aria-haspopup="listbox"
                aria-expanded={isSectionOpen}
              >
                <span className={currentSection ? 'text-ink font-semibold truncate' : 'text-ink-muted truncate'}>
                  {currentSection ? currentSection.name : 'All Sections'}
                </span>
                <ChevronDown
                  className={`w-3.5 h-3.5 sm:w-4 sm:h-4 text-ink-muted transition-transform duration-200 shrink-0 ml-1.5 sm:ml-2 ${
                    isSectionOpen ? 'rotate-180 text-ink' : ''
                  }`}
                />
              </button>

              {/* Scrollable dropdown menu for sections */}
              {isSectionOpen && (
                <div
                  role="listbox"
                  className="absolute top-full left-0 max-sm:right-0 w-full min-w-[170px] sm:min-w-full mt-1.5 max-h-[260px] bg-surface border border-gray-200 dark:border-zinc-800 rounded-2xl shadow-xl p-1.5 overflow-y-auto space-y-0.5 z-50 group-shifter-box"
                >
                  <div
                    role="option"
                    aria-selected={!selectedSectionId}
                    onClick={() => {
                      onSectionChange('');
                      setIsSectionOpen(false);
                    }}
                    className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors select-none flex items-center justify-between ${
                      !selectedSectionId
                        ? 'bg-[#1b1e42] dark:bg-accent text-white font-semibold shadow-2xs'
                        : 'text-ink hover:bg-surface-2'
                    }`}
                  >
                    <span className="truncate">All Sections</span>
                    {!selectedSectionId && <Check className="w-3.5 h-3.5 shrink-0 ml-2" />}
                  </div>

                  {sections.map((s) => {
                    const isSelected = s.id === selectedSectionId;
                    return (
                      <div
                        key={s.id}
                        role="option"
                        aria-selected={isSelected}
                        onClick={() => {
                          onSectionChange(s.id);
                          setIsSectionOpen(false);
                        }}
                        className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-medium cursor-pointer transition-colors select-none flex items-center justify-between ${
                          isSelected
                            ? 'bg-[#1b1e42] dark:bg-accent text-white font-semibold shadow-2xs'
                            : 'text-ink hover:bg-surface-2'
                        }`}
                      >
                        <span className="truncate">{s.name}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 shrink-0 ml-2" />}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Load Students Button */}
          <button
            type="button"
            onClick={onLoadStudents}
            disabled={isLoading || !selectedClassId}
            className="inline-flex items-center justify-center gap-1.5 px-3.5 sm:px-5 py-2 bg-[#1b1e42] hover:bg-[#20224A]/90 dark:bg-accent dark:hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm rounded-full shadow-sm active:scale-[0.98] transition-all cursor-pointer disabled:opacity-50 whitespace-nowrap select-none shrink-0"
            title="Load matching students from dropdown"
          >
            {isLoading ? (
              <div className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <Users className="w-3.5 h-3.5" />
            )}
            <span>Load</span>
          </button>

        </div>

        {/* Row 2 on smaller displays / Right side on desktop: Alert Sent To Field */}
        <div className="flex flex-col w-full xl:w-auto xl:flex-1 xl:max-w-md">
          <div className="flex items-center justify-between mb-1.5">
            <label
              htmlFor="alert-sent-to-input"
              className="text-[11px] font-bold uppercase tracking-wider text-ink-faint select-none flex items-center gap-1.5"
            >
              <SendHorizontal className="w-3.5 h-3.5 text-[#1b1e42] dark:text-accent" />
              <span>Alert Sent To</span>
              {totalLoadedStudents > 0 && (
                <span className="text-[10px] font-normal text-ink-muted">
                  ({totalLoadedStudents} students)
                </span>
              )}
            </label>
            {isAlertSentToCustom && onResetAlertSentTo && (
              <button
                type="button"
                onClick={onResetAlertSentTo}
                className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#1b1e42] dark:text-accent hover:underline cursor-pointer"
                title="Reset to automatically synced destination group names"
              >
                <RotateCcw className="w-2.5 h-2.5" />
                <span>Reset to Auto</span>
              </button>
            )}
          </div>
          <div className="relative">
            <input
              id="alert-sent-to-input"
              type="text"
              value={alertSentToText}
              onChange={(e) => onAlertSentToChange(e.target.value)}
              placeholder="e.g. Starter - Diamond 1, ALL STUDENT SEND SMS"
              className="w-full bg-surface-2 border border-gray-200 dark:border-zinc-800 focus:border-[#1b1e42] dark:focus:border-accent text-ink text-xs sm:text-sm font-medium rounded-full px-4 py-2 outline-none transition-colors truncate shadow-2xs"
              title="Alert recipient summary / title saved into MESSAGE_ALERT_MASTER"
            />
          </div>
        </div>

      </div>
    </div>
  );
};
