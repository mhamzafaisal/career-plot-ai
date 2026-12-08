import { InterviewPracticeScreen } from '@/components/screens/InterviewPracticeScreen';
import { getInitialWorkspaceData } from '@/services/careerService';

export default async function InterviewPracticePage({ searchParams }) {
  const initialData = await getInitialWorkspaceData();
  const params = await searchParams;
  const parsedQuestion = params?.question ? Number(params.question) : null;
  const initialQuestion =
    parsedQuestion && Number.isFinite(parsedQuestion) ? parsedQuestion : null;

  return (
    <InterviewPracticeScreen
      initialData={initialData}
      initialQuestion={initialQuestion}
    />
  );
}
