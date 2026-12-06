import "server-only";
import { fetchAllPages } from "@/lib/catalog-queries";
import type { OpportunityType } from "@/lib/matching/types";
import { createClient } from "@/lib/supabase/server";

export type Lookout = {
  id: string;
  program_name: string;
  organization: string;
  opportunity_type: OpportunityType;
  recorded_deadline: string | null;
  cycle_note: string;
  confirmed: boolean;
  preparation: string;
  evidence_url: string;
};

export async function listNextYearLookouts(): Promise<Lookout[]> {
  const supabase = await createClient();
  return fetchAllPages<Lookout>((from, to) => supabase.from("next_cycle_lookouts")
    .select("id,program_name,organization,opportunity_type,recorded_deadline,cycle_note,confirmed,preparation,evidence_url")
    .order("program_name")
    .order("id")
    .range(from, to), "next application cycles");
}
