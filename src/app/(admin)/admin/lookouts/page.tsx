import { listNextYearLookouts } from "@/lib/next-year-lookouts";
import { NextYearLookouts, LOOKOUTS_TITLE } from "@/components/NextYearLookouts";

export const metadata = { title: LOOKOUTS_TITLE };

export default async function AdminLookoutsPage({ searchParams }: PageProps<"/admin/lookouts">) {
  const [programs, filters] = await Promise.all([listNextYearLookouts(), searchParams]);
  return <NextYearLookouts programs={programs} filters={filters} />;
}
