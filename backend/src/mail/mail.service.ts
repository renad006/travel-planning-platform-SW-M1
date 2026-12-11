import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  createTestAccount,
  createTransport,
  getTestMessageUrl,
} from 'nodemailer';
import type { Transporter } from 'nodemailer';

export interface MailInput {
  to: string;
  subject: string;
  text: string;
}

// GEN-01-B: sends email through SMTP. In development, when no working SMTP login is
// configured, a temporary Ethereal test inbox is created automatically and the
// Preview URL of every email is printed in the console.
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly from: string;
  private readonly isProduction: boolean;
  private transporter: Transporter | null = null;
  private autoAccount = false;

  constructor(config: ConfigService) {
    const host = config.get<string>('mail.host');
    const user = config.get<string>('mail.user');
    const pass = config.get<string>('mail.pass');
    this.from =
      config.get<string>('mail.from') ??
      'Travel Platform <no-reply@travel-platform.local>';
    this.isProduction = process.env.NODE_ENV === 'production';

    if (host) {
      this.transporter = createTransport({
        host,
        port: config.get<number>('mail.port') ?? 587,
        auth: user && pass ? { user, pass } : undefined,
      });
    }
  }

  /** Creates a temporary Ethereal inbox (development only). */
  private async useEtherealAccount(): Promise<Transporter | null> {
    if (this.isProduction) return null;
    const account = await createTestAccount();
    this.transporter = createTransport({
      host: account.smtp.host,
      port: account.smtp.port,
      secure: account.smtp.secure,
      auth: { user: account.user, pass: account.pass },
    });
    this.autoAccount = true;
    this.logger.log(
      `Using a temporary Ethereal test inbox (${account.user}). Preview links are printed with each email.`,
    );
    return this.transporter;
  }

  /** Never throws: a mail failure must not break the request that triggered it. */
  async send(input: MailInput): Promise<void> {
    try {
      const transporter = this.transporter ?? (await this.useEtherealAccount());
      if (!transporter) {
        this.logger.warn('MAIL_HOST is not set: emails will be skipped');
        return;
      }
      const message = {
        from: this.from,
        to: input.to,
        subject: input.subject,
        text: input.text,
      };
      const deliver = (t: Transporter) => t.sendMail(message);

      let info: Awaited<ReturnType<typeof deliver>>;
      try {
        info = await deliver(transporter);
      } catch (error) {
        // Wrong SMTP login in development: retry once with a temporary Ethereal inbox.
        const fallback =
          (error as { code?: string }).code === 'EAUTH' && !this.autoAccount
            ? await this.useEtherealAccount()
            : null;
        if (!fallback) throw error;
        this.logger.warn(
          'SMTP login was rejected: retrying with a temporary Ethereal test inbox',
        );
        info = await deliver(fallback);
      }

      const preview = getTestMessageUrl(info);
      this.logger.log(
        `Email sent to ${input.to}${preview ? ` (preview: ${preview})` : ''}`,
      );
    } catch (error) {
      this.logger.warn(
        `Email to ${input.to} failed: ${(error as Error).message}`,
      );
    }
  }
}