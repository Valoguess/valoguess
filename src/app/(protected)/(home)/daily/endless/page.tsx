import { EndlessImposterClient } from "../_components/EndlessImposterClient";

export const instant = false;

export default function EndlessImposterPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <EndlessImposterClient />
    </div>
  );
}
