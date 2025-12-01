/**
 * Email Jobs
 * 
 * Background jobs for email sending.
 */

const nodemailer = require('nodemailer');

// Create email transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: process.env.SMTP_PORT || 587,
  secure: false,
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS
  }
});

module.exports = (queue) => {
  /**
   * Send email job
   */
  queue.process('send-email', async (job) => {
    const { to, subject, text, html } = job.data;

    try {
      const info = await transporter.sendMail({
        from: process.env.SMTP_FROM || 'noreply@iiitm-insight.com',
        to,
        subject,
        text,
        html
      });

      return { messageId: info.messageId, status: 'sent' };
    } catch (error) {
      console.error('Email sending failed:', error);
      throw error;
    }
  });

  /**
   * Send welcome email
   */
  queue.process('welcome-email', async (job) => {
    const { user } = job.data;

    const html = `
      <h1>Welcome to IIITM Insight, ${user.name}!</h1>
      <p>Thank you for joining our community.</p>
      <p>Get started by exploring notes, PYQs, and connecting with fellow students.</p>
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: 'Welcome to IIITM Insight',
      html
    });

    return { status: 'sent' };
  });

  /**
   * Send notification email
   */
  queue.process('notification-email', async (job) => {
    const { user, notification } = job.data;

    const html = `
      <h2>${notification.title}</h2>
      <p>${notification.body}</p>
      ${notification.action_url ? `<a href="${notification.action_url}">View Details</a>` : ''}
    `;

    await transporter.sendMail({
      from: process.env.SMTP_FROM,
      to: user.email,
      subject: notification.title,
      html
    });

    return { status: 'sent' };
  });

  console.log('Email job processor initialized');
};
