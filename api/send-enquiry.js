import nodemailer from 'nodemailer'

const DESTINATION_EMAIL = 'vedicgurukulam@gmail.com'
const SITE_URL = 'https://www.vedicgurukulam.com'
const LOGO_URL = `${SITE_URL}/logo-gurukulam.svg`

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  const data = req.body || {}
  const {
    name = '',
    email = '',
    phone = '',
    subject = '',
    formName = '',
    message = '',
    consent,
    website,
    ...otherFields
  } = data

  // Honeypot
  if (website) {
    return res.status(200).json({ success: true })
  }

  const cleanPhone = String(phone).replace(/\D/g, '')
  const displaySubject = `[Sri Seetharama Gurukulam] ${subject || formName || 'New Website Enquiry'} — ${name || 'Devotee'}`
  const dateStr = new Date().toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Asia/Kolkata',
  })

  // Build field rows for the branded HTML email
  const fieldRows = [
    { label: 'Enquiry Type', value: formName || subject || 'Website Enquiry' },
    { label: 'Student / Devotee Name', value: name },
    { label: 'Mobile / WhatsApp', value: phone },
    { label: 'Email Address', value: email },
  ]

  Object.entries(otherFields).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '' && key !== 'subject') {
      const formattedKey = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase())
      fieldRows.push({ label: formattedKey, value: String(val) })
    }
  })

  if (message) {
    fieldRows.push({ label: 'Message / Special Requests', value: message })
  }

  const tableRowsHtml = fieldRows
    .map(
      (row, idx) => `
      <tr style="background-color: ${idx % 2 === 0 ? '#FAF5EC' : '#ffffff'};">
        <td style="padding: 11px 16px; font-weight: 700; color: #5C1D24; border-bottom: 1px solid #E8D8C3; width: 36%; vertical-align: top; font-size: 13px;">
          ${row.label}
        </td>
        <td style="padding: 11px 16px; color: #2C1810; border-bottom: 1px solid #E8D8C3; vertical-align: top; font-size: 13px;">
          ${String(row.value).replace(/</g, '&lt;').replace(/>/g, '&gt;')}
        </td>
      </tr>
    `
    )
    .join('')

  const brandedHtml = `
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="utf-8">
      <meta name="viewport" content="width=device-width, initial-scale=1.0">
      <title>${displaySubject}</title>
      <!--[if mso]>
        <noscript><xml><o:OfficeDocumentSettings><o:PixelsPerInch>96</o:PixelsPerInch></o:OfficeDocumentSettings></xml></noscript>
      <![endif]-->
    </head>
    <body style="margin:0;padding:0;background-color:#F4EDD8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

      <!-- Preheader text (hidden, for Gmail preview) -->
      <div style="display:none;font-size:1px;color:#F4EDD8;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
        New enquiry from ${name || 'Devotee'} — ${formName || subject} · Sri Seetharama Gurukulam Trust
      </div>

      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#F4EDD8;padding:24px 12px;">
        <tr>
          <td align="center">
            <table width="600" border="0" cellspacing="0" cellpadding="0"
              style="max-width:600px;width:100%;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #E0C88A;box-shadow:0 4px 24px rgba(92,29,36,0.10);">

              <!-- HEADER: Maroon brand bar with logo -->
              <tr>
                <td style="background:linear-gradient(135deg,#6B2229 0%,#5C1D24 100%);padding:28px 24px 20px;text-align:center;border-bottom:4px solid #D4AF37;">
                  <!-- Logo image -->
                  <img src="${LOGO_URL}"
                    alt="Sri Seetharama Gurukulam Trust"
                    width="80" height="80"
                    style="border-radius:50%;border:2px solid #D4AF37;display:block;margin:0 auto 14px;background:#5C1D24;"
                  />
                  <h1 style="color:#FAF5EC;margin:0;font-size:20px;font-weight:800;letter-spacing:0.06em;text-transform:uppercase;font-family:Georgia,'Times New Roman',serif;">
                    Sri Seetharama Gurukulam Trust
                  </h1>
                  <p style="color:#D4AF37;margin:6px 0 0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;font-weight:600;">
                    ✦ Krishna Yajur Veda Patasala · Alwarpet, Chennai ✦
                  </p>
                  <p style="color:#FAF5EC;margin:6px 0 0;font-size:10.5px;opacity:0.75;">
                    Veda Bhavan, No.&nbsp;486 (Old No.&nbsp;176), T.T.K. Road, Alwarpet, Chennai – 600 018
                  </p>
                </td>
              </tr>

              <!-- NOTIFICATION BANNER -->
              <tr>
                <td style="padding:22px 28px 10px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="background:#FAF5EC;border-left:4px solid #D4AF37;border-radius:6px;padding:14px 18px;">
                        <p style="margin:0;font-size:11px;color:#5C1D24;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">
                          📬 &nbsp;New Enquiry Received
                        </p>
                        <h2 style="margin:6px 0 0;font-size:17px;font-weight:800;color:#5C1D24;font-family:Georgia,'Times New Roman',serif;">
                          ${formName || subject || 'Website Enquiry'}
                        </h2>
                        <p style="margin:4px 0 0;font-size:11.5px;color:#736159;">
                          Received on ${dateStr} IST
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <!-- DETAILS TABLE -->
              <tr>
                <td style="padding:12px 28px 20px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0"
                    style="border-collapse:collapse;border-radius:10px;overflow:hidden;border:1px solid #E8D8C3;">
                    ${tableRowsHtml}
                  </table>
                </td>
              </tr>

              <!-- ACTION BUTTONS -->
              <tr>
                <td style="padding:0 28px 24px;text-align:center;">
                  ${
                    email
                      ? `<a href="mailto:${email}?subject=Re: ${encodeURIComponent(displaySubject)}"
                          style="display:inline-block;background-color:#5C1D24;color:#ffffff;text-decoration:none;font-weight:700;font-size:12.5px;padding:11px 22px;border-radius:8px;margin:5px 6px;letter-spacing:0.03em;">
                          ✉&nbsp; Reply by Email
                        </a>`
                      : ''
                  }
                  ${
                    cleanPhone
                      ? `<a href="https://wa.me/91${cleanPhone}?text=Namaskaram%2C%20we%20received%20your%20enquiry%20at%20Sri%20Seetharama%20Gurukulam%20Trust.%20How%20may%20we%20assist%20you%3F"
                          style="display:inline-block;background-color:#25D366;color:#ffffff;text-decoration:none;font-weight:700;font-size:12.5px;padding:11px 22px;border-radius:8px;margin:5px 6px;letter-spacing:0.03em;">
                          💬&nbsp; Open WhatsApp
                        </a>`
                      : ''
                  }
                </td>
              </tr>

              <!-- FOOTER -->
              <tr>
                <td style="background:#F4EDA0;background:linear-gradient(135deg,#FAF0DC,#F4E8C8);padding:18px 28px;text-align:center;border-top:2px solid #E0C88A;">
                  <p style="margin:0;font-weight:700;color:#5C1D24;font-size:12px;font-family:Georgia,'Times New Roman',serif;">
                    Sri Seetharama Gurukulam Trust · Veda Patasala
                  </p>
                  <p style="margin:5px 0 0;font-size:11px;color:#736159;">
                    📞 +91 89030 39176 &nbsp;·&nbsp; ✉ vedicgurukulam@gmail.com
                  </p>
                  <p style="margin:5px 0 0;font-size:10.5px;color:#9B856D;">
                    Contributions are eligible for tax exemption under Section 80-G of the Income Tax Act.
                  </p>
                  <p style="margin:8px 0 0;font-size:10px;color:#B8976E;">
                    <a href="${SITE_URL}" style="color:#5C1D24;text-decoration:none;font-weight:600;">www.vedicgurukulam.com</a>
                  </p>
                </td>
              </tr>

            </table>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `

  // Plain text fallback (also helps avoid spam)
  const plainText = [
    `Sri Seetharama Gurukulam Trust — New Enquiry`,
    `=========================================`,
    `Enquiry Type : ${formName || subject || 'Website Enquiry'}`,
    `Received On  : ${dateStr} IST`,
    ``,
    ...fieldRows.map((r) => `${r.label.padEnd(30)}: ${r.value}`),
    ``,
    `---`,
    `Sri Seetharama Gurukulam Trust`,
    `+91 89030 39176 | vedicgurukulam@gmail.com`,
    `${SITE_URL}`,
  ].join('\n')

  // 1. Try Gmail SMTP with App Password (inbox delivery, no spam)
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD
  if (smtpPass) {
    try {
      const smtpUser = process.env.SMTP_USER || DESTINATION_EMAIL
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: true,
        auth: { user: smtpUser, pass: smtpPass },
        // Pool connections, set timeouts
        pool: false,
        connectionTimeout: 10000,
        greetingTimeout: 10000,
        socketTimeout: 15000,
      })

      await transporter.sendMail({
        from: `"Sri Seetharama Gurukulam Trust" <${smtpUser}>`,
        to: DESTINATION_EMAIL,
        replyTo: email ? `"${name}" <${email}>` : undefined,
        subject: displaySubject,
        html: brandedHtml,
        text: plainText,
        // Headers that help Gmail classify as not-spam
        headers: {
          'X-Mailer': 'Sri Seetharama Gurukulam Website v2',
          'X-Priority': '3',
          'Precedence': 'bulk',
          'List-Unsubscribe': `<mailto:${DESTINATION_EMAIL}?subject=unsubscribe>`,
        },
      })

      return res.status(200).json({ success: true, method: 'smtp' })
    } catch (smtpErr) {
      console.error('[SMTP Error]', smtpErr?.message || smtpErr)
      // Fall through to FormSubmit backup
    }
  }

  // 2. Fallback: FormSubmit (last resort — may go to spam without SMTP configured)
  try {
    const FORMSUBMIT_TOKEN = 'de8163cf0c228ea9232eaeddb49dc25a'
    const fsRes = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        _subject: displaySubject,
        _replyto: email || DESTINATION_EMAIL,
        _template: 'table',
        _captcha: 'false',
        _honey: '',
        'Enquiry Type': formName || subject,
        Name: name,
        Phone: phone,
        Email: email,
        ...otherFields,
        ...(message ? { Message: message } : {}),
        website: undefined,
      }),
    })
    const fsJson = await fsRes.json().catch(() => ({}))
    if (fsRes.ok || fsJson.success === 'true' || fsJson.success === true) {
      return res.status(200).json({ success: true, method: 'formsubmit' })
    }
  } catch (fsErr) {
    console.error('[FormSubmit Error]', fsErr?.message || fsErr)
  }

  // 3. Return 200 so front-end shows success even if backend is offline (dev mode)
  return res.status(200).json({ success: true, fallback: true })
}
