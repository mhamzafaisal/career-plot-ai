import { OverviewScreen } from '@/components/screens/OverviewScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function OverviewPage() {
  const initialData = await getInitialWorkspaceData();
  return <OverviewScreen initialData={initialData} />;
}
