import { emailTheme } from './emailTheme.js'

export const Button = ({ label, href, color }) => {
  const bgColor = color ?? emailTheme.colors.text

  return `
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"
           style="margin: 32px auto;">
      <tr>
        <td align="center" valign="middle"
            bgcolor="${bgColor}"
            style="background-color: ${bgColor};
                   border-radius: 10px;
                   padding: 0;">
          <a href="${href}"
             target="_blank"
             style="display: inline-block;
                    padding: 16px 40px;
                    font-family: ${emailTheme.fonts.body};
                    font-size: 15px;
                    font-weight: 700;
                    color: #0a0a0a !important;
                    text-decoration: none !important;
                    border-radius: 10px;
                    letter-spacing: 0.3px;
                    mso-padding-alt: 16px 40px;
                    line-height: 1;">
            <!--[if mso]>&nbsp;&nbsp;<![endif]-->
            ${label}
            <!--[if mso]>&nbsp;&nbsp;<![endif]-->
          </a>
        </td>
      </tr>
    </table>
  `
}

export const DetailBox = ({ rows, accentColor }) => {
  const accent = accentColor ?? emailTheme.colors.accent

  const html = rows
    .filter((r) => r && r.value !== null && r.value !== undefined && r.value !== '')
    .map((r, i, arr) => {
      const isLast = i === arr.length - 1
      const borderStyle = isLast ? '' : `border-bottom: 1px solid ${emailTheme.colors.border};`
      return `
        <tr>
          <td style="padding: 12px 0; color: ${emailTheme.colors.textMuted};
                     font-family: ${emailTheme.fonts.body};
                     font-size: 13px; vertical-align: top; width: 130px;
                     ${borderStyle}">
            ${r.label}
          </td>
          <td style="padding: 12px 0; color: ${emailTheme.colors.text};
                     font-family: ${emailTheme.fonts.body};
                     font-size: 14px; font-weight: 600; vertical-align: top;
                     ${borderStyle}">
            ${r.value}
          </td>
        </tr>
      `
    })
    .join('')

  return `
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"
           bgcolor="${emailTheme.colors.detailBg}"
           style="width: 100%; background-color: ${emailTheme.colors.detailBg};
                  border: 1px solid ${emailTheme.colors.detailBorder};
                  border-left: 4px solid ${accent};
                  border-radius: 10px; margin: 24px 0;">
      <tr>
        <td style="padding: 8px 24px;">
          <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%;">
            ${html}
          </table>
        </td>
      </tr>
    </table>
  `
}

export const Callout = ({ text, color, icon }) => {
  const bgMap = {
    success: '#0e2a17',
    warning: '#2a1f0a',
    danger : '#2a0e0e',
    info   : '#0e1a2a',
  }
  const borderMap = {
    success: '#14532d',
    warning: '#713f12',
    danger : '#7f1d1d',
    info   : '#1e3a8a',
  }
  const textMap = {
    success: '#4ade80',
    warning: '#fbbf24',
    danger : '#f87171',
    info   : '#60a5fa',
  }

  return `
    <table cellpadding="0" cellspacing="0" border="0" role="presentation"
           style="width: 100%; margin: 24px 0;">
      <tr>
        <td bgcolor="${bgMap[color] ?? bgMap.info}"
            style="padding: 16px 20px;
                   background-color: ${bgMap[color] ?? bgMap.info};
                   border: 1px solid ${borderMap[color] ?? borderMap.info};
                   border-radius: 10px;
                   color: ${textMap[color] ?? textMap.info};
                   font-family: ${emailTheme.fonts.body};
                   font-size: 13px; line-height: 1.6;">
          ${icon ? `<span style="margin-right: 8px; font-size: 14px;">${icon}</span>` : ''}<span style="color: ${textMap[color] ?? textMap.info};">${text}</span>
        </td>
      </tr>
    </table>
  `
}

export const Paragraph = (text) => `
  <p style="margin: 14px 0;
            font-family: ${emailTheme.fonts.body};
            font-size: 15px; line-height: 1.7;
            color: ${emailTheme.colors.text};">
    ${text}
  </p>
`

export const Heading = (text) => `
  <h1 class="heading"
      style="margin: 0 0 16px 0;
             font-family: ${emailTheme.fonts.body};
             font-size: 26px; font-weight: 700;
             color: ${emailTheme.colors.text};
             letter-spacing: -0.02em;
             line-height: 1.25;">
    ${text}
  </h1>
`

export const Divider = () => `
  <hr style="border: none;
             border-top: 1px solid ${emailTheme.colors.border};
             margin: 28px 0;" />
`