import { Header } from "@/components/Header";
import { NextYearLookouts, LOOKOUTS_TITLE } from "@/components/NextYearLookouts";
import { requireStudent } from "@/lib/data";

export const metadata = { title: LOOKOUTS_TITLE };

export default async function StudentLookoutsPage() {
  await requireStudent();

  return (
    <>
      <Header active="lookouts" />
      <main id="main" className="mx-auto w-full max-w-5xl flex-1 px-5 pb-16 pt-8">
        <NextYearLookouts />
      </main>
    </>
  );
}
