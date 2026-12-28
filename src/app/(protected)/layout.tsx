import SocketProvider from "@/components/SocketProvider";
import { ValoGuessFeedbackPrompt } from "@/components/feedback/ValoGuessFeedbackPrompt";

export const instant = false;

export default function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SocketProvider>
      {children}
      <ValoGuessFeedbackPrompt />
    </SocketProvider>
  );
}
