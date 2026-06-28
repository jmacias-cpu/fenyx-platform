import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import { mockPatients } from "@/data/mockPatients";
import type { Patient } from "@/types/patient";

type PatientRow = {
  id: string;
  full_name: string;
  identification: string | null;
  phone: string | null;
  specialty: string | null;
};

function mapPatient(row: PatientRow): Patient {
  return {
    id: row.id,
    name: row.full_name,
    identification: row.identification || "",
    phone: row.phone || "",
    specialty: row.specialty || "General",
  };
}

export async function getPatients(): Promise<Patient[]> {
  if (!isSupabaseConfigured || !supabase) {
    return mockPatients;
  }

  const { data, error } = await supabase
    .from("patients")
    .select("id, full_name, identification, phone, specialty")
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Error cargando pacientes:", error.message);
    return mockPatients;
  }

  if (!data || data.length === 0) {
    return mockPatients;
  }

  return data.map(mapPatient);
}
