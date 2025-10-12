from flask import Blueprint, request, jsonify
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from datetime import datetime
import logging

email_bp = Blueprint('email', __name__)

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

class EmailService:
    def __init__(self):
        # Email configuration (use environment variables in production)
        self.smtp_server = "smtp.gmail.com"
        self.smtp_port = 587
        self.email_user = os.getenv('EMAIL_USER', 'surakshanetra@gmail.com')
        self.email_password = os.getenv('EMAIL_PASS', 'your-app-password')
        
    def send_contact_confirmation_emails(self, email_data):
        """Send confirmation emails to both user and hacker"""
        try:
            user = email_data.get('user', {})
            hacker = email_data.get('hacker', {})
            project = email_data.get('project', {})
            
            # Generate email content
            user_email_content = self.generate_user_confirmation_email(email_data)
            hacker_email_content = self.generate_hacker_notification_email(email_data)
            
            # Send email to user
            user_result = self.send_email(
                to_email=user.get('email'),
                subject=user_email_content['subject'],
                html_content=user_email_content['html']
            )
            
            # Send email to hacker
            hacker_result = self.send_email(
                to_email=hacker.get('email'),
                subject=hacker_email_content['subject'],
                html_content=hacker_email_content['html']
            )
            
            return {
                'success': True,
                'user_email_sent': user_result,
                'hacker_email_sent': hacker_result,
                'message': 'Emails sent successfully to both parties'
            }
            
        except Exception as e:
            logger.error(f"Email sending error: {str(e)}")
            return {
                'success': False,
                'error': str(e)
            }
    
    def send_email(self, to_email, subject, html_content):
        """Send individual email"""
        try:
            # Create message
            msg = MIMEMultipart('alternative')
            msg['From'] = f"SurakshaNetra <{self.email_user}>"
            msg['To'] = to_email
            msg['Subject'] = subject
            
            # Add HTML content
            html_part = MIMEText(html_content, 'html')
            msg.attach(html_part)
            
            # Send email
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.email_user, self.email_password)
                server.send_message(msg)
            
            logger.info(f"Email sent successfully to {to_email}")
            return True
            
        except Exception as e:
            logger.error(f"Failed to send email to {to_email}: {str(e)}")
            return False
    
    def generate_user_confirmation_email(self, email_data):
        """Generate user confirmation email content"""
        user = email_data.get('user', {})
        hacker = email_data.get('hacker', {})
        project = email_data.get('project', {})
        
        subject = f"✅ Contact Request Sent - {hacker.get('name', 'Ethical Hacker')} | SurakshaNetra"
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }}
                .header {{ background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }}
                .content {{ background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }}
                .info-box {{ background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #667eea; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
                .button {{ display: inline-block; background: #667eea; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 0; }}
                h1 {{ margin: 0; font-size: 24px; }}
                h2 {{ color: #333; margin-top: 0; }}
                h3 {{ color: #667eea; margin-bottom: 10px; }}
                .highlight {{ background: #f0f0f0; padding: 10px; border-radius: 4px; margin: 10px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🛡️ SurakshaNetra</h1>
                <p>Contact Request Confirmation</p>
            </div>
            <div class="content">
                <h2>Dear {user.get('name', 'User')},</h2>
                <p>Thank you for using SurakshaNetra's Ethical Hacker Marketplace. Your contact request has been successfully sent to <strong>{hacker.get('name', 'the ethical hacker')}</strong>.</p>
                
                <div class="info-box">
                    <h3>🎯 Ethical Hacker Details</h3>
                    <p><strong>Name:</strong> {hacker.get('name', 'N/A')}</p>
                    <p><strong>Title:</strong> {hacker.get('title', 'N/A')}</p>
                    <p><strong>Hourly Rate:</strong> ₹{hacker.get('hourlyRate', 'N/A')}</p>
                    <p><strong>Expected Response:</strong> {hacker.get('responseTime', 'N/A')}</p>
                </div>

                <div class="info-box">
                    <h3>📋 Your Project Requirements</h3>
                    <p><strong>Project Type:</strong> {project.get('type', 'Not specified')}</p>
                    <p><strong>Budget Range:</strong> {project.get('budget', 'Not specified')}</p>
                    <p><strong>Timeline:</strong> {project.get('timeline', 'Not specified')}</p>
                    <p><strong>Description:</strong></p>
                    <div class="highlight">{project.get('description', 'No description provided')}</div>
                </div>

                <div class="info-box">
                    <h3>📞 Your Contact Information</h3>
                    <p><strong>Name:</strong> {user.get('name', 'N/A')}</p>
                    <p><strong>Email:</strong> {user.get('email', 'N/A')}</p>
                    <p><strong>Company:</strong> {user.get('company', 'Not specified')}</p>
                </div>

                <div class="info-box">
                    <h3>🔄 What happens next?</h3>
                    <ul>
                        <li>{hacker.get('name', 'The ethical hacker')} will receive your contact request immediately</li>
                        <li>They typically respond within <strong>{hacker.get('responseTime', 'their specified time')}</strong></li>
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
        """
        
        return {'subject': subject, 'html': html}
    
    def generate_hacker_notification_email(self, email_data):
        """Generate hacker notification email content"""
        user = email_data.get('user', {})
        hacker = email_data.get('hacker', {})
        project = email_data.get('project', {})
        
        subject = f"🚨 New Project Inquiry - {project.get('type', 'Security Project')} | SurakshaNetra"
        
        urgent_banner = ""
        if project.get('timeline') == 'urgent':
            urgent_banner = '<div class="info-box urgent"><h3>⚡ URGENT PROJECT</h3><p>This client needs immediate assistance within 1 week!</p></div>'
        
        html = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; }}
                .header {{ background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%); color: white; padding: 20px; border-radius: 10px 10px 0 0; text-align: center; }}
                .content {{ background: #f9f9f9; padding: 20px; border-radius: 0 0 10px 10px; }}
                .info-box {{ background: white; padding: 15px; margin: 15px 0; border-radius: 8px; border-left: 4px solid #f5576c; }}
                .urgent {{ background: #fff3cd; border-left-color: #ffc107; }}
                .footer {{ text-align: center; margin-top: 20px; color: #666; font-size: 12px; }}
                .button {{ display: inline-block; background: #f5576c; color: white; padding: 12px 24px; text-decoration: none; border-radius: 6px; margin: 10px 5px; }}
                .button.secondary {{ background: #6c757d; }}
                h1 {{ margin: 0; font-size: 24px; }}
                h2 {{ color: #333; margin-top: 0; }}
                h3 {{ color: #f5576c; margin-bottom: 10px; }}
                .highlight {{ background: #f0f0f0; padding: 10px; border-radius: 4px; margin: 10px 0; }}
            </style>
        </head>
        <body>
            <div class="header">
                <h1>🛡️ SurakshaNetra</h1>
                <p>New Project Inquiry</p>
            </div>
            <div class="content">
                <h2>Hello {hacker.get('name', 'Ethical Hacker')},</h2>
                <p>Great news! You have received a new project inquiry through SurakshaNetra's Ethical Hacker Marketplace.</p>
                
                {urgent_banner}

                <div class="info-box">
                    <h3>👤 Client Information</h3>
                    <p><strong>Name:</strong> {user.get('name', 'N/A')}</p>
                    <p><strong>Email:</strong> {user.get('email', 'N/A')}</p>
                    <p><strong>Company:</strong> {user.get('company', 'Individual/Startup')}</p>
                </div>

                <div class="info-box">
                    <h3>🎯 Project Details</h3>
                    <p><strong>Project Type:</strong> {project.get('type', 'Not specified')}</p>
                    <p><strong>Budget Range:</strong> {project.get('budget', 'To be discussed')}</p>
                    <p><strong>Timeline:</strong> {project.get('timeline', 'Flexible')}</p>
                    <p><strong>Your Hourly Rate:</strong> ₹{hacker.get('hourlyRate', 'N/A')}/hour</p>
                </div>

                <div class="info-box">
                    <h3>📝 Project Description</h3>
                    <div class="highlight">{project.get('description', 'No description provided')}</div>
                </div>

                <div class="info-box">
                    <h3>⏰ Response Expectations</h3>
                    <p>The client expects a response within <strong>{hacker.get('responseTime', 'your specified time')}</strong> based on your profile settings.</p>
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
                    <a href="mailto:{user.get('email', '')}?subject=Re: {project.get('type', 'Security Project')} Project Inquiry&body=Dear {user.get('name', 'Client')},%0D%0A%0D%0AThank you for your interest in my cybersecurity services. I have reviewed your project requirements and would like to discuss this opportunity further.%0D%0A%0D%0ABest regards,%0D%0A{hacker.get('name', 'Ethical Hacker')}" class="button">Reply to Client</a>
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
        """
        
        return {'subject': subject, 'html': html}

# Initialize email service
email_service = EmailService()

@email_bp.route('/send-contact-emails', methods=['POST'])
def send_contact_emails():
    """Send contact confirmation emails to user and hacker"""
    try:
        data = request.get_json()
        
        # Validate required fields
        if not data:
            return jsonify({
                'success': False,
                'error': 'No data provided'
            }), 400
        
        user = data.get('user', {})
        hacker = data.get('hacker', {})
        project = data.get('project', {})
        
        if not user.get('email') or not user.get('name'):
            return jsonify({
                'success': False,
                'error': 'User information is required (name, email)'
            }), 400
        
        if not hacker.get('name') or not hacker.get('email'):
            return jsonify({
                'success': False,
                'error': 'Hacker information is required (name, email)'
            }), 400
        
        if not project.get('description'):
            return jsonify({
                'success': False,
                'error': 'Project description is required'
            }), 400
        
        # Add timestamp
        data['timestamp'] = datetime.now().isoformat()
        
        # Send emails
        result = email_service.send_contact_confirmation_emails(data)
        
        if result['success']:
            return jsonify({
                'success': True,
                'message': result['message'],
                'user_email_sent': result['user_email_sent'],
                'hacker_email_sent': result['hacker_email_sent']
            })
        else:
            return jsonify({
                'success': False,
                'error': result['error']
            }), 500
    
    except Exception as e:
        logger.error(f"Email route error: {str(e)}")
        return jsonify({
            'success': False,
            'error': 'Internal server error while sending emails'
        }), 500

@email_bp.route('/test-email', methods=['GET'])
def test_email():
    """Test email service configuration"""
    try:
        # Simple test - try to create SMTP connection
        with smtplib.SMTP(email_service.smtp_server, email_service.smtp_port) as server:
            server.starttls()
            # Don't actually login for test, just check connection
            return jsonify({
                'success': True,
                'message': 'Email service connection successful'
            })
    except Exception as e:
        return jsonify({
            'success': False,
            'error': f'Email service connection failed: {str(e)}'
        }), 500

@email_bp.route('/send-test-email', methods=['POST'])
def send_test_email():
    """Send a test email"""
    try:
        data = request.get_json()
        email = data.get('email')
        
        if not email:
            return jsonify({
                'success': False,
                'error': 'Email address is required'
            }), 400
        
        # Create test email data
        test_data = {
            'user': {
                'name': 'Test User',
                'email': email,
                'company': 'Test Company'
            },
            'hacker': {
                'name': 'Test Hacker',
                'email': 'testhacker@ethicalhacker.in',
                'title': 'Senior Penetration Tester',
                'hourlyRate': 2500,
                'responseTime': '2 hours'
            },
            'project': {
                'type': 'Penetration Testing',
                'budget': '50k-1l',
                'timeline': '1month',
                'description': 'This is a test email to verify the email service is working correctly.'
            }
        }
        
        # Send only user confirmation email for test
        user_email_content = email_service.generate_user_confirmation_email(test_data)
        result = email_service.send_email(
            to_email=email,
            subject=user_email_content['subject'],
            html_content=user_email_content['html']
        )
        
        if result:
            return jsonify({
                'success': True,
                'message': 'Test email sent successfully'
            })
        else:
            return jsonify({
                'success': False,
                'error': 'Failed to send test email'
            }), 500
    
    except Exception as e:
        logger.error(f"Test email error: {str(e)}")
        return jsonify({
            'success': False,
            'error': f'Internal server error: {str(e)}'
        }), 500
