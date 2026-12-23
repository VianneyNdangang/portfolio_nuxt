import nodemailer from 'nodemailer'
import { logger } from './logger'

export interface MailConfig {
  host: string
  port: number
  secure: boolean
  user: string
  password: string
  from: string
  appEnv: string
}

export function maskEmail(email: string): string {
  const [local, domain] = email.split('@')
  if (!local || !domain) return '***'
  const visible = local.length <= 2 ? local.slice(0, 1) : local.slice(0, 2)
  return `${visible}***@${domain}`
}

function resolveMailConfig(): MailConfig {
  const config = useRuntimeConfig()
  return {
    host: config.smtpHost || '',
    port: Number(config.smtpPort || 587),
    secure: Boolean(config.smtpSecure),
    user: config.smtpUser || '',
    password: config.smtpPassword || '',
    from: config.smtpFrom || 'noreply@portfolio.local',
    appEnv: config.appEnv || 'development',
  }
}

export async function sendTwoFactorCodeEmail(
  toEmail: string,
  code: string,
  expiresMinutes = 10,
  overrideConfig?: MailConfig,
): Promise<{ delivered: boolean; devFallback: boolean }> {
  const cfg = overrideConfig || resolveMailConfig()

  if (!cfg.host) {
    if (cfg.appEnv !== 'production') {
      logger.warn('SMTP non configuré : code de confirmation affiché uniquement en développement.', {
        to: maskEmail(toEmail),
        devCode: code,
        expiresMinutes,
      })
      return { delivered: false, devFallback: true }
    }
    throw new Error('Le serveur SMTP n’est pas configuré pour envoyer le code de vérification.')
  }

  const port = Number(cfg.port || 587)
  const secure = port === 465 ? true : Boolean(cfg.secure)

  if (!cfg.user || !cfg.password) {
    if (cfg.appEnv !== 'production') {
      logger.warn('Mot de passe SMTP manquant : code affiché uniquement en développement.', {
        to: maskEmail(toEmail),
        devCode: code,
        expiresMinutes,
      })
      return { delivered: false, devFallback: true }
    }
    throw new Error('Les identifiants SMTP ne sont pas complets.')
  }

  const transporter = nodemailer.createTransport({
    host: cfg.host,
    port,
    secure,
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    auth: { user: cfg.user, pass: cfg.password },
  })

  const text = [
    'Code de connexion à l’administration de ton portfolio :',
    '',
    code,
    '',
    `Ce code expire dans ${expiresMinutes} minutes.`,
    'Si tu n’es pas à l’origine de cette demande, change ton mot de passe.',
  ].join('\n')

  const html = `
    <div style="background:#0E0E0F;color:#F2EFEA;font-family:Inter,Arial,sans-serif;padding:32px;">
      <div style="max-width:460px;margin:0 auto;background:#151517;border:1px solid rgba(201,162,75,0.35);border-radius:10px;padding:28px;">
        <p style="font-size:12px;letter-spacing:0.18em;text-transform:uppercase;color:#C9A24B;margin:0 0 12px;">
          Administration
        </p>
        <h1 style="font-size:20px;font-weight:600;margin:0 0 16px;color:#F2EFEA;">
          Code de confirmation
        </h1>
        <p style="font-size:14px;color:#A9A59D;line-height:1.6;margin:0 0 20px;">
          Utilise le code ci-dessous pour terminer ta connexion. Il expire dans ${expiresMinutes} minutes.
        </p>
        <div style="background:#0E0E0F;border:1px solid rgba(201,162,75,0.45);border-radius:8px;padding:16px;text-align:center;font-size:28px;font-weight:600;letter-spacing:0.28em;color:#C9A24B;">
          ${code}
        </div>
        <p style="font-size:12px;color:#87837B;margin:20px 0 0;line-height:1.5;">
          Si tu n’es pas à l’origine de cette demande, ignore cet e-mail et change ton mot de passe.
        </p>
      </div>
    </div>
  `

  await transporter.sendMail({
    from: cfg.from,
    to: toEmail,
    subject: `Code de confirmation : ${code}`,
    text,
    html,
  })

  return { delivered: true, devFallback: false }
}
