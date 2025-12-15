import nodemailer, { Transporter, SendMailOptions } from 'nodemailer';
import { config } from '../config';
import { Business } from '../types/business';
import { generateEmailTemplate } from '../templates/email-template';

let transporter: Transporter | null = null;

/**
 * Initializes the email transporter
 */
function getTransporter(): Transporter {
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: config.smtp.host,
      port: config.smtp.port,
      secure: config.smtp.port === 465, // true for 465, false for other ports
      auth: {
        user: config.smtp.user,
        pass: config.smtp.password,
      },
    });
  }
  return transporter;
}

/**
 * Verifies SMTP connection
 */
export async function verifyEmailConnection(): Promise<boolean> {
  try {
    const transporter = getTransporter();
    await transporter.verify();
    console.log('SMTP server is ready to send emails');
    return true;
  } catch (error) {
    console.error('SMTP verification failed:', error);
    return false;
  }
}

/**
 * Validates email address format
 */
function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email.trim());
}

/**
 * Sends an email to a business
 */
export async function sendEmailToBusiness(business: Business): Promise<{
  success: boolean;
  error?: string;
}> {
  if (!business.email || !isValidEmail(business.email)) {
    return {
      success: false,
      error: 'Invalid email address',
    };
  }

  try {
    const transporter = getTransporter();
    const template = generateEmailTemplate(business);

    const mailOptions: SendMailOptions = {
      from: config.smtp.from,
      to: business.email,
      subject: template.subject,
      text: template.text,
      html: template.html,
      replyTo: config.smtp.from,
    };

    const info = await transporter.sendMail(mailOptions);
    
    console.log(`Email sent successfully to ${business.email} (Message ID: ${info.messageId})`);
    
    return {
      success: true,
    };
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error';
    console.error(`Failed to send email to ${business.email}:`, errorMessage);
    
    return {
      success: false,
      error: errorMessage,
    };
  }
}

/**
 * Sends emails to multiple businesses with rate limiting
 */
export async function sendEmailsToBusinesses(
  businesses: Business[],
  delayBetweenEmails: number = 2000 // 2 seconds default delay
): Promise<Business[]> {
  const results: Business[] = [];

  for (let i = 0; i < businesses.length; i++) {
    const business = businesses[i];
    console.log(`Sending email ${i + 1}/${businesses.length} to ${business.name}...`);

    const result = await sendEmailToBusiness(business);
    
    const updatedBusiness: Business = {
      ...business,
      emailSent: result.success,
      emailSentAt: result.success ? new Date().toISOString() : undefined,
      emailStatus: result.success ? 'success' : 'failed',
      errorMessage: result.error,
    };

    results.push(updatedBusiness);

    // Add delay between emails to avoid rate limiting
    if (i < businesses.length - 1 && delayBetweenEmails > 0) {
      await new Promise((resolve) => setTimeout(resolve, delayBetweenEmails));
    }
  }

  return results;
}

