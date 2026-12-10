import type { Metadata } from 'next';
import { StudioPipelineSection } from '@/components/studio-pipeline-section';
import { StudioRoom } from '@/components/studio-room';

export const metadata: Metadata = {
  title: '진프로의 작업실 | 김진우',
  description: '2D 작업실을 직접 둘러보고 원화 분리, 다리 전경 레이어, React 이동을 구현한 과정을 살펴보세요.',
};

export default function StudioPage() {
  return (
    <main>
      <StudioRoom />
      <StudioPipelineSection />
    </main>
  );
}
