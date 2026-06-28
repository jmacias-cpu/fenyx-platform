export type ConsentStatus = "SIN_ENVIAR" | "PENDIENTE" | "ACEPTADO" | "RECHAZADO";

export type PatientConsent = {
  id?: string;
  patient_id: string;
  patient_full_name: string;
  patient_identification: string;
  patient_phone: string;
  consent_version: string;
  message_sent: string;
  response_received?: string | null;
  status: ConsentStatus | "PENDIENTE";
  channel: "WHATSAPP";
  sent_at?: string;
  responded_at?: string | null;
  pdf_url?: string | null;
};
