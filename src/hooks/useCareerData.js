'use client';

import { useEffect, useMemo } from 'react';
import {
  computeSkillRoadmapGaps,
  computeWorkspaceKpis,
  evaluateVacancyMatch,
  getNextDeadlineSpotlight,
} from '@/lib/ccgEngine';
import { useCareerStore } from '@/store/useCareerStore';

/**
 * Primary CCG workspace hook combining persistent Zustand state with
 * deterministic derived selectors across all 10 CareerPilot AI screens.
 *
 * @param {object | null} [initialData=null]
 */
export function useCareerData(initialData = null) {
  const store = useCareerStore();

  useEffect(() => {
    if (initialData && store._hasHydrated && !store._hasUserMutated) {
      store.hydrateFromServer(initialData);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialData, store._hasHydrated, store._hasUserMutated]);

  const activeProjects = useMemo(
    () => (store.projects || []).filter((p) => Boolean(p.useInApplications)),
    [store.projects]
  );

  const vacancyMatchesById = useMemo(() => {
    const map = {};
    (store.vacancies || []).forEach((vacancy) => {
      map[vacancy.id] = evaluateVacancyMatch(vacancy, store.projects, store.profile);
    });
    return map;
  }, [store.vacancies, store.projects, store.profile]);

  const overviewKpis = useMemo(
    () => computeWorkspaceKpis(store.applications, store.vacancies, store.drafts),
    [store.applications, store.vacancies, store.drafts]
  );

  const nextDeadlineSpotlight = useMemo(
    () =>
      getNextDeadlineSpotlight(
        store.vacancies,
        store.applications,
        store.projects,
        store.profile
      ),
    [store.vacancies, store.applications, store.projects, store.profile]
  );

  const skillRoadmapGaps = useMemo(
    () =>
      computeSkillRoadmapGaps(
        store.vacancies,
        store.projects,
        store.skillRoadmap
      ),
    [store.vacancies, store.projects, store.skillRoadmap]
  );

  return {
    ...store,
    activeProjects,
    vacancyMatchesById,
    overviewKpis,
    nextDeadlineSpotlight,
    skillRoadmapGaps,
  };
}
