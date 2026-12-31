import { AbilityBlitzClient } from "../_components/AbilityBlitzClient";

export const instant = false;

export default function AbilityBlitzPage() {
  return (
    <div className="bg-tabletop min-h-full w-full px-3 sm:px-6 lg:px-8 py-4 sm:py-6">
      <AbilityBlitzClient />
    </div>
  );
}
