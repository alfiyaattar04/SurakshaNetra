const nodemailer = require('nodemailer');

class EmailService {
  constructor() {
    // Configure email transporter (using Gmail as example)
    // In production, use environment variables for credentials
    this.transporter = nodemailer.createTransporter({
      service: 'gmail',
      auth: {
        user: process.env.EMAIL_USER || 'surakshanetra@gmail.com',
        pass: process.env.EMAIL_PASS || 'your-app-password'
      }
    });
  }

  async sendContactConfirmationEmails(emailData) {
    try {
      const { user, hacker, project } = emailData;

      // Generate email content
      const userEmailContent = this.generateUserConfirmationEmail(emailData);
      const hackerEmailContent = this.generateHackerNotificationEmail(emailData);

      // Send email to user (confirmation)
      const userEmailResult = await this.transporter.sendMail({
        from: '"SurakshaNetra" <surakshanetra@gmail.com>',
        to: user.email,
        subject: userEmailContent.subject,
        html: userEmailContent.html
      });

      // Send email to hacker (notification)
      const hackerEmailResult = await this.transporter.sendMail({
        from: '"SurakshaNetra" <surakshanetra@gmail.com>',
        to: hacker.email,
        subject: hackerEmailContent.subject,
        html: hackerEmailContent.html
      });

      return {
        success: true,
        userEmailId: userEmailResult.messageId,
        hackerEmailId: hackerEmailResult.messageId,
        message: 'Emails sent successfully to both parties'
      };

    } catch (error) {
      console.error('Email sending error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  generateUserConfirmationEmail(emailData) {
    const { user, hacker, project } = emailData;
    
    return {
      subject: `✅ Contact Request Sent - ${hacker.name} | SurakshaNetra`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #667eea; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }
            h1 { margin: 0; font-size: 24px; }
            h2 { color: #333; margin-top: 0; }
            h3 { color: #667eea; margin-bottom: 10px; }
            .highlight { background: #f0f0f0; padding: 10px; border-radius: 4px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🛡️ SurakshaNetra</h1>
            <p>Contact Request Confirmation</p>
          </div>
          <div class="content">
            <h2>Dear ${user.name},</h2>
            <p>Thank you for using SurakshaNetra's Ethical Hacker Marketplace. Your contact request has been successfully sent to <strong>${hacker.name}</strong>.</p>
            
            <div class="info-box">
              <h3>🎯 Ethical Hacker Details</h3>
              <p><strong>Name:</strong> ${hacker.name}</p>
              <p><strong>Title:</strong> ${hacker.title}</p>
              <p><strong>Hourly Rate:</strong> ₹${hacker.hourlyRate}</p>
              <p><strong>Expected Response:</strong> ${hacker.responseTime}</p>
            </div>

            <div class="info-box">
              <h3>📋 Your Project Requirements</h3>
              <p><strong>Project Type:</strong> ${project.type || 'Not specified'}</p>
              <p><strong>Budget Range:</strong> ${project.budget || 'Not specified'}</p>
              <p><strong>Timeline:</strong> ${project.timeline || 'Not specified'}</p>
              <p><strong>Description:</strong></p>
              <div class="highlight">${project.description}</div>
            </div>

            <div class="info-box">
              <h3>📞 Your Contact Information</h3>
              <p><strong>Name:</strong> ${user.name}</p>
              <p><strong>Email:</strong> ${user.email}</p>
              <p><strong>Company:</strong> ${user.company || 'Not specified'}</p>
            </div>

            <div class="info-box">
              <h3>🔄 What happens next?</h3>
              <ul>
                <li>${hacker.name} will receive your contact request immediately</li>
                <li>They typically respond within <strong>${hacker.responseTime}</strong></li>
                <li>You'll receive a detailed proposal and timeline</li>
                <li>Payment and project management will be handled through our secure platform</li>
              </ul>
            </div>

            <p>If you don't hear back within the expected timeframe, please contact our support team at support@surakshanetra.com</p>
            
            <div style="text-align: center;">
              <a href="http://localhost:3000/ethical-hackers" class="button">View More Ethical Hackers</a>
            </div>
          </div>
          <div class="footer">
            <p>This email was sent from SurakshaNetra Ethical Hacker Marketplace</p>
            <p>© 2025 SurakshaNetra - Securing India's Digital Future</p>
            <p>If you have any questions, contact us at support@surakshanetra.com</p>
          </div>
        </body>
        </html>
      `
    };
  }

  generateHackerNotificationEmail(emailData) {
    const { user, hacker, project } = emailData;
    
    return {
      subject: `🚨 New Project Inquiry - ${project.type || 'Security Project'} | SurakshaNetra`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }
            .header { background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }
            .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }
            .info-box { background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #f5576c; }
            .urgent { background: #fff3cd; border-left-color: #ffc107; }
            .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
            .button { display: inline-block; background: #f5576c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 5px; }
            .button.secondary { background: #6c757d; }
            h1 { margin: 0; font-size: 24px; }
            h2 { color: #333; margin-top: 0; }
            h3 { color: #f5576c; margin-bottom: 10px; }
            .highlight { background: #f0f0f0; padding: 10px; border-radius: 4px; margin: 10px 0; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>🛡️ SurakshaNetra</h1>
            <p>New Project Inquiry</p>
          </div>
          <div class="content">
            <h2>Hello ${hacker.name},</h2>
            <p>Great news! You have received a new project inquiry through SurakshaNetra's Ethical Hacker Marketplace.</p>
            
            ${project.timeline === 'urgent' ? '<div class="info-box urgent"><h3>⚡ URGENT PROJECT</h3><p>This client needs immediate assistance within 1 week!</p></div>' : ''}

            <div class="info-box">
              <h3>👤 Client Information</h3>
              <p><strong>Name:</strong> ${user.name}</p>
              <p><strong>Email:</strong> ${user.email}</p>
              <p><strong>Company:</strong> ${user.company || 'Individual/Startup'}</p>
            </div>

            <div class="info-box">
              <h3>🎯 Project Details</h3>
              <p><strong>Project Type:</strong> ${project.type || 'Not specified'}</p>
              <p><strong>Budget Range:</strong> ${project.budget || 'To be discussed'}</p>
              <p><strong>Timeline:</strong> ${project.timeline || 'Flexible'}</p>
              <p><strong>Your Hourly Rate:</strong> ₹${hacker.hourlyRate}/hour</p>
            </div>

            <div class="info-box">
              <h3>📝 Project Description</h3>
              <div class="highlight">${project.description}</div>
            </div>

            <div class="info-box">
              <h3>⏰ Response Expectations</h3>
              <p>The client expects a response within <strong>${hacker.responseTime}</strong> based on your profile settings.</p>
              <p>Quick responses increase your chances of securing the project!</p>
            </div>

            <div class="info-box">
              <h3>🚀 Recommended Next Steps</h3>
              <ol>
                <li>Review the project requirements carefully</li>
                <li>Prepare a detailed proposal with timeline and deliverables</li>
                <li>Contact the client within your promised response time</li>
                <li>Discuss project scope and finalize terms</li>
              </ol>
            </div>

            <div style="text-align: center; margin: 20px 0;">
              <a href="mailto:${user.email}?subject=Re: ${project.type || 'Security Project'} Project Inquiry&body=Dear ${user.name},%0D%0A%0D%0AThank you for your interest in my cybersecurity services. I have reviewed your project requirements and would like to discuss this opportunity further.%0D%0A%0D%0ABest regards,%0D%0A${hacker.name}" class="button">Reply to Client</a>
              <a href="http://localhost:3000/ethical-hackers" class="button secondary">View Dashboard</a>
            </div>
          </div>
          <div class="footer">
            <p>This inquiry was sent through SurakshaNetra Ethical Hacker Marketplace</p>
            <p>© 2025 SurakshaNetra - Connecting Security Professionals</p>
            <p>For support, contact us at support@surakshanetra.com</p>
          </div>
        </body>
        </html>
      `
    };
  }

  // Test email configuration
  async testEmailConnection() {
    try {
      await this.transporter.verify();
      return { success: true, message: 'Email service is ready' };
    } catch (error) {
      return { success: false, error: error.message };
    }
  }
}

module.exports = new EmailService();
