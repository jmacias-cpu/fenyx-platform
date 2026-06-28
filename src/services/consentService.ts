import { supabase, isSupabaseConfigured } from "@/lib/supabaseClient";
import type { Patient } from "@/types/patient";
import type { ConsentStatus } from "@/types/consent";

export async function createConsentRequest(patient: Patient, message: string) {
  if (!isSupabaseConfigured || !supabase) {
    console.warn("Supabase no configurado. Consentimiento no guardado en BD.");
    return null;
  }

  const { data, error } = await supabase
    .from("patient_consents")
    .insert({
      patient_id: patient.id,
      patient_full_name: patient.name,
      patient_identification: patient.identification,
      patient_phone: patient.phone,
      consent_version: "LOPDP-FENYX-v1.0",
      message_sent: message,
      status: "PENDIENTE",
      channel: "WHATSAPP",
    })
    .select()
    .single();

  if (error) {
    console.error("Error creando consentimiento:", error.message);
    return null;
  }

  return data;
}

export async function updateConsentResponse(
  patientId: string,
  status: ConsentStatus,
  responseText: string
) {
  if (!isSupabaseConfigured || !supabase) {
    console.warn("Supabase no configurado. Respuesta solo en pantalla.");
    return null;
  }

  const { data, error } = await supabase
    .from("patient_consents")
    .update({
      status,
      response_received: responseText,
      responded_at: new Date().toISOString(),
    })
    .eq("patient_id", patientId)
    .order("created_at", { ascending: false })
    .select()
    .limit(1);

  if (error) {
    console.error("Error actualizando consentimiento:", error.message);
    return null;
  }

  return data;
}
