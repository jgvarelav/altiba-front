import { Evento } from '../../../core/models/evento.model';
import { contactoHref } from '../../../shared/utils/contacto-href';
import { eventoFechaLarga, eventoFechaDia } from './evento-format';

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function googleCalUrl(evento: Evento): string {
  try {
    const d = new Date(evento.fecha);
    const pad = (n: number) => String(n).padStart(2, '0');
    const start = `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const endD = new Date(d.getTime() + 2 * 60 * 60 * 1000);
    const end = `${endD.getUTCFullYear()}${pad(endD.getUTCMonth() + 1)}${pad(endD.getUTCDate())}T${pad(endD.getUTCHours())}${pad(endD.getUTCMinutes())}00Z`;
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(evento.titulo)}&details=${encodeURIComponent(evento.descripcion)}&location=${encodeURIComponent(evento.ubicacion ?? '')}&dates=${start}/${end}`;
  } catch {
    return '#';
  }
}

function eventoHtml(evento: Evento, apiUrl: string, showTitle: boolean): string {
  const imageUrl = evento.imagen ? apiUrl + evento.imagen.url : null;
  const href = evento.contacto ? contactoHref(evento.contacto) : null;
  const calUrl = googleCalUrl(evento);

  return `
    <div style="text-align:left">
      ${
        showTitle
          ? `<h3 style="margin:0 0 8px;font-size:1.15rem;font-weight:800;color:#0b221f">${escapeHtml(evento.titulo)}</h3>`
          : ''
      }
      ${
        imageUrl
          ? `<div style="position:relative;margin-bottom:16px;height:220px;width:100%;overflow:hidden;border-radius:1rem;background:#f3f4f6">
              <img src="${escapeHtml(imageUrl)}" style="position:absolute;inset:0;height:100%;width:100%;object-fit:cover" />
            </div>`
          : ''
      }
      <p style="margin:4px 0;font-size:0.9rem"><strong>📅 Fecha:</strong> ${escapeHtml(eventoFechaLarga(evento.fecha))}</p>
      ${evento.ubicacion ? `<p style="margin:4px 0;font-size:0.9rem"><strong>📍 Lugar:</strong> ${escapeHtml(evento.ubicacion)}</p>` : ''}
      <p style="margin-top:12px;white-space:pre-line;font-size:0.9rem;line-height:1.6;color:#374151">${escapeHtml(evento.descripcion)}</p>

      <div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:8px;align-items:center">
        <a href="${calUrl}" target="_blank" rel="noopener" style="display:inline-flex;align-items:center;gap:6px;padding:8px 16px;border-radius:9999px;background:#0b221f;color:#ffffff;font-size:0.8rem;font-weight:700;text-decoration:none;transition:transform 0.2s">
          📅 Agendar en Google Calendar
        </a>
      </div>

      ${
        evento.contacto
          ? `<div style="margin-top:16px;border-radius:1rem;background:#f0faf8;padding:12px 16px;border:1px solid #c7ece6">
              <p style="margin:0;font-size:0.85rem;font-weight:700;color:#238576">¿Deseas participar o tienes dudas?</p>
              ${
                href
                  ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener" style="display:inline-block;margin-top:4px;color:#0b221f;font-weight:700;text-decoration:underline">${escapeHtml(evento.contacto)}</a>`
                  : `<p style="margin:4px 0 0;color:#0b221f;font-weight:700">${escapeHtml(evento.contacto)}</p>`
              }
            </div>`
          : ''
      }
    </div>
  `;
}

export async function openEventoDetail(evento: Evento, apiUrl: string): Promise<void> {
  const { default: Swal } = await import('sweetalert2');

  Swal.fire({
    title: escapeHtml(evento.titulo),
    html: eventoHtml(evento, apiUrl, false),
    confirmButtonText: 'Cerrar',
    confirmButtonColor: '#238576',
    width: 580,
  });
}

export async function openEventosDelDia(eventos: Evento[], apiUrl: string): Promise<void> {
  if (eventos.length === 0) return;
  if (eventos.length === 1) return openEventoDetail(eventos[0], apiUrl);

  const { default: Swal } = await import('sweetalert2');
  const separator = '<hr style="margin:20px 0;border:none;border-top:1px solid #e5e7eb" />';

  Swal.fire({
    title: `Eventos del ${escapeHtml(eventoFechaDia(eventos[0].fecha))}`,
    html: eventos.map((evento) => eventoHtml(evento, apiUrl, true)).join(separator),
    confirmButtonText: 'Cerrar',
    confirmButtonColor: '#238576',
    width: 580,
  });
}
