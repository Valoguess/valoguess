import { DailyImposterClient } from "../_components/DailyImposterClient";

export const instant = false;

export default function DailyImposterPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <DailyImposterClient />
    </div>
  );
}
