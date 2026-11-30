import nodemailer from 'nodemailer'
import fs from 'fs'
import path from 'path'

const DESTINATION_EMAIL = 'vedicgurukulam@gmail.com'
const SITE_URL = 'https://www.vedicgurukulam.com'

/**
 * Builds the branded HTML email and sends it via Gmail SMTP
 */
export async function sendEnquiryEmail(data) {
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

  if (website) return { success: true }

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

  // Format form rows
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
        <td style="padding: 12px 18px; font-weight: 700; color: #5C1D24; border-bottom: 1px solid #E8D8C3; width: 36%; vertical-align: top; font-size: 13px;">
          ${row.label}
        </td>
        <td style="padding: 12px 18px; color: #2C1810; border-bottom: 1px solid #E8D8C3; vertical-align: top; font-size: 13px;">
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
    </head>
    <body style="margin:0;padding:0;background-color:#F4EDD8;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;">

      <div style="display:none;font-size:1px;color:#F4EDD8;line-height:1px;max-height:0;max-width:0;opacity:0;overflow:hidden;">
        New enquiry from ${name || 'Devotee'} — ${formName || subject} · Sri Seetharama Gurukulam Trust
      </div>

      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="background-color:#F4EDD8;padding:28px 12px;">
        <tr>
          <td align="center">
            <table width="600" border="0" cellspacing="0" cellpadding="0"
              style="max-width:600px;width:100%;background-color:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #D4AF37;box-shadow:0 6px 28px rgba(92,29,36,0.12);">

              <!-- HEADER: Royal Maroon & Gold with Website Logo -->
              <tr>
                <td style="background:linear-gradient(135deg,#6B2229 0%,#5C1D24 100%);padding:28px 24px 22px;text-align:center;border-bottom:4px solid #D4AF37;">
                  <table border="0" cellspacing="0" cellpadding="0" align="center" style="margin:0 auto 12px;">
                    <tr>
                      <td style="border:3px solid #D4AF37;border-radius:50%;padding:2px;background:#5C1D24;line-height:0;">
                        <img src="cid:gurukulam_logo"
                          alt="Sri Seetharama Gurukulam Logo"
                          width="76" height="76"
                          style="border-radius:50%;display:block;width:76px;height:76px;object-fit:cover;"
                        />
                      </td>
                    </tr>
                  </table>
                  <h1 style="color:#FAF5EC;margin:0;font-size:22px;font-weight:800;letter-spacing:0.04em;text-transform:uppercase;font-family:Georgia,'Times New Roman',serif;">
                    Sri Seetharama Gurukulam
                  </h1>
                  <p style="color:#D4AF37;margin:6px 0 0;font-size:11.5px;letter-spacing:0.22em;text-transform:uppercase;font-weight:700;">
                    ✦ VEDA PATASALA · TRUST ✦
                  </p>
                  <p style="color:#FAF5EC;margin:6px 0 0;font-size:11px;opacity:0.85;">
                    Veda Bhavan, No.&nbsp;486 (Old No.&nbsp;176), T.T.K. Road, Alwarpet, Chennai – 600 018
                  </p>
                </td>
              </tr>

              <!-- BANNER: Notification -->
              <tr>
                <td style="padding:22px 28px 10px;">
                  <table width="100%" border="0" cellspacing="0" cellpadding="0">
                    <tr>
                      <td style="background:#FAF5EC;border-left:4px solid #D4AF37;border-radius:8px;padding:14px 18px;">
                        <p style="margin:0;font-size:11px;color:#5C1D24;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">
                          📬 &nbsp;New Website Enquiry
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
                <td style="background:#FAF0DC;background:linear-gradient(135deg,#FAF0DC,#F4E8C8);padding:18px 28px;text-align:center;border-top:2px solid #E0C88A;">
                  <p style="margin:0;font-weight:700;color:#5C1D24;font-size:12.5px;font-family:Georgia,'Times New Roman',serif;">
                    Sri Seetharama Gurukulam Trust · Krishna Yajur Veda Patasala
                  </p>
                  <p style="margin:5px 0 0;font-size:11px;color:#736159;">
                    📞 +91 89030 39176 &nbsp;·&nbsp; ✉ vedicgurukulam@gmail.com
                  </p>
                  <p style="margin:5px 0 0;font-size:10.5px;color:#9B856D;">
                    Contributions are eligible for tax exemption under Section 80-G of the Income Tax Act.
                  </p>
                  <p style="margin:8px 0 0;font-size:10.5px;color:#5C1D24;">
                    <a href="${SITE_URL}" style="color:#5C1D24;text-decoration:none;font-weight:700;">www.vedicgurukulam.com</a>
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

  // Check for SMTP App Password in process.env
  let rawPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD || ''
  // Strip all whitespace/spaces if present (e.g. "kukn fpqw fban wvdw" -> "kuknfpqwfbanwvdw")
  const smtpPass = rawPass.replace(/\s+/g, '')

  if (smtpPass) {
    const smtpUser = process.env.SMTP_USER || DESTINATION_EMAIL
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST || 'smtp.gmail.com',
      port: Number(process.env.SMTP_PORT) || 465,
      secure: true,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    })

    // Find local logo file to attach as CID
    const logoPaths = [
      path.resolve(process.cwd(), 'public', 'logo-circle.png'),
      path.resolve(process.cwd(), 'public', 'favicon.png'),
    ]
    const logoPath = logoPaths.find((p) => fs.existsSync(p))

    const attachments = logoPath
      ? [
          {
            filename: 'gurukulam-logo.png',
            path: logoPath,
            cid: 'gurukulam_logo',
          },
        ]
      : []

    await transporter.sendMail({
      from: `"Sri Seetharama Gurukulam Trust" <${smtpUser}>`,
      to: DESTINATION_EMAIL,
      replyTo: email ? `"${name}" <${email}>` : undefined,
      subject: displaySubject,
      html: brandedHtml,
      text: plainText,
      attachments,
      headers: {
        'X-Mailer': 'Sri Seetharama Gurukulam Website Mailer',
        'X-Priority': '3',
      },
    })

    return { success: true, method: 'smtp' }
  }

  // Fallback to FormSubmit only if no SMTP credentials exist
  const FORMSUBMIT_TOKEN = 'de8163cf0c228ea9232eaeddb49dc25a'
  const fsRes = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
    body: JSON.stringify({
      _subject: displaySubject,
      _replyto: email || DESTINATION_EMAIL,
      _template: 'table',
      _captcha: 'false',
      'Enquiry Type': formName || subject,
      Name: name,
      Phone: phone,
      Email: email,
      ...otherFields,
      ...(message ? { Message: message } : {}),
    }),
  })
  const fsJson = await fsRes.json().catch(() => ({}))
  if (fsRes.ok || fsJson.success === 'true' || fsJson.success === true) {
    return { success: true, method: 'formsubmit' }
  }

  return { success: true, fallback: true }
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  try {
    const result = await sendEnquiryEmail(req.body || {})
    return res.status(200).json(result)
  } catch (err) {
    console.error('[send-enquiry error]', err)
    return res.status(500).json({ success: false, message: err.message })
  }
}
