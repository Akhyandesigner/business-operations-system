
import {
  BUSINESS_NAME,
  BUSINESS_DEFAULTS,
  calculateGoodProduction,
  hasPermission,
  PERMISSIONS,
} from "@business/shared";

export default function Home() {
  const integrationCheck = {
    business: BUSINESS_NAME,
    currency: BUSINESS_DEFAULTS.currency,
    goodBricks: calculateGoodProduction(1000, 50),
    canViewProduction: hasPermission(
      [PERMISSIONS.PRODUCTION_VIEW],
      PERMISSIONS.PRODUCTION_VIEW,
    ),
  };

  return (
    <main className="min-h-screen p-8">
      <h1 className="text-2xl font-bold">
        Shared Package Integration Test
      </h1>

      <pre className="mt-6 rounded-lg bg-gray-100 p-4 text-sm text-black">
        {JSON.stringify(integrationCheck, null, 2)}
      </pre>
    </main>
  );
}
