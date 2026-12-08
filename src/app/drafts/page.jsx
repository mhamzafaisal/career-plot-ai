import { ApplicationDraftsScreen } from '@/components/screens/ApplicationDraftsScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export const metadata = {
  title: 'Application Drafts — CareerPilot AI',
  description:
    'Review, edit, and approve evidence-grounded CV revisions and cover letters before export.',
};

export default async function ApplicationDraftsPage({ searchParams }) {
  const [initialData, params] = await Promise.all([
    getInitialWorkspaceData(),
    searchParams,
  ]);

  return (
    <ApplicationDraftsScreen
      initialData={initialData}
      initialVacancyId={params?.vacancyId || null}
    />
  );
}
