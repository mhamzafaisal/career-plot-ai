import { CvReviewScreen } from '@/components/screens/CvReviewScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function CvReviewPage() {
  const initialData = await getInitialWorkspaceData();
  return <CvReviewScreen initialData={initialData} />;
}
