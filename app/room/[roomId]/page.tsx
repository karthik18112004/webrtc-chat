import { VideoRoom } from '@/components/VideoRoom';

interface RoomPageProps {
  params: {
    roomId: string;
  };
}

export default function RoomPage({ params }: RoomPageProps) {
  return <VideoRoom roomId={params.roomId} />;
}

export function generateMetadata({ params }: RoomPageProps) {
  return {
    title: `Room ${params.roomId.slice(0, 8)} — SIGNAL`,
  };
}
