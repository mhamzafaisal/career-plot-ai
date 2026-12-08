import { SkillRoadmapScreen } from '@/components/screens/SkillRoadmapScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function SkillRoadmapPage() {
  const initialData = await getInitialWorkspaceData();

  return <SkillRoadmapScreen initialData={initialData} />;
}
