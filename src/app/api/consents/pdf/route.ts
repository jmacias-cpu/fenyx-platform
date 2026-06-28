import { NextRequest } from "next/server";
import { PDFDocument, StandardFonts } from "pdf-lib";

function wrapText(text: string, maxLength = 88) {
  const words = text.split(" ");
  const lines: string[] = [];
  let line = "";
  for (const word of words) {
    if ((line + " " + word).trim().length > maxLength) {
      lines.push(line.trim());
      line = word;
    } else {
      line = `${line} ${word}`.trim();
    }
  }
  if (line) lines.push(line.trim());
  return lines;
}

export async function POST(request: NextRequest) {
  const body = await request.json();
  const { patientName, identification, phone, status, responseText, messageSent, respondedAt, channel, consentVersion } = body;

  const pdfDoc = await PDFDocument.create();
  const page = pdfDoc.addPage([595, 842]);
  const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
  const bold = await pdfDoc.embedFont(StandardFonts.HelveticaBold);

  let y = 790;
  page.drawText("FENYX", { x: 50, y, size: 24, font: bold });
  y -= 35;
  page.drawText("Documento de Consentimiento y Protección de Datos", { x: 50, y, size: 15, font: bold });
  y -= 35;

  const stateTitle = status === "ACEPTADO" ? "ESTADO: ACEPTADO" : status === "RECHAZADO" ? "ESTADO: RECHAZADO" : "ESTADO: PENDIENTE";
  page.drawText(stateTitle, { x: 50, y, size: 13, font: bold });
  y -= 30;

  const fields = [
    ["Paciente", patientName],
    ["Cédula/Identificación", identification],
    ["WhatsApp", phone],
    ["Canal", channel || "WHATSAPP"],
    ["Versión", consentVersion || "LOPDP-FENYX-v1.0"],
    ["Respuesta", responseText || "Sin respuesta registrada"],
    ["Fecha de respuesta", respondedAt || "Pendiente"],
  ];

  for (const [label, value] of fields) {
    page.drawText(`${label}:`, { x: 50, y, size: 11, font: bold });
    page.drawText(String(value || ""), { x: 205, y, size: 11, font });
    y -= 22;
  }

  y -= 10;
  page.drawText("Texto enviado al paciente:", { x: 50, y, size: 12, font: bold });
  y -= 22;

  for (const line of wrapText(messageSent || "", 92)) {
    page.drawText(line, { x: 50, y, size: 10, font });
    y -= 16;
  }

  y -= 20;
  page.drawText("Nota: Este formato debe ser revisado por asesoría legal antes de producción.", { x: 50, y, size: 9, font });

  const pdfBytes = await pdfDoc.save();

  return new Response(pdfBytes, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="consentimiento-${identification || "paciente"}.pdf"`,
    },
  });
}
