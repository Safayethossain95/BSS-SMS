import React, { useState, useMemo, useEffect } from 'react';
import {
  FolderPlus,
  Users,
  Plus,
  Trash2,
  Edit2,
  Check,
  Send,
  Layers,
  Sparkles,
  ChevronRight,
  ChevronDown,
  AlertCircle
} from 'lucide-react';
import type { ClassInfo, Student, CustomGroup, CustomGroupTarget, AppPage } from '../types';
import {
  resolveGroupCounts,
  resolveTargetCount,
  getCachedOrEstimatedGroupCount,
  getCachedOrEstimatedTargetCount,
  formatRecipientCounts,
  type RecipientCountBreakdown
} from '../utils/recipientCountResolver';

interface CustomGroupsPageProps {
  classes: ClassInfo[];
  students: Student[];
  customGroups: CustomGroup[];
  availableGroups?: string[];
  onCreateCustomGroup: (group: CustomGroup) => void;
  onUpdateCustomGroup: (group: CustomGroup) => void;
  onDeleteCustomGroup: (id: string) => void;
  onNavigate: (page: AppPage) => void;
}

export const CustomGroupsPage: React.FC<CustomGroupsPageProps> = ({
  classes,
  students,
  customGroups,
  availableGroups = [],
  onCreateCustomGroup,
  onUpdateCustomGroup,
  onDeleteCustomGroup,
  onNavigate,
}) => {
  const [editingGroupId, setEditingGroupId] = useState<string | null>(null);
  const [groupName, setGroupName] = useState('');
  const [selectedClassId, setSelectedClassId] = useState(classes[0]?.id || '');
  const [selectedSectionId, setSelectedSectionId] = useState(classes[0]?.sections[0]?.id || '');
  const [stagedTargets, setStagedTargets] = useState<CustomGroupTarget[]>([]);
  const [errorMessage, setErrorMessage] = useState('');

  // Target Source Mode: Class & Section OR Existing Group
  const [targetSourceType, setTargetSourceType] = useState<'class_section' | 'existing_group'>('class_section');
  const [selectedExistingGroup, setSelectedExistingGroup] = useState<string>('');

  const [quickAppendGroupId, setQuickAppendGroupId] = useState(customGroups[0]?.id || '');
  const [quickAppendSuccess, setQuickAppendSuccess] = useState(false);

  // Available server/system groups (excluding custom groups)
  const serverGroups = useMemo(() => {
    const customNames = new Set(customGroups.map((g) => g.name.toLowerCase()));
    return (availableGroups || []).filter((g) => !customNames.has(g.toLowerCase()));
  }, [availableGroups, customGroups]);

  const currentClass = classes.find((c) => c.id === selectedClassId);
  const sections = currentClass?.sections || [];

  const handleClassChange = (clsId: string) => {
    setSelectedClassId(clsId);
    const cls = classes.find((c) => c.id === clsId);
    if (cls && cls.sections.length > 0) {
      setSelectedSectionId(cls.sections[0].id);
    } else {
      setSelectedSectionId('');
    }
  };

  const [resolvedGroupCounts, setResolvedGroupCounts] = useState<Record<string, RecipientCountBreakdown>>({});
  const [resolvedTargetCounts, setResolvedTargetCounts] = useState<Record<string, RecipientCountBreakdown>>({});

  useEffect(() => {
    let isCancelled = false;

    const resolveAll = async () => {
      const gUpdates: Record<string, RecipientCountBreakdown> = {};
      const tUpdates: Record<string, RecipientCountBreakdown> = {};

      for (const group of customGroups) {
        const counts = await resolveGroupCounts(group.targets, students);
        if (isCancelled) return;
        gUpdates[group.id] = counts;

        for (const target of group.targets) {
          const tCount = await resolveTargetCount(target, students);
          if (isCancelled) return;
          const key = `${target.classId}_${target.sectionId || 'all'}_${target.className}`;
          tUpdates[key] = tCount;
        }
      }

      for (const target of stagedTargets) {
        const tCount = await resolveTargetCount(target, students);
        if (isCancelled) return;
        const key = `${target.classId}_${target.sectionId || 'all'}_${target.className}`;
        tUpdates[key] = tCount;
      }

      if (!isCancelled) {
        setResolvedGroupCounts((prev) => ({ ...prev, ...gUpdates }));
        setResolvedTargetCounts((prev) => ({ ...prev, ...tUpdates }));
      }
    };

    resolveAll();

    return () => {
      isCancelled = true;
    };
  }, [customGroups, stagedTargets, students]);

  const getGroupCounts = (group: CustomGroup): RecipientCountBreakdown => {
    return resolvedGroupCounts[group.id] || getCachedOrEstimatedGroupCount(group.targets, students);
  };

  const getStagedGroupCounts = (): RecipientCountBreakdown => {
    let studentsCount = 0;
    let teachersCount = 0;
    for (const target of stagedTargets) {
      const key = `${target.classId}_${target.sectionId || 'all'}_${target.className}`;
      const count = resolvedTargetCounts[key] || getCachedOrEstimatedTargetCount(target, students);
      studentsCount += count.students;
      teachersCount += count.teachers;
    }
    return {
      students: studentsCount,
      teachers: teachersCount,
      total: studentsCount + teachersCount,
    };
  };

  const getTargetCounts = (target: CustomGroupTarget): RecipientCountBreakdown => {
    const key = `${target.classId}_${target.sectionId || 'all'}_${target.className}`;
    return resolvedTargetCounts[key] || getCachedOrEstimatedTargetCount(target, students);
  };

  const handleStartCreateNew = () => {
    setEditingGroupId(null);
    setGroupName('');
    setStagedTargets([]);
    setErrorMessage('');
    setSelectedExistingGroup('');
  };

  const handleAddExistingGroupToStage = () => {
    if (!selectedExistingGroup) {
      setErrorMessage('Please select an existing group first.');
      return;
    }

    // Check if custom group (cg:id)
    if (selectedExistingGroup.startsWith('cg:')) {
      const cgId = selectedExistingGroup.replace('cg:', '');
      const grp = customGroups.find((g) => g.id === cgId);
      if (!grp) return;

      if (grp.targets.length === 0) {
        const newTarget: CustomGroupTarget = {
          classId: 'group',
          className: grp.name,
          sectionId: 'all',
          sectionName: 'Entire Group',
        };
        if (stagedTargets.some((t) => t.className.toLowerCase() === grp.name.toLowerCase())) {
          setErrorMessage(`"${grp.name}" is already included.`);
          return;
        }
        setStagedTargets((prev) => [...prev, newTarget]);
        setErrorMessage('');
        return;
      }

      let addedCount = 0;
      setStagedTargets((prev) => {
        const next = [...prev];
        grp.targets.forEach((t) => {
          const exists = next.some(
            (ex) =>
              ex.className.toLowerCase() === t.className.toLowerCase() &&
              ex.sectionName.toLowerCase() === t.sectionName.toLowerCase()
          );
          if (!exists) {
            next.push(t);
            addedCount++;
          }
        });
        return next;
      });

      if (addedCount === 0) {
        setErrorMessage(`All targets from "${grp.name}" are already included in this group.`);
      } else {
        setErrorMessage('');
      }
      return;
    }

    // System group (sys:name)
    const grpName = selectedExistingGroup.replace('sys:', '');
    const matchedClass = classes.find((c) => c.name.toLowerCase() === grpName.toLowerCase());

    let newTarget: CustomGroupTarget;
    if (matchedClass) {
      newTarget = {
        classId: matchedClass.id,
        className: matchedClass.name,
        sectionId: 'all',
        sectionName: 'All Sections',
      };
    } else {
      newTarget = {
        classId: 'group',
        className: grpName,
        sectionId: 'all',
        sectionName: 'Entire Group',
      };
    }

    const alreadyExists = stagedTargets.some(
      (t) =>
        t.className.toLowerCase() === newTarget.className.toLowerCase() &&
        t.sectionName.toLowerCase() === newTarget.sectionName.toLowerCase()
    );

    if (alreadyExists) {
      setErrorMessage(`"${newTarget.className} (${newTarget.sectionName})" is already included in this group.`);
      return;
    }

    setStagedTargets((prev) => [...prev, newTarget]);
    setErrorMessage('');
  };

  const handleAddTarget = () => {
    if (!selectedClassId) return;
    const cls = classes.find((c) => c.id === selectedClassId);
    if (!cls) return;

    let secName = 'All Sections';
    if (selectedSectionId) {
      const sec = cls.sections.find((s) => s.id === selectedSectionId);
      if (sec) secName = sec.name;
    }

    const isDuplicate = stagedTargets.some(
      (t) => t.classId === cls.id && t.sectionId === (selectedSectionId || 'all')
    );

    if (isDuplicate) {
      setErrorMessage(`Target "${cls.name} - ${secName}" is already in this group.`);
      return;
    }

    setErrorMessage('');
    setStagedTargets((prev) => [
      ...prev,
      {
        classId: cls.id,
        className: cls.name,
        sectionId: selectedSectionId || 'all',
        sectionName: secName,
      },
    ]);
  };

  const handleRemoveStagedTarget = (idx: number) => {
    setStagedTargets((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveGroup = (e: React.FormEvent) => {
    e.preventDefault();
    if (!groupName.trim()) {
      setErrorMessage('Please enter a group name.');
      return;
    }
    if (stagedTargets.length === 0) {
      setErrorMessage('Please add at least one Class / Section target.');
      return;
    }

    if (editingGroupId) {
      const updated: CustomGroup = {
        id: editingGroupId,
        name: groupName.trim(),
        targets: stagedTargets,
        createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      onUpdateCustomGroup(updated);
      setEditingGroupId(null);
    } else {
      const newGroup: CustomGroup = {
        id: `cg-${Date.now()}`,
        name: groupName.trim(),
        targets: stagedTargets,
        createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      };
      onCreateCustomGroup(newGroup);
    }

    setGroupName('');
    setStagedTargets([]);
    setErrorMessage('');
  };

  const handleStartEdit = (group: CustomGroup) => {
    setEditingGroupId(group.id);
    setGroupName(group.name);
    setStagedTargets([...group.targets]);
    setErrorMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setEditingGroupId(null);
    setGroupName('');
    setStagedTargets([]);
    setErrorMessage('');
  };

  const handleQuickAppend = () => {
    if (!quickAppendGroupId || !selectedClassId) return;
    const targetGroup = customGroups.find((g) => g.id === quickAppendGroupId);
    if (!targetGroup) return;

    const cls = classes.find((c) => c.id === selectedClassId);
    if (!cls) return;

    let secName = 'All Sections';
    if (selectedSectionId) {
      const sec = cls.sections.find((s) => s.id === selectedSectionId);
      if (sec) secName = sec.name;
    }

    const isDuplicate = targetGroup.targets.some(
      (t) => t.classId === cls.id && t.sectionId === (selectedSectionId || 'all')
    );

    if (isDuplicate) {
      setErrorMessage(`"${cls.name} - ${secName}" already belongs to "${targetGroup.name}".`);
      return;
    }

    const updatedTargets = [
      ...targetGroup.targets,
      {
        classId: cls.id,
        className: cls.name,
        sectionId: selectedSectionId || 'all',
        sectionName: secName,
      },
    ];

    onUpdateCustomGroup({
      ...targetGroup,
      targets: updatedTargets,
    });

    setErrorMessage('');
    setQuickAppendSuccess(true);
    setTimeout(() => setQuickAppendSuccess(false), 3000);
  };

  const filteredGroups = customGroups;

  return (
    <div className="space-y-4">
      {/* Page Head Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold font-serif text-ink tracking-tight mb-0.5">
            Custom Groups Manager
          </h1>
          <p className="text-xs sm:text-sm text-ink-muted">
            Create and organize multi-class target groups for instant multi-cohort SMS delivery.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onNavigate('delivery')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1b1e42] hover:bg-[#20224A]/90 dark:bg-accent dark:hover:bg-accent-hover text-white font-semibold text-xs transition cursor-pointer shadow-sm active:scale-[0.98]"
          >
            <Send className="w-3.5 h-3.5" />
            <span>Go to SMS Delivery</span>
          </button>
        </div>
      </div>

      {/* Main Grid: Create/Edit Form (Left) & Groups Directory (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">

        {/* Left Column: Form Card */}
        <div className="lg:col-span-5 space-y-4">
          <div className="card p-5! border border-gray-200 dark:border-zinc-800 bg-surface rounded-2xl shadow-card space-y-4">
            
            {/* Mode Switcher: Form New Group vs Update Existing Group */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-gray-200 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider text-ink-faint select-none">
                  Action:
                </span>
                <div className="inline-flex p-0.5 rounded-full bg-surface-2 border border-gray-200 dark:border-zinc-800 text-xs">
                  <button
                    type="button"
                    onClick={handleStartCreateNew}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                      !editingGroupId
                        ? 'bg-[#1b1e42] dark:bg-accent text-white shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    + Form New Group
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (customGroups.length > 0) {
                        handleStartEdit(customGroups[0]);
                      } else {
                        setErrorMessage('No existing custom groups found to update. Form a new group first.');
                      }
                    }}
                    disabled={customGroups.length === 0}
                    className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      editingGroupId
                        ? 'bg-[#1b1e42] dark:bg-accent text-white shadow-2xs'
                        : 'text-ink-muted hover:text-ink'
                    }`}
                  >
                    Update Existing Group
                  </button>
                </div>
              </div>

              {/* Existing Group Dropdown when in Update mode */}
              {editingGroupId && (
                <div className="flex items-center gap-1.5">
                  <label htmlFor="page-select-group-to-update" className="text-[11px] text-ink-muted font-medium whitespace-nowrap">
                    Select:
                  </label>
                  <div className="relative">
                    <select
                      id="page-select-group-to-update"
                      value={editingGroupId}
                      onChange={(e) => {
                        const grp = customGroups.find((g) => g.id === e.target.value);
                        if (grp) handleStartEdit(grp);
                      }}
                      className="bg-surface border border-gray-200 dark:border-zinc-800 rounded-xl pl-3 pr-7 py-1 text-xs text-ink font-semibold outline-none appearance-none cursor-pointer shadow-2xs"
                    >
                      {customGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name} ({g.targets.length} targets)
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3 h-3 absolute right-2 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                  </div>
                </div>
              )}
            </div>

            <div className="card-head mb-1!">
              <h3 className="text-sm font-semibold text-ink flex items-center gap-2">
                <span className="icon-chip bg-surface-2 text-[#1b1e42] dark:text-accent">
                  <FolderPlus className="w-4 h-4" />
                </span>
                <span>{editingGroupId ? 'Edit Custom Group' : 'Create Custom Group'}</span>
              </h3>
              {editingGroupId && (
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  className="text-xs text-ink-muted hover:text-ink font-medium"
                >
                  Cancel Edit
                </button>
              )}
            </div>

            {errorMessage && (
              <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleSaveGroup} className="space-y-3.5">
              <div>
                <label className="text-[11px] font-bold uppercase tracking-wider text-ink-faint mb-1.5 select-none block">
                  Group Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="e.g. Science Fair Attendees, Senior Prefects"
                  className="w-full bg-surface-2 border border-gray-200 dark:border-zinc-800 focus:border-[#1b1e42] dark:focus:border-accent text-ink rounded-xl px-3.5 py-2.5 text-xs sm:text-sm font-medium outline-none transition-colors"
                />
              </div>

              {/* Target Picker: Class & Section OR Existing Group */}
              <div className="p-3.5 bg-surface-2/60 rounded-xl border border-gray-200 dark:border-zinc-800 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-ink block">
                    Add Targets to Group:
                  </span>

                  {/* Dropdown / Segmented Toggle: Class & Section OR Existing Group */}
                  <div className="inline-flex p-0.5 rounded-full bg-surface border border-gray-200 dark:border-zinc-800 text-xs">
                    <button
                      type="button"
                      onClick={() => setTargetSourceType('class_section')}
                      className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                        targetSourceType === 'class_section'
                          ? 'bg-surface-2 text-ink shadow-2xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Class &amp; Section
                    </button>
                    <button
                      type="button"
                      onClick={() => setTargetSourceType('existing_group')}
                      className={`px-3 py-1 rounded-full font-semibold transition cursor-pointer ${
                        targetSourceType === 'existing_group'
                          ? 'bg-surface-2 text-ink shadow-2xs'
                          : 'text-ink-muted hover:text-ink'
                      }`}
                    >
                      Existing Group
                    </button>
                  </div>
                </div>

                {/* Mode A: Class & Section */}
                {targetSourceType === 'class_section' ? (
                  <>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label className="text-[10px] font-bold uppercase text-ink-faint mb-1 block">Class</label>
                        <div className="relative">
                          <select
                            value={selectedClassId}
                            onChange={(e) => handleClassChange(e.target.value)}
                            className="w-full bg-surface border border-gray-200 dark:border-zinc-800 text-ink rounded-xl pl-3 pr-7 py-2 text-xs font-medium outline-none appearance-none cursor-pointer"
                          >
                            {classes.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                        </div>
                      </div>
                      <div>
                        <label className="text-[10px] font-bold uppercase text-ink-faint mb-1 block">Section</label>
                        <div className="relative">
                          <select
                            value={selectedSectionId}
                            onChange={(e) => setSelectedSectionId(e.target.value)}
                            className="w-full bg-surface border border-gray-200 dark:border-zinc-800 text-ink rounded-xl pl-3 pr-7 py-2 text-xs font-medium outline-none appearance-none cursor-pointer"
                          >
                            <option value="">All Sections</option>
                            {sections.map((s) => (
                              <option key={s.id} value={s.id}>
                                {s.name}
                              </option>
                            ))}
                          </select>
                          <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleAddTarget}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-surface hover:bg-surface-2 text-ink font-semibold text-xs rounded-xl border border-gray-200 dark:border-zinc-800 transition cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Target to Staged List</span>
                    </button>
                  </>
                ) : (
                  /* Mode B: Existing Group Dropdown */
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold uppercase text-ink-faint mb-1 block">
                      Select Existing Group
                    </label>
                    <div className="relative">
                      <select
                        value={selectedExistingGroup}
                        onChange={(e) => setSelectedExistingGroup(e.target.value)}
                        className="w-full bg-surface border border-gray-200 dark:border-zinc-800 text-ink rounded-xl pl-3 pr-7 py-2 text-xs font-medium outline-none appearance-none cursor-pointer"
                      >
                        <option value="">-- Select Existing Group to Add --</option>
                        {customGroups.length > 0 && (
                          <optgroup label="Custom Groups">
                            {customGroups
                              .filter((g) => g.id !== editingGroupId)
                              .map((g) => (
                                <option key={g.id} value={`cg:${g.id}`}>
                                  {g.name} ({g.targets.length} targets)
                                </option>
                              ))}
                          </optgroup>
                        )}
                        {serverGroups.length > 0 && (
                          <optgroup label="System / Available Groups">
                            {serverGroups.map((sg) => (
                              <option key={sg} value={`sys:${sg}`}>
                                {sg}
                              </option>
                            ))}
                          </optgroup>
                        )}
                      </select>
                      <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                    </div>

                    <button
                      type="button"
                      onClick={handleAddExistingGroupToStage}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-[#1b1e42] hover:bg-[#20224A]/90 dark:bg-accent dark:hover:bg-accent-hover text-white font-semibold text-xs rounded-xl transition cursor-pointer shadow-2xs"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Group Targets to Staged List</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Staged Targets List */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-ink-faint select-none block">
                    Staged Targets ({stagedTargets.length})
                  </label>
                  {stagedTargets.length > 0 && (
                    <span className="text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      Total: {formatRecipientCounts(getStagedGroupCounts())}
                    </span>
                  )}
                </div>

                {stagedTargets.length === 0 ? (
                  <div className="p-4 bg-surface-2/40 border border-dashed border-gray-200 dark:border-zinc-800 rounded-xl text-center text-xs text-ink-muted italic">
                    No targets staged yet. Select Class &amp; Section or an Existing Group above and click &quot;Add Target&quot;.
                  </div>
                ) : (
                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                    {stagedTargets.map((target, idx) => {
                      const countBreakdown = getTargetCounts(target);
                      return (
                        <div
                          key={`${target.classId}-${target.sectionId}-${idx}`}
                          className="flex items-center justify-between p-2 rounded-xl bg-surface border border-gray-200 dark:border-zinc-800 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="font-semibold text-ink">{target.className}</span>
                            <span className="text-ink-faint">&bull;</span>
                            <span className="text-ink-muted">
                              {target.sectionName === 'Entire Group' ? 'Entire Group' : target.sectionName}
                            </span>
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-surface-2 text-ink-muted font-medium">
                              {formatRecipientCounts(countBreakdown)}
                            </span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveStagedTarget(idx)}
                            className="p-1 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded transition cursor-pointer"
                            title="Remove target"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1b1e42] hover:bg-[#20224A]/90 dark:bg-accent dark:hover:bg-accent-hover text-white font-semibold text-xs sm:text-sm shadow-sm active:scale-[0.98] transition cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>{editingGroupId ? 'Update Group' : 'Save Custom Group'}</span>
              </button>
            </form>
          </div>

          {/* Quick Append Tool Card */}
          {customGroups.length > 0 && (
            <div className="card p-4! border border-gray-200 dark:border-zinc-800 bg-surface rounded-2xl shadow-card space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Sparkles className="w-4 h-4 text-amber-500" />
                <span>Quick Append to Existing Group</span>
              </div>
              <div className="space-y-2 text-xs">
                <div>
                  <label className="text-[10px] uppercase font-bold text-ink-faint mb-1 block">Target Custom Group</label>
                  <div className="relative">
                    <select
                      value={quickAppendGroupId}
                      onChange={(e) => setQuickAppendGroupId(e.target.value)}
                      className="w-full bg-surface-2 border border-gray-200 dark:border-zinc-800 text-ink rounded-xl pl-3 pr-7 py-1.5 text-xs font-medium outline-none appearance-none cursor-pointer"
                    >
                      {customGroups.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.name}
                        </option>
                      ))}
                    </select>
                    <ChevronDown className="w-3.5 h-3.5 absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-muted pointer-events-none" />
                  </div>
                </div>
                <button
                  type="button"
                  onClick={handleQuickAppend}
                  className="w-full py-2 px-3 rounded-full bg-surface-2 hover:bg-surface-3 text-ink font-semibold text-xs border border-gray-200 dark:border-zinc-800 transition shadow-2xs cursor-pointer active:scale-95"
                >
                  Append Current Selection ({currentClass?.name || 'Class'})
                </button>
                {quickAppendSuccess && (
                  <span className="text-[11px] text-emerald-600 font-semibold block text-center">
                    Added successfully to group!
                  </span>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Groups Directory */}
        <div className="lg:col-span-7 space-y-4">
          <div className="card p-5! border border-gray-200 dark:border-zinc-800 bg-surface rounded-2xl shadow-card space-y-4">
            <div className="flex items-center gap-2">
              <span className="icon-chip bg-surface-2 text-[#1b1e42] dark:text-accent">
                <Layers className="w-4 h-4" />
              </span>
              <div>
                <h3 className="text-sm font-semibold text-ink">Active Custom Groups</h3>
                <span className="text-xs text-ink-muted">
                  {customGroups.length} configured target group{customGroups.length === 1 ? '' : 's'}
                </span>
              </div>
            </div>

            {filteredGroups.length === 0 ? (
              <div className="p-8 bg-surface-2/30 border border-dashed border-gray-200 dark:border-zinc-800 rounded-2xl text-center text-xs text-ink-muted space-y-2">
                <FolderPlus className="w-8 h-8 text-ink-faint mx-auto opacity-50" />
                <p className="font-semibold text-ink">No Custom Groups Found</p>
                <p className="text-[11px] text-ink-faint max-w-sm mx-auto">
                  Create your first custom group using the form to start dispatching targeted cohort broadcasts.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {filteredGroups.map((group) => {
                  const groupCounts = getGroupCounts(group);
                  const isEditing = editingGroupId === group.id;

                  return (
                    <div
                      key={group.id}
                      className={`p-4 rounded-2xl border transition-all ${isEditing
                          ? 'border-[#1b1e42] dark:border-accent bg-surface-2/60 shadow-sm'
                          : 'border-gray-200 dark:border-zinc-800 bg-surface hover:border-gray-300 dark:hover:border-zinc-700 shadow-2xs'
                        }`}
                    >
                      <div className="flex items-start justify-between gap-3 mb-2.5">
                        <div>
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-bold text-ink">{group.name}</h4>
                            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-surface-2 text-ink-muted border border-gray-200 dark:border-zinc-800">
                              {group.createdAt}
                            </span>
                          </div>
                          <span className="text-xs text-ink-muted mt-0.5 block">
                            {group.targets.length} target component{group.targets.length === 1 ? '' : 's'}
                          </span>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(group)}
                            className="p-1.5 text-ink-muted hover:text-ink hover:bg-surface-2 rounded-lg transition cursor-pointer"
                            title="Edit group"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteCustomGroup(group.id)}
                            className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 rounded-lg transition cursor-pointer"
                            title="Delete group"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Target Chips */}
                      <div className="flex flex-wrap gap-1.5 mb-3">
                        {group.targets.map((tgt, i) => (
                          <span
                            key={i}
                            className="text-[11px] px-2.5 py-1 rounded-full bg-surface-2 text-ink border border-gray-200 dark:border-zinc-800 font-medium flex items-center gap-1"
                          >
                            <span className="font-semibold">{tgt.className}</span>
                            <span className="text-ink-faint">&bull;</span>
                            <span className="text-ink-muted">{tgt.sectionName}</span>
                          </span>
                        ))}
                      </div>

                      {/* Footer Info & Shift CTA */}
                      <div className="pt-2.5 border-t border-gray-200 dark:border-zinc-800 flex items-center justify-between text-xs">
                        <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-semibold text-xs flex-wrap">
                          <Users className="w-3.5 h-3.5 shrink-0" />
                          <span>{formatRecipientCounts(groupCounts, 'in group')}</span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onNavigate('delivery')}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#1b1e42] dark:text-accent hover:underline cursor-pointer"
                        >
                          <span>Select in SMS Delivery</span>
                          <ChevronRight className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};

