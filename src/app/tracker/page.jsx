import { ApplicationTrackerScreen } from '@/components/screens/ApplicationTrackerScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export const metadata = {
  title: 'Application Tracker — CareerPilot AI',
  description:
    'Track internship application stages with human-confirmed external submissions and upcoming deadlines.',
};

export default async function ApplicationTrackerPage() {
  const initialData = await getInitialWorkspaceData();

  return <ApplicationTrackerScreen initialData={initialData} />;
}
