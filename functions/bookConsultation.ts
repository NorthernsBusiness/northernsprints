import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';


Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { name, email, phone, service, message, date, time } = body;

    if (!name || !name.trim() || !date || !time) {
      return Response.json({ error: 'Missing required fields: name, date, time' }, { status: 400 });
    }
    if (!email || !email.trim() || !email.includes('@')) {
      return Response.json({ error: 'A valid email address is required.' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);

    // ── TOKENS ──────────────────────────────────────────────
    const { accessToken: gmailToken } = await base44.asServiceRole.connectors.getConnection('gmail');
    const { accessToken: calendarToken } = await base44.asServiceRole.connectors.getConnection('googlecalendar');

    // ── FORMAT DATE/TIME ─────────────────────────────────────
    const dateObj = new Date(`${date}T${time}:00`);
    const niceDateStr = dateObj.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', timeZone: 'America/Chicago' });
    const niceTimeStr = dateObj.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true, timeZone: 'America/Chicago' });

    // ── SAVE TO DATABASE ─────────────────────────────────────
    await base44.asServiceRole.entities.Booking.create({
      name,
      email: email || '',
      phone: phone || '',
      date,
      time,
      service: service || '',
      message: message || '',
      source: 'Booking Page',
    });

    // ── ADD TO GOOGLE CALENDAR ───────────────────────────────
    const startDateTime = `${date}T${time}:00-05:00`;
    const [h, m] = time.split(':').map(Number);
    const endH = String(h + 1).padStart(2, '0');
    const endDateTime = `${date}T${endH}:${String(m).padStart(2, '0')}:00-05:00`;

    const eventBody = {
      summary: `Consultation — ${name}`,
      description: [
        `Client: ${name}`,
        `Email: ${email || 'N/A'}`,
        `Phone: ${phone || 'N/A'}`,
        `Service Interest: ${service || 'Not specified'}`,
        `Notes: ${message || 'None'}`,
        ``,
        `Booked via NorthernsPrints website`,
      ].join('\n'),
      start: { dateTime: startDateTime, timeZone: 'America/Chicago' },
      end: { dateTime: endDateTime, timeZone: 'America/Chicago' },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'email', minutes: 1440 },
          { method: 'popup', minutes: 1 },
        ],
      },
    };

    const calRes = await fetch(
      'https://www.googleapis.com/calendar/v3/calendars/primary/events',
      {
        method: 'POST',
        headers: { Authorization: `Bearer ${calendarToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify(eventBody),
      }
    );

    const calEvent = calRes.ok ? await calRes.json() : null;

    // ── EMAIL HELPER ─────────────────────────────────────────
    const sendEmail = async (to: string, subject: string, bodyText: string) => {
      const mime = [
        `To: ${to}`,
        `From: NorthernsBusiness@gmail.com`,
        `Subject: ${subject}`,
        `Content-Type: text/plain; charset=utf-8`,
        ``,
        bodyText,
      ].join('\r\n');
      const encoded = btoa(unescape(encodeURIComponent(mime)))
        .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
      return fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
        method: 'POST',
        headers: { Authorization: `Bearer ${gmailToken}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ raw: encoded }),
      });
    };

    // ── TEXT TO MR. NORTHERN (via T-Mobile email-to-SMS) ────
    const ownerText = [
      `📅 NEW BOOKING`,
      `👤 ${name}`,
      `📅 ${niceDateStr}`,
      `🕐 ${niceTimeStr} CST`,
      `📱 ${phone || 'No phone'}`,
      `📧 ${email || 'No email'}`,
      `🏷️ ${service || 'Not specified'}`,
      `💬 ${message || 'No notes'}`,
    ].join('\n');

    sendEmail('4144063546@tmomail.net', 'New Booking', ownerText).catch(() => {});

    // ── CONFIRMATION EMAIL TO CLIENT ─────────────────────────
    if (email) {
      const clientEmailBody = [
        `Hi ${name},`,
        ``,
        `Your consultation with NorthernsPrints has been confirmed! 🎉`,
        ``,
        `📅 Date: ${niceDateStr}`,
        `🕐 Time: ${niceTimeStr} CST`,
        `🏷️ Service: ${service || 'General Consultation'}`,
        ``,
        `Mr. Northern will connect with you at the scheduled time.`,
        `Questions? Reach out anytime:`,
        ``,
        `📞 (414) 406-3546`,
        `📧 NorthernsBusiness@gmail.com`,
        ``,
        `We look forward to talking with you!`,
        ``,
        `— NorthernsPrints`,
        `South Milwaukee, WI`,
      ].join('\n');

      sendEmail(email, `✅ Consultation Confirmed — ${niceDateStr} at ${niceTimeStr}`, clientEmailBody).catch(() => {});
    }

    // Return success immediately — don't wait for all texts to send
    return Response.json({
      ok: true,
      message: 'Consultation booked!',
      savedToDatabase: true,
      calendarEventAdded: !!calEvent,
      clientEmailSent: !!email,
    });

  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
