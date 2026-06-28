import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  const payload = await request.json();
  console.log("Webhook WhatsApp recibido:", payload);

  return NextResponse.json({
    ok: true,
    message: "Webhook recibido. Pendiente conectar respuesta automática a Supabase.",
    payload,
  });
}

export async function GET() {
  return NextResponse.json({ ok: true, message: "Webhook FENYX activo." });
}
