import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const body = await req.json().catch(() => ({}));
    const { name, email, phone, message, service, source } = body;

    if (!name || !message) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const base44 = createClientFromRequest(req);
    const { accessToken } = await base44.asServiceRole.connectors.getConnection('gmail');

    const contactSource = source || 'Contact Form';

    // ── EMAIL BODY ──────────────────────────────────────────
    const subject = `🔔 New ${contactSource} Submission — ${name}`;
    const emailBody = [
      `New message from your NorthernsPrints website!`,
      `Source: ${contactSource}`,
      ``,
      `👤 Name: ${name}`,
      `📧 Email: ${email || 'Not provided'}`,
      `📱 Phone: ${phone || 'Not provided'}`,
      `🏷️ Service Interest: ${service || 'Not specified'}`,
      ``,
      `💬 Message:`,
      `${message}`,
      ``,
      `---`,
      `Sent from NorthernsPrints website`,
    ].join('\n');

    // ── SEND EMAIL TO NorthernsBusiness@gmail.com ───────────
    const mimeMessage = [
      `To: NorthernsBusiness@gmail.com`,
      `From: NorthernsBusiness@gmail.com`,
      `Subject: ${subject}`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      emailBody,
    ].join('\r\n');

    const encoded = btoa(unescape(encodeURIComponent(mimeMessage)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    const gmailRes = await fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: encoded }),
      }
    );

    if (!gmailRes.ok) {
      const err = await gmailRes.text();
      return Response.json({ error: 'Email failed', detail: err }, { status: 500 });
    }

    // ── SEND TEXT via T-Mobile email-to-SMS ─────────────────
    // T-Mobile gateway: number@tmomail.net (free, no carrier cost)
    const smsText = `NorthernsPrints Alert!\nFrom: ${name}\nPhone: ${phone || 'N/A'}\nEmail: ${email || 'N/A'}\nService: ${service || 'N/A'}\nMsg: ${message.substring(0, 100)}${message.length > 100 ? '...' : ''}`;

    const smsMime = [
      `To: 4144063546@tmomail.net`,
      `From: NorthernsBusiness@gmail.com`,
      `Subject: New Lead`,
      `Content-Type: text/plain; charset=utf-8`,
      ``,
      smsText,
    ].join('\r\n');

    const smsEncoded = btoa(unescape(encodeURIComponent(smsMime)))
      .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

    // Fire and forget — don't fail the whole request if SMS fails
    fetch(
      'https://gmail.googleapis.com/gmail/v1/users/me/messages/send',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ raw: smsEncoded }),
      }
    ).catch(() => {});

    return Response.json({ ok: true, message: 'Email and text notification sent!' });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});
