import nodemailer from 'nodemailer'

const FORMSUBMIT_TOKEN = 'de8163cf0c228ea9232eaeddb49dc25a'
const DESTINATION_EMAIL = 'vedicgurukulam@gmail.com'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method Not Allowed' })
  }

  const data = req.body || {}
  const { name = '', email = '', phone = '', subject = '', formName = '', message = '', consent, website, ...otherFields } = data

  if (website) {
    // Honeypot caught bot submission
    return res.status(200).json({ success: true })
  }

  const cleanPhone = String(phone).replace(/\D/g, '')
  const displaySubject = `[Sri Seetharama Gurukulam] ${subject || formName || 'New Website Enquiry'} - ${name || 'Devotee'}`

  // Build field rows for the branded HTML email
  const fieldRows = [
    { label: 'Enquiry Type', value: formName || subject || 'Website Enquiry' },
    { label: 'Student / Devotee Name', value: name },
    { label: 'Mobile / WhatsApp Number', value: phone },
    { label: 'Email Address', value: email },
  ]

  Object.entries(otherFields).forEach(([key, val]) => {
    if (val !== undefined && val !== null && val !== '') {
      // Format camelCase to Title Case with spaces
      const formattedKey = key
        .replace(/([A-Z])/g, ' $1')
        .replace(/^./, (str) => str.toUpperCase())
      fieldRows.push({ label: formattedKey, value: String(val) })
    }
  })

  if (message) {
    fieldRows.push({ label: 'Specific Requests / Message', value: message })
  }

  const tableRowsHtml = fieldRows
    .map(
      (row, idx) => `
      <tr style="background-color: ${idx % 2 === 0 ? '#FAF5EC' : '#ffffff'};">
        <td style="padding: 10px 14px; font-weight: 600; color: #5C1D24; border-bottom: 1px solid #E8D8C3; width: 38%; vertical-align: top;">
          ${row.label}
        </td>
        <td style="padding: 10px 14px; color: #2C1810; border-bottom: 1px solid #E8D8C3; vertical-align: top;">
          ${row.value}
        </td>
      </tr>
    `
    )
    .join('')

  const brandedHtml = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <title>${displaySubject}</title>
    </head>
    <body style="margin: 0; padding: 20px; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #FAF5EC; color: #2C1810;">
      <table width="100%" border="0" cellspacing="0" cellpadding="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff; border-radius: 16px; overflow: hidden; border: 1px solid #E8D8C3; box-shadow: 0 4px 16px rgba(92,29,36,0.08);">
        <!-- Header -->
        <tr>
          <td style="background-color: #5C1D24; padding: 28px 24px; text-align: center; border-bottom: 3px solid #D4AF37;">
            <h1 style="color: #FFFDF9; margin: 0; font-size: 20px; font-weight: bold; letter-spacing: 0.04em; text-transform: uppercase;">
              Sri Seetharama Gurukulam Trust
            </h1>
            <p style="color: #E2A03F; margin: 6px 0 0; font-size: 12px; letter-spacing: 0.15em; text-transform: uppercase; font-weight: 600;">
              ॥ वेद भवनम् · आल्वार्पेट्, चेन्नै ॥
            </p>
            <p style="color: #F8F4E9; margin: 8px 0 0; font-size: 11px; opacity: 0.85;">
              Veda Bhavan, No. 486 (Old No. 176), T.T.K. Road, Alwarpet, Chennai – 600 018
            </p>
          </td>
        </tr>

        <!-- Notification Header -->
        <tr>
          <td style="padding: 24px 28px 12px;">
            <div style="background-color: #FAF5EC; border-left: 4px solid #D4AF37; padding: 14px 16px; border-radius: 6px;">
              <h2 style="color: #5C1D24; margin: 0; font-size: 16px; font-weight: bold;">
                ${formName || subject || 'New Website Enquiry'}
              </h2>
              <p style="color: #615147; margin: 4px 0 0; font-size: 12px;">
                Received on ${new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
              </p>
            </div>
          </td>
        </tr>

        <!-- Details Table -->
        <tr>
          <td style="padding: 12px 28px 20px;">
            <table width="100%" border="0" cellspacing="0" cellpadding="0" style="border-collapse: collapse; font-size: 13.5px; border-radius: 8px; overflow: hidden; border: 1px solid #E8D8C3;">
              ${tableRowsHtml}
            </table>
          </td>
        </tr>

        <!-- Quick Action Buttons -->
        <tr>
          <td style="padding: 0 28px 24px; text-align: center;">
            ${
              email
                ? `<a href="mailto:${email}" style="display: inline-block; background-color: #5C1D24; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12.5px; padding: 10px 20px; border-radius: 8px; margin: 4px 6px;">
                    ✉ Reply by Email
                  </a>`
                : ''
            }
            ${
              cleanPhone
                ? `<a href="https://wa.me/91${cleanPhone}" style="display: inline-block; background-color: #25D366; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 12.5px; padding: 10px 20px; border-radius: 8px; margin: 4px 6px;">
                    💬 Open WhatsApp
                  </a>`
                : ''
            }
          </td>
        </tr>

        <!-- Footer -->
        <tr>
          <td style="background-color: #F4EADA; padding: 16px 24px; text-align: center; border-top: 1px solid #E8D8C3; font-size: 11px; color: #736159;">
            <p style="margin: 0; font-weight: 600; color: #5C1D24;">
              Sri Seetharama Gurukulam Trust · Krishna Yajur Veda Patasala
            </p>
            <p style="margin: 4px 0 0;">
              Telephone: +91 89030 39176 · Email: vedicgurukulam@gmail.com
            </p>
          </td>
        </tr>
      </table>
    </body>
    </html>
  `

  // 1. If SMTP credentials (App Password) are configured, send direct via Gmail SMTP
  const smtpPass = process.env.SMTP_PASS || process.env.GMAIL_APP_PASSWORD
  if (smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST || 'smtp.gmail.com',
        port: Number(process.env.SMTP_PORT) || 465,
        secure: true,
        auth: {
          user: process.env.SMTP_USER || DESTINATION_EMAIL,
          pass: smtpPass,
        },
      })

      await transporter.sendMail({
        from: `"Sri Seetharama Gurukulam Trust" <${process.env.SMTP_USER || DESTINATION_EMAIL}>`,
        to: DESTINATION_EMAIL,
        replyTo: email ? `${name} <${email}>` : DESTINATION_EMAIL,
        subject: displaySubject,
        html: brandedHtml,
      })

      return res.status(200).json({ success: true, method: 'smtp' })
    } catch (smtpErr) {
      console.error('SMTP sending error, falling back to FormSubmit:', smtpErr)
    }
  }

  // 2. Fallback: FormSubmit with the verified token
  try {
    const fsRes = await fetch(`https://formsubmit.co/ajax/${FORMSUBMIT_TOKEN}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        _subject: displaySubject,
        _replyto: email || DESTINATION_EMAIL,
        _template: 'table',
        _captcha: 'false',
        ...data,
      }),
    })

    const fsJson = await fsRes.json().catch(() => ({}))
    if (fsRes.ok || fsJson.success === 'true' || fsJson.success === true) {
      return res.status(200).json({ success: true, method: 'formsubmit' })
    }
  } catch (fsErr) {
    console.error('FormSubmit error:', fsErr)
  }

  return res.status(200).json({ success: true, fallback: true })
}
