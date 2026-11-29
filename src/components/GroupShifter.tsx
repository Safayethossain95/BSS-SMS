import React, { useState } from 'react';
import {
  ChevronRight,
  ChevronsRight,
  ChevronLeft,
  ChevronsLeft,
  ChevronDown,
  ChevronsDown,
  ChevronUp,
  ChevronsUp,
  Users,
  FolderPlus,
  ListX,
  RefreshCw
} from 'lucide-react';

interface GroupShifterProps {
  availableGroups: string[];
  destinationGroups: string[];
  onTransferToDestination: (group: string) => void;
  onTransferToAvailable: (group: string) => void;
  onTransferAllToDestination: () => void;
  onTransferAllToAvailable: () => void;
  onRefreshDestination: () => void;
  onReloadAvailableGroups?: () => void;
  onOpenCustomGroupModal?: () => void;
}

export const GroupShifter: React.FC<GroupShifterProps> = ({
  availableGroups,
  destinationGroups,
  onTransferToDestination,
  onTransferToAvailable,
  onTransferAllToDestination,
  onTransferAllToAvailable,
  onRefreshDestination,
  onReloadAvailableGroups,
  onOpenCustomGroupModal,
}) => {
  const [selectedAvailable, setSelectedAvailable] = useState<string>('');
  const [selectedDestination, setSelectedDestination] = useState<string>('');
  const [isReloading, setIsReloading] = useState<boolean>(false);

  const handleShiftOneRight = () => {
    if (selectedAvailable) {
      onTransferToDestination(selectedAvailable);
      setSelectedAvailable('');
    } else if (availableGroups.length > 0) {
      onTransferToDestination(availableGroups[0]);
    }
  };

  const handleShiftOneLeft = () => {
    if (selectedDestination) {
      onTransferToAvailable(selectedDestination);
      setSelectedDestination('');
    } else if (destinationGroups.length > 0) {
      onTransferToAvailable(destinationGroups[0]);
    }
  };

  const handleReloadServerGroups = async () => {
    if (!onReloadAvailableGroups) return;
    setIsReloading(true);
    try {
      await onReloadAvailableGroups();
    } finally {
      setTimeout(() => setIsReloading(false), 500);
    }
  };

  return (
    <div className="card p-5! border border-gray-200 dark:border-zinc-800 bg-surface rounded-2xl shadow-card h-full flex flex-col justify-between min-w-83.5">

      {/* Card Header */}
      <div className="card-head mb-3!">
        <h3 className="text-xs sm:text-sm font-semibold text-ink flex items-center gap-2 whitespace-nowrap">
          <span className="icon-chip bg-surface-2 text-[#1b1e42] dark:text-accent">
            <Users className="w-4 h-4" />
          </span>
          Target Groups
        </h3>
        <div className="flex items-center gap-1.5">
          {onReloadAvailableGroups && (
            <button
              type="button"
              onClick={handleReloadServerGroups}
              disabled={isReloading}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-surface-2 hover:bg-surface text-ink-muted hover:text-ink border border-gray-200 dark:border-zinc-800 transition shadow-2xs cursor-pointer disabled:opacity-50"
              title="Reload groups from database"
            >
              <RefreshCw className={`w-3 h-3 ${isReloading ? 'animate-spin' : ''}`} />
              <span className="hidden sm:inline">Reload</span>
            </button>
          )}
          {onOpenCustomGroupModal && (
            <button
              type="button"
              onClick={onOpenCustomGroupModal}
              className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold bg-surface-2 hover:bg-surface text-[#1b1e42] dark:text-accent border border-gray-200 dark:border-zinc-800 transition shadow-2xs cursor-pointer"
              title="Create or manage custom groups"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>+ Custom</span>
            </button>
          )}
        </div>
      </div>

      {/* Lists & Shift Controls (1 column on mobile, 11-col grid on sm+) */}
      <div className="flex flex-col sm:grid sm:grid-cols-11 gap-2.5 sm:gap-2 items-center flex-1 my-1 w-full">

        {/* Available Group */}
        <div className="w-full sm:col-span-5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-ink-faint select-none block">
              Available Group
            </label>
            <span className="text-[10px] text-ink-muted font-mono">
              ({availableGroups.length})
            </span>
          </div>
          <div className="h-32.5 sm:h-35 bg-surface-2 border border-gray-200 dark:border-zinc-800 rounded-xl p-1.5 pr-2.5 overflow-hidden">
            <div className="group-shifter-box h-full overflow-y-auto space-y-1 pr-1">
              {availableGroups.length === 0 ? (
                <div className="text-xs text-ink-faint text-center py-10 sm:py-12 italic">
                  All shifted
                </div>
              ) : (
                availableGroups.map((group) => (
                  <div
                    key={group}
                    onClick={() => setSelectedAvailable(group)}
                    onDoubleClick={() => {
                      onTransferToDestination(group);
                      setSelectedAvailable('');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition select-none truncate ${
                      selectedAvailable === group
                        ? 'bg-[#1b1e42] dark:bg-accent text-white font-semibold shadow-xs'
                        : 'text-ink hover:bg-surface'
                    }`}
                    title={`${group} (Double-click to shift)`}
                  >
                    {group}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Center buttons: horizontal row on mobile, vertical stack on sm+ */}
        <div className="w-full sm:w-auto sm:col-span-1 flex flex-row sm:flex-col items-center justify-center gap-2 sm:gap-1.5 py-1.5 sm:py-0 sm:pt-5">
          {/* Shift one */}
          <button
            type="button"
            onClick={handleShiftOneRight}
            disabled={availableGroups.length === 0}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs cursor-pointer transition touch-manipulation"
            title="Shift selected"
          >
            <ChevronDown className="w-3.5 h-3.5 sm:hidden" />
            <ChevronRight className="w-3.5 h-3.5 hidden sm:block" />
          </button>

          {/* Shift all */}
          <button
            type="button"
            onClick={onTransferAllToDestination}
            disabled={availableGroups.length === 0}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs cursor-pointer transition touch-manipulation"
            title="Shift all"
          >
            <ChevronsDown className="w-3.5 h-3.5 sm:hidden" />
            <ChevronsRight className="w-3.5 h-3.5 hidden sm:block" />
          </button>

          {/* Return one */}
          <button
            type="button"
            onClick={handleShiftOneLeft}
            disabled={destinationGroups.length === 0}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs cursor-pointer transition touch-manipulation"
            title="Return selected"
          >
            <ChevronUp className="w-3.5 h-3.5 sm:hidden" />
            <ChevronLeft className="w-3.5 h-3.5 hidden sm:block" />
          </button>

          {/* Return all */}
          <button
            type="button"
            onClick={onTransferAllToAvailable}
            disabled={destinationGroups.length === 0}
            className="w-8 h-8 sm:w-7 sm:h-7 rounded-full border border-gray-200 dark:border-zinc-800 bg-surface hover:bg-surface-2 flex items-center justify-center text-ink-muted hover:text-ink disabled:opacity-30 disabled:cursor-not-allowed shadow-2xs cursor-pointer transition touch-manipulation"
            title="Return all"
          >
            <ChevronsUp className="w-3.5 h-3.5 sm:hidden" />
            <ChevronsLeft className="w-3.5 h-3.5 hidden sm:block" />
          </button>
        </div>

        {/* Destination Group */}
        <div className="w-full sm:col-span-5 flex flex-col h-full">
          <div className="flex items-center justify-between mb-1.5">
            <label className="text-[11px] font-bold uppercase tracking-wider text-ink-faint select-none block">
              Destination Group
            </label>
            {/* Dedicated Destination Group Clear All Button */}
            <button
              type="button"
              onClick={onRefreshDestination}
              disabled={destinationGroups.length === 0}
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-rose-500 hover:text-rose-600 disabled:opacity-30 disabled:cursor-not-allowed transition cursor-pointer"
              title="Clear all destination groups"
              aria-label="Clear all destination groups"
            >
              <ListX className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-32.5 sm:h-35 bg-surface-2 border border-gray-200 dark:border-zinc-800 rounded-xl p-1.5 pr-2.5 overflow-hidden">
            <div className="group-shifter-box h-full overflow-y-auto space-y-1 pr-1">
              {destinationGroups.length === 0 ? (
                <div className="text-xs text-ink-faint text-center py-10 sm:py-12 italic">
                  None selected
                </div>
              ) : (
                destinationGroups.map((group) => (
                  <div
                    key={group}
                    onClick={() => setSelectedDestination(group)}
                    onDoubleClick={() => {
                      onTransferToAvailable(group);
                      setSelectedDestination('');
                    }}
                    className={`px-2.5 py-1.5 rounded-lg text-xs font-medium cursor-pointer transition select-none truncate ${
                      selectedDestination === group
                        ? 'bg-[#1b1e42] dark:bg-accent text-white font-semibold shadow-xs'
                        : 'text-ink hover:bg-surface'
                    }`}
                    title={`${group} (Double-click to remove)`}
                  >
                    &bull; {group}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>

      {/* Footer hint */}
      <div className="pt-2 border-t border-gray-200 dark:border-zinc-800 mt-2 flex items-center justify-between text-[11px] text-ink-muted">
        <span>Double-click item to shift instantly</span>
        <span className="font-semibold text-ink">{destinationGroups.length} active target{destinationGroups.length === 1 ? '' : 's'}</span>
      </div>

    </div>
  );
};
