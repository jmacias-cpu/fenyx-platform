"use client";

import {
  Activity, CalendarDays, CheckCircle, Clock3, Download, FileCheck2, FileText,
  MessageCircle, Mic, Plus, Send, ShieldCheck, Sparkles, Stethoscope, Users, XCircle
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import type { Patient } from "@/types/patient";
import type { ConsentStatus } from "@/types/consent";
import { buildWhatsAppWebUrl } from "@/utils/whatsapp";
import { getPatients } from "@/services/patientService";
import { createConsentRequest, updateConsentResponse } from "@/services/consentService";
import { isSupabaseConfigured } from "@/lib/supabaseClient";

export default function Home() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [patient, setPatient] = useState<Patient | null>(null);
  const [status, setStatus] = useState<ConsentStatus>("SIN_ENVIAR");
  const [responseText, setResponseText] = useState("");
  const [sentAt, setSentAt] = useState("");
  const [respondedAt, setRespondedAt] = useState("");

  useEffect(() => {
    async function load() {
      const loaded = await getPatients();
      setPatients(loaded);
      setPatient(loaded[0] || null);
    }
    load();
  }, []);

  const message = useMemo(() => {
    if (!patient) return "";
    return `Hola, ${patient.name}.

Te saluda la Dra. Juleidy Macias
Antes de registrar tu información clínica en FENYX, necesitamos tu autorización para el tratamiento de tus datos personales y datos relativos a tu salud, conforme a la Ley Orgánica de Protección de Datos Personales del Ecuador.

Tus datos serán usados para registrar tu historia clínica, gestionar consultas, recetas, exámenes y seguimiento médico. FENYX puede usar inteligencia artificial como herramienta de apoyo documental, sin reemplazar el criterio del profesional de salud.

Responde únicamente:

SI ACEPTO
NO ACEPTO`;
  }, [patient]);

  async function sendWhatsApp() {
    if (!patient) return;

    const now = new Date().toLocaleString();
    setSentAt(now);
    setStatus("PENDIENTE");

    await createConsentRequest(patient, message);

    window.open(buildWhatsAppWebUrl(patient.phone, message), "_blank");
  }

  async function simulateResponse(answer: "SI ACEPTO" | "NO ACEPTO") {
    if (!patient) return;

    const now = new Date().toLocaleString();
    const nextStatus = answer === "SI ACEPTO" ? "ACEPTADO" : "RECHAZADO";

    setResponseText(answer);
    setRespondedAt(now);
    setStatus(nextStatus);

    await updateConsentResponse(patient.id, nextStatus, answer);
  }

  async function downloadPdf() {
    if (!patient) return;

    const res = await fetch("/api/consents/pdf", {
      method: "POST",
      headers: {"Content-Type": "application/json"},
      body: JSON.stringify({
        patientName: patient.name,
        identification: patient.identification,
        phone: patient.phone,
        status,
        responseText,
        messageSent: message,
        respondedAt,
        channel: "WHATSAPP",
        consentVersion: "LOPDP-FENYX-v1.0",
      }),
    });

    const blob = await res.blob();
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `consentimiento-${patient.identification}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  }

  const canStartConsultation = status === "ACEPTADO";

  if (!patient) {
    return <main className="min-h-screen p-10">Cargando pacientes...</main>;
  }

  return (
    <main className="min-h-screen bg-[#f7f7fb] text-slate-900">
      <div className="flex min-h-screen">
        <aside className="hidden w-72 border-r border-slate-200 bg-[#07071a] text-white lg:flex lg:flex-col">
          <div className="px-7 py-7">
            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600 shadow-lg shadow-violet-900/40">
                <Sparkles className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold tracking-[0.18em]">FENYX</h1>
                <p className="text-xs uppercase tracking-[0.25em] text-violet-200">Asistente clínico</p>
              </div>
            </div>
          </div>
          <nav className="mt-4 space-y-2 px-4">
            <MenuItem icon={<Activity size={18} />} text="Dashboard" active />
            <MenuItem icon={<Users size={18} />} text="Pacientes" />
            <MenuItem icon={<MessageCircle size={18} />} text="Consentimientos" />
            <MenuItem icon={<Mic size={18} />} text="Consulta IA" />
            <MenuItem icon={<FileText size={18} />} text="Historias clínicas" />
            <MenuItem icon={<CalendarDays size={18} />} text="Agenda" />
            <MenuItem icon={<Stethoscope size={18} />} text="Especialidades" />
          </nav>
          <div className="mt-auto p-5">
            <div className="rounded-3xl border border-violet-400/20 bg-white/10 p-5">
              <ShieldCheck className="mb-3 text-violet-200" />
              <p className="text-sm font-semibold">Privacidad clínica</p>
              <p className="mt-1 text-xs leading-5 text-slate-300">Consentimiento, respuesta, canal y PDF quedan documentados.</p>
            </div>
          </div>
        </aside>

        <section className="flex-1">
          <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 px-6 py-5 backdrop-blur md:px-10">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm font-medium text-violet-700">Bienvenida, Dra. Juleidy</p>
                <h2 className="text-2xl font-bold md:text-3xl">Consentimiento y consulta clínica asistida por IA.</h2>
                <p className="mt-2 text-sm text-slate-500">
                  Fuente de datos: {isSupabaseConfigured ? "Supabase conectado" : "Mock local hasta configurar Supabase"}
                </p>
              </div>
              <button className="flex w-full items-center justify-center gap-2 rounded-2xl bg-violet-700 px-5 py-3 font-semibold text-white shadow-lg shadow-violet-200 transition hover:bg-violet-800 md:w-auto">
                <Plus size={19} /> Nuevo paciente
              </button>
            </div>
          </header>

          <div className="space-y-7 p-6 md:p-10">
            <section className="grid gap-5 md:grid-cols-4">
              <StatCard title="Pacientes cargados" value={String(patients.length)} icon={<Users />} />
              <StatCard title="Consentimiento" value={statusLabel(status)} icon={<FileCheck2 />} />
              <StatCard title="Canal" value="WhatsApp" icon={<MessageCircle />} />
              <StatCard title="Consulta IA" value={canStartConsultation ? "Lista" : "Bloqueada"} icon={<Mic />} />
            </section>

            <section className="grid gap-7 xl:grid-cols-3">
              <div className="xl:col-span-2 rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <div className="mb-6">
                  <h3 className="text-xl font-bold">Seleccionar paciente</h3>
                  <select
                    className="mt-3 w-full rounded-2xl border border-slate-200 px-4 py-3"
                    value={patient.id}
                    onChange={(e) => {
                      const selected = patients.find((p) => p.id === e.target.value);
                      if (selected) {
                        setPatient(selected);
                        setStatus("SIN_ENVIAR");
                        setResponseText("");
                        setSentAt("");
                        setRespondedAt("");
                      }
                    }}
                  >
                    {patients.map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} - {p.identification} - {p.phone}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <div>
                    <h3 className="text-xl font-bold">Enviar autorización por WhatsApp</h3>
                    <p className="mt-1 text-sm text-slate-500">El paciente responde SI ACEPTO o NO ACEPTO. Esa respuesta genera evidencia PDF.</p>
                  </div>
                  <button onClick={sendWhatsApp} className="flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
                    <Send size={17} /> Enviar WhatsApp
                  </button>
                </div>

                <div className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.18em] text-slate-500">Mensaje que se enviará</p>
                  <p className="mt-3 whitespace-pre-line text-sm leading-7 text-slate-700">{message}</p>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <StatusBox status={status} />
                  <SmallCard icon={<Clock3 />} title="Enviado" text={sentAt || "Todavía no enviado"} />
                  <SmallCard icon={<MessageCircle />} title="Respuesta" text={responseText || "Sin respuesta"} />
                </div>

                <div className="mt-5 flex flex-wrap gap-3">
                  <button onClick={() => simulateResponse("SI ACEPTO")} className="flex items-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white hover:bg-emerald-700">
                    <CheckCircle size={17} /> Simular SI ACEPTO
                  </button>
                  <button onClick={() => simulateResponse("NO ACEPTO")} className="flex items-center gap-2 rounded-2xl bg-rose-600 px-4 py-3 text-sm font-semibold text-white hover:bg-rose-700">
                    <XCircle size={17} /> Simular NO ACEPTO
                  </button>
                  <button onClick={downloadPdf} className="flex items-center gap-2 rounded-2xl border border-slate-200 px-4 py-3 text-sm font-semibold hover:bg-slate-50">
                    <Download size={17} /> Descargar PDF
                  </button>
                </div>
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
                <h3 className="text-xl font-bold">Paciente</h3>
                <div className="mt-6 flex items-center gap-4">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-violet-100 text-xl font-bold text-violet-700">PX</div>
                  <div>
                    <p className="text-lg font-bold">{patient.name}</p>
                    <p className="text-sm text-slate-500">C.I. {patient.identification}</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3 text-sm">
                  <InfoRow label="WhatsApp" value={patient.phone} />
                  <InfoRow label="Especialidad" value={patient.specialty} />
                  <InfoRow label="Estado" value={statusLabel(status)} />
                  <InfoRow label="Respondió" value={respondedAt || "Pendiente"} />
                </div>
                <div className={`mt-6 rounded-3xl p-5 ${canStartConsultation ? "bg-emerald-50" : "bg-amber-50"}`}>
                  <p className={`font-bold ${canStartConsultation ? "text-emerald-700" : "text-amber-700"}`}>
                    {canStartConsultation ? "Consulta habilitada" : "Consulta pendiente"}
                  </p>
                  <p className="mt-1 text-sm text-slate-600">
                    {canStartConsultation ? "El paciente aceptó el tratamiento de datos. Puede continuar." : "Se recomienda obtener aceptación antes de registrar información clínica."}
                  </p>
                </div>
              </div>
            </section>
          </div>
        </section>
      </div>
    </main>
  );
}

function statusLabel(status: ConsentStatus) {
  if (status === "ACEPTADO") return "Aceptado";
  if (status === "RECHAZADO") return "Rechazado";
  if (status === "PENDIENTE") return "Pendiente";
  return "Sin enviar";
}

function MenuItem({ icon, text, active = false }: { icon: React.ReactNode; text: string; active?: boolean }) {
  return <div className={`flex items-center gap-3 rounded-2xl px-4 py-3 text-sm transition ${active ? "bg-violet-600 text-white shadow-lg shadow-violet-950/30" : "text-slate-300 hover:bg-white/10 hover:text-white"}`}>{icon}{text}</div>;
}

function StatCard({ title, value, icon }: { title: string; value: string; icon: React.ReactNode }) {
  return <div className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-violet-50 text-violet-700">{icon}</div><p className="text-sm text-slate-500">{title}</p><p className="mt-2 text-2xl font-bold">{value}</p></div>;
}

function SmallCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="rounded-2xl border border-slate-200 p-4"><div className="mb-3 text-slate-500">{icon}</div><p className="font-bold">{title}</p><p className="mt-1 text-sm text-slate-500">{text}</p></div>;
}

function InfoRow({ label, value }: { label: string; value: string }) {
  return <div className="flex justify-between border-b border-slate-100 pb-3"><span className="text-slate-500">{label}</span><span className="font-semibold">{value}</span></div>;
}

function StatusBox({ status }: { status: ConsentStatus }) {
  if (status === "ACEPTADO") return <div className="rounded-2xl border border-emerald-100 bg-emerald-50 p-4 text-emerald-700"><CheckCircle className="mb-3" /><p className="font-bold">Aceptado</p><p className="mt-1 text-sm opacity-80">PDF de consentimiento aceptado.</p></div>;
  if (status === "RECHAZADO") return <div className="rounded-2xl border border-rose-100 bg-rose-50 p-4 text-rose-700"><XCircle className="mb-3" /><p className="font-bold">Rechazado</p><p className="mt-1 text-sm opacity-80">PDF de no autorización.</p></div>;
  if (status === "PENDIENTE") return <div className="rounded-2xl border border-amber-100 bg-amber-50 p-4 text-amber-700"><Clock3 className="mb-3" /><p className="font-bold">Pendiente</p><p className="mt-1 text-sm opacity-80">Esperando respuesta.</p></div>;
  return <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-600"><MessageCircle className="mb-3" /><p className="font-bold">Sin enviar</p><p className="mt-1 text-sm opacity-80">Aún no se envió solicitud.</p></div>;
}
