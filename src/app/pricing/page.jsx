import { PlansPricingScreen } from '@/components/screens/PlansPricingScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function PlansPricingPage() {
  const initialData = await getInitialWorkspaceData();

  return <PlansPricingScreen initialData={initialData} />;
}
