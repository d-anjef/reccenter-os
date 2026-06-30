import { emailTheme, headerColorForTenant } from './emailTheme.js'
import { getTenantInitial } from './buildTenantUrl.js'

const renderHeader = (tenant) => {
  const tenantName  = tenant?.name ?? 'RecCenter'
  const tagline     = tenant?.branding?.tagline ?? ''
  const accentColor = headerColorForTenant(tenant)
  const initial     = getTenantInitial(tenant)

  return `
    <tr>
      <td style="padding: 36px 36px 28px;
                 background-color: ${emailTheme.colors.headerBg};
                 border-bottom: 1px solid ${emailTheme.colors.border};">
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%;">
          <tr>
            <td width="56" style="vertical-align: middle; width: 56px;">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  <td width="52" height="52" align="center" valign="middle"
                      bgcolor="${accentColor}"
                      style="width: 52px; height: 52px;
                             background-color: ${accentColor};
                             border-radius: 12px;
                             text-align: center; vertical-align: middle;
                             color: #ffffff;
                             font-family: ${emailTheme.fonts.body};
                             font-size: 24px; font-weight: 800;
                             line-height: 52px;
                             mso-line-height-rule: exactly;">
                    ${initial}
                  </td>
                </tr>
              </table>
            </td>
            <td style="vertical-align: middle; padding-left: 16px;">
              <div style="font-family: ${emailTheme.fonts.body};
                          font-size: 18px; font-weight: 700;
                          color: ${emailTheme.colors.text};
                          letter-spacing: -0.02em;
                          line-height: 1.2; margin: 0;">
                ${tenantName}
              </div>
              ${tagline ? `
                <div style="font-family: ${emailTheme.fonts.body};
                            font-size: 12px; color: ${emailTheme.colors.textMuted};
                            margin-top: 4px; line-height: 1.4;">
                  ${tagline}
                </div>
              ` : ''}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  `
}

const renderFooter = (tenant) => {
  const tenantName = tenant?.name ?? 'RecCenter'
  const phone      = tenant?.phone
  const email      = tenant?.email
  const address    = [tenant?.address, tenant?.city].filter(Boolean).join(', ')

  const facebook  = tenant?.socialLinks?.facebook
  const instagram = tenant?.socialLinks?.instagram

  return `
    <tr>
      <td style="padding: 32px 36px;
                 background-color: ${emailTheme.colors.footerBg};
                 border-top: 1px solid ${emailTheme.colors.border};">
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" style="width: 100%;">
          <tr>
            <td style="font-family: ${emailTheme.fonts.body};
                       font-size: 14px; font-weight: 700;
                       color: ${emailTheme.colors.text};
                       padding-bottom: 10px;">
              ${tenantName}
            </td>
          </tr>

          ${address ? `
          <tr>
            <td style="font-family: ${emailTheme.fonts.body};
                       font-size: 12px; color: ${emailTheme.colors.textMuted};
                       line-height: 1.7; padding: 2px 0;">
              ${address}
            </td>
          </tr>
          ` : ''}

          ${phone ? `
          <tr>
            <td style="font-family: ${emailTheme.fonts.body};
                       font-size: 12px; color: ${emailTheme.colors.textMuted};
                       line-height: 1.7; padding: 2px 0;">
              ${phone}
            </td>
          </tr>
          ` : ''}

          ${email ? `
          <tr>
            <td style="font-family: ${emailTheme.fonts.body};
                       font-size: 12px; line-height: 1.7; padding: 2px 0;">
              <a href="mailto:${email}" style="color: ${emailTheme.colors.textMuted}; text-decoration: none;">
                ${email}
              </a>
            </td>
          </tr>
          ` : ''}

          ${(facebook || instagram) ? `
          <tr>
            <td style="padding: 16px 0 4px;">
              <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                <tr>
                  ${facebook ? `
                  <td style="padding-right: 8px;">
                    <a href="${facebook}" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                        <tr>
                          <td width="32" height="32" align="center" valign="middle"
                              bgcolor="${emailTheme.colors.border}"
                              style="width: 32px; height: 32px;
                                     background-color: ${emailTheme.colors.border};
                                     border-radius: 8px;
                                     color: ${emailTheme.colors.text};
                                     font-family: ${emailTheme.fonts.body};
                                     font-size: 13px; font-weight: 700;
                                     line-height: 32px;
                                     mso-line-height-rule: exactly;
                                     text-align: center;">
                            f
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  ` : ''}
                  ${instagram ? `
                  <td style="padding-right: 8px;">
                    <a href="${instagram}" style="text-decoration: none;">
                      <table cellpadding="0" cellspacing="0" border="0" role="presentation">
                        <tr>
                          <td width="32" height="32" align="center" valign="middle"
                              bgcolor="${emailTheme.colors.border}"
                              style="width: 32px; height: 32px;
                                     background-color: ${emailTheme.colors.border};
                                     border-radius: 8px;
                                     color: ${emailTheme.colors.text};
                                     font-family: ${emailTheme.fonts.body};
                                     font-size: 11px; font-weight: 700;
                                     line-height: 32px;
                                     mso-line-height-rule: exactly;
                                     text-align: center;">
                            IG
                          </td>
                        </tr>
                      </table>
                    </a>
                  </td>
                  ` : ''}
                </tr>
              </table>
            </td>
          </tr>
          ` : ''}
        </table>
      </td>
    </tr>
    <tr>
      <td align="center" style="padding: 18px 36px;
                                background-color: ${emailTheme.colors.pageBg};
                                text-align: center;
                                border-top: 1px solid ${emailTheme.colors.border};">
        <a href="https://reccenteros.xyz" style="text-decoration: none;">
          <span style="font-family: ${emailTheme.fonts.body};
                       font-size: 11px; color: ${emailTheme.colors.textDim};
                       letter-spacing: 0.5px;">
            Powered by
          </span>
          <span style="font-family: ${emailTheme.fonts.body};
                       font-size: 11px; color: ${emailTheme.colors.text};
                       font-weight: 700; letter-spacing: 0.5px;">
            &nbsp;RecCenterOS
          </span>
        </a>
      </td>
    </tr>
  `
}

export const renderEmail = ({ subject, body, tenant }) => `<!DOCTYPE html>
<html lang="en" xmlns="http://www.w3.org/1999/xhtml" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta http-equiv="X-UA-Compatible" content="IE=edge" />
  <meta name="x-apple-disable-message-reformatting" />
  <meta name="color-scheme" content="dark" />
  <meta name="supported-color-schemes" content="dark" />
  <title>${subject}</title>
  <!--[if mso]>
  <noscript>
    <xml>
      <o:OfficeDocumentSettings>
        <o:PixelsPerInch>96</o:PixelsPerInch>
      </o:OfficeDocumentSettings>
    </xml>
  </noscript>
  <![endif]-->
  <style>
    body, table, td { font-family: ${emailTheme.fonts.body}; }
    @media only screen and (max-width: 620px) {
      .container { width: 100% !important; }
      .padding   { padding: 28px 24px !important; }
      .heading   { font-size: 22px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0;
             background-color: ${emailTheme.colors.pageBg};
             font-family: ${emailTheme.fonts.body};
             -webkit-font-smoothing: antialiased;
             -webkit-text-size-adjust: 100%;
             -ms-text-size-adjust: 100%;">

  <div style="display:none;font-size:1px;color:${emailTheme.colors.pageBg};line-height:1px;max-height:0px;max-width:0px;opacity:0;overflow:hidden;">
    ${subject}
  </div>

  <table cellpadding="0" cellspacing="0" border="0" role="presentation"
         bgcolor="${emailTheme.colors.pageBg}"
         style="width: 100%; background-color: ${emailTheme.colors.pageBg};">
    <tr>
      <td align="center" style="padding: 32px 16px;">
        <table cellpadding="0" cellspacing="0" border="0" role="presentation" class="container"
               bgcolor="${emailTheme.colors.cardBg}"
               style="width: 100%; max-width: 600px;
                      background-color: ${emailTheme.colors.cardBg};
                      border-radius: 16px;
                      overflow: hidden;
                      border: 1px solid ${emailTheme.colors.border};">
          ${renderHeader(tenant)}
          <tr>
            <td class="padding" bgcolor="${emailTheme.colors.cardBg}"
                style="padding: 40px 40px;
                       background-color: ${emailTheme.colors.cardBg};">
              ${body}
            </td>
          </tr>
          ${renderFooter(tenant)}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`