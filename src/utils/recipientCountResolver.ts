import { studentService } from '../services/studentService';
import { groupService } from '../services/groupService';
import type { CustomGroupTarget, Student } from '../types';

export interface RecipientCountBreakdown {
  students: number;
  teachers: number;
  total: number;
}

// Global in-memory cache so once resolved, counts are instant across modal and page
const targetCountCache = new Map<string, RecipientCountBreakdown>();

export function isTeacherOrEmployee(name: string): boolean {
  if (!name) return false;
  return /(teacher|emp|staff|faculty|employee|hr|management|account)/i.test(name);
}

export function getTargetCacheKey(target: CustomGroupTarget): string {
  if (target.classId === 'group') {
    return `group:${target.className.trim().toLowerCase()}`;
  }
  return `class:${target.classId.trim()}:${(target.sectionId || 'all').trim().toLowerCase()}`;
}

export function getCachedOrEstimatedTargetCount(
  target: CustomGroupTarget,
  fallbackStudents: Student[] = []
): RecipientCountBreakdown {
  const key = getTargetCacheKey(target);
  if (targetCountCache.has(key)) {
    return targetCountCache.get(key)!;
  }

  const isEmp =
    isTeacherOrEmployee(target.className) ||
    (target.sectionName ? isTeacherOrEmployee(target.sectionName) : false);

  if (target.classId === 'group') {
    const matching = fallbackStudents.filter((s) => {
      const c = s.className?.toLowerCase() || '';
      const sec = s.section?.toLowerCase() || '';
      const targetName = target.className.toLowerCase();
      return c === targetName || sec === targetName || `${c} - ${sec}` === targetName;
    }).length;

    return isEmp
      ? { students: 0, teachers: matching, total: matching }
      : { students: matching, teachers: 0, total: matching };
  } else {
    const matching = fallbackStudents.filter((s) => {
      const clsMatch = s.className?.toLowerCase() === target.className.toLowerCase();
      if (!clsMatch) return false;
      if (
        !target.sectionName ||
        target.sectionName === 'All Sections' ||
        target.sectionName === 'Entire Group'
      ) {
        return true;
      }
      return s.section?.toLowerCase() === target.sectionName.toLowerCase();
    }).length;

    return isEmp
      ? { students: 0, teachers: matching, total: matching }
      : { students: matching, teachers: 0, total: matching };
  }
}

export async function resolveTargetCount(
  target: CustomGroupTarget,
  fallbackStudents: Student[] = []
): Promise<RecipientCountBreakdown> {
  const key = getTargetCacheKey(target);
  if (targetCountCache.has(key)) {
    return targetCountCache.get(key)!;
  }

  const isEmp =
    isTeacherOrEmployee(target.className) ||
    (target.sectionName ? isTeacherOrEmployee(target.sectionName) : false);

  if (target.classId === 'group') {
    try {
      const recipients = await groupService.resolveRecipients([target.className]);
      const count = recipients && recipients.length > 0 ? recipients.length : 0;
      if (count > 0) {
        const breakdown: RecipientCountBreakdown = isEmp
          ? { students: 0, teachers: count, total: count }
          : { students: count, teachers: 0, total: count };
        targetCountCache.set(key, breakdown);
        return breakdown;
      }
    } catch {
      // Ignore network error and fall back to local estimation
    }
  } else {
    try {
      const list = await studentService.getStudentsByClassAndSection(
        target.classId,
        target.sectionId && target.sectionId !== 'all' ? target.sectionId : undefined
      );

      let count = list && list.length > 0 ? list.length : 0;

      // If 0 returned with specific section, try class query fallback
      if (count === 0 && target.sectionId && target.sectionId !== 'all') {
        const classStudents = await studentService.getStudentsByClassAndSection(target.classId);
        if (classStudents && classStudents.length > 0) {
          const filtered = classStudents.filter(
            (s) =>
              !target.sectionName ||
              s.section?.toLowerCase() === target.sectionName.toLowerCase()
          );
          count = filtered.length > 0 ? filtered.length : classStudents.length;
        }
      }

      if (count > 0) {
        const breakdown: RecipientCountBreakdown = isEmp
          ? { students: 0, teachers: count, total: count }
          : { students: count, teachers: 0, total: count };
        targetCountCache.set(key, breakdown);
        return breakdown;
      }
    } catch {
      // Ignore network error and fall back
    }
  }

  // Fallback to local estimation
  const fallback = getCachedOrEstimatedTargetCount(target, fallbackStudents);
  if (fallback.total > 0) {
    targetCountCache.set(key, fallback);
  }
  return fallback;
}

export async function resolveGroupCounts(
  targets: CustomGroupTarget[],
  fallbackStudents: Student[] = []
): Promise<RecipientCountBreakdown> {
  if (!targets || targets.length === 0) {
    return { students: 0, teachers: 0, total: 0 };
  }

  let students = 0;
  let teachers = 0;

  for (const t of targets) {
    const res = await resolveTargetCount(t, fallbackStudents);
    students += res.students;
    teachers += res.teachers;
  }

  return {
    students,
    teachers,
    total: students + teachers,
  };
}

export function getCachedOrEstimatedGroupCount(
  targets: CustomGroupTarget[],
  fallbackStudents: Student[] = []
): RecipientCountBreakdown {
  if (!targets || targets.length === 0) {
    return { students: 0, teachers: 0, total: 0 };
  }

  let students = 0;
  let teachers = 0;

  for (const t of targets) {
    const res = getCachedOrEstimatedTargetCount(t, fallbackStudents);
    students += res.students;
    teachers += res.teachers;
  }

  return {
    students,
    teachers,
    total: students + teachers,
  };
}

export function formatRecipientCounts(
  counts: RecipientCountBreakdown,
  suffix: string = ''
): string {
  const parts: string[] = [];
  if (counts.students > 0) {
    parts.push(`~${counts.students} Student${counts.students === 1 ? '' : 's'}`);
  }
  if (counts.teachers > 0) {
    parts.push(`~${counts.teachers} Teacher${counts.teachers === 1 ? '' : 's'} / Employee${counts.teachers === 1 ? '' : 's'}`);
  }

  if (parts.length === 0) {
    return `~0 Students${suffix ? ` ${suffix}` : ''}`;
  }

  const joined = parts.join(' • ');
  return suffix ? `${joined} ${suffix}` : joined;
}
