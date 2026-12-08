import { ProjectsScreen } from '@/components/screens/ProjectsScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function ProjectsPage() {
  const initialData = await getInitialWorkspaceData();
  return <ProjectsScreen initialData={initialData} />;
}
