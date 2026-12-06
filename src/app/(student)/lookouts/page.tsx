import { OpportunityCycleLinks } from "@/components/OpportunityCycleLinks";
import { listNextYearLookouts } from "@/lib/next-year-lookouts";
import { Header } from "@/components/Header";
import { NextYearLookouts, LOOKOUTS_TITLE } from "@/components/NextYearLookouts";
import { requireUser } from "@/lib/data";

export const metadata = { title: LOOKOUTS_TITLE };

export default async function StudentLookoutsPage({ searchParams }: PageProps<"/lookouts">) {
  await requireUser();

  const [programs, filters] = await Promise.all([listNextYearLookouts(), searchParams]);

  return (
    <>
      <Header active="lookouts" />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-8">
        <OpportunityCycleLinks current="lookouts" />
        <NextYearLookouts programs={programs} filters={filters} />
      </main>
    </>
  );
}
