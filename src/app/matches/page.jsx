import { JobMatchesScreen } from '@/components/screens/JobMatchesScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function JobMatchesPage({ searchParams }) {
  const [initialData, params] = await Promise.all([
    getInitialWorkspaceData(),
    searchParams,
  ]);

  return (
    <JobMatchesScreen
      initialData={initialData}
      initialVacancyId={params?.vacancyId || null}
    />
  );
}
