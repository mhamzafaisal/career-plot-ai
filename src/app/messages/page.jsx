import { RecruiterMessagesScreen } from '@/components/screens/RecruiterMessagesScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function RecruiterMessagesPage() {
  const initialData = await getInitialWorkspaceData();

  return <RecruiterMessagesScreen initialData={initialData} />;
}
