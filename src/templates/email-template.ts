import { Business } from '../types/business';

export interface EmailTemplate {
  subject: string;
  text: string;
  html: string;
}

export function generateEmailTemplate(business: Business): EmailTemplate {
  const businessName = business.name || 'Business Owner';
  
  const subject = `Website Development Opportunity for ${businessName}`;
  
  const text = `
Dear ${businessName},

I hope this email finds you well. I noticed that ${business.name} doesn't currently have a website, and I wanted to reach out with an opportunity that could help grow your business.

Having a professional website is essential in today's digital landscape. It can:
- Increase your visibility and reach more customers
- Build credibility and trust with potential clients
- Provide a platform to showcase your products or services
- Enable online bookings, orders, or inquiries 24/7

I specialize in creating affordable, professional websites for local businesses like yours. I'd love to discuss how we can help establish your online presence and drive more customers to your business.

Would you be available for a brief call this week to discuss how a website could benefit ${business.name}?

Best regards,
Your Name
Your Title
Your Contact Information
  `.trim();

  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
    .container { max-width: 600px; margin: 0 auto; padding: 20px; }
    .header { background-color: #4CAF50; color: white; padding: 20px; text-align: center; }
    .content { padding: 20px; background-color: #f9f9f9; }
    .footer { padding: 20px; text-align: center; font-size: 12px; color: #666; }
    ul { margin: 10px 0; padding-left: 20px; }
    li { margin: 5px 0; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <h2>Website Development Opportunity</h2>
    </div>
    <div class="content">
      <p>Dear ${businessName},</p>
      
      <p>I hope this email finds you well. I noticed that <strong>${business.name}</strong> doesn't currently have a website, and I wanted to reach out with an opportunity that could help grow your business.</p>
      
      <p>Having a professional website is essential in today's digital landscape. It can:</p>
      <ul>
        <li>Increase your visibility and reach more customers</li>
        <li>Build credibility and trust with potential clients</li>
        <li>Provide a platform to showcase your products or services</li>
        <li>Enable online bookings, orders, or inquiries 24/7</li>
      </ul>
      
      <p>I specialize in creating affordable, professional websites for local businesses like yours. I'd love to discuss how we can help establish your online presence and drive more customers to your business.</p>
      
      <p>Would you be available for a brief call this week to discuss how a website could benefit <strong>${business.name}</strong>?</p>
      
      <p>Best regards,<br>
      Your Name<br>
      Your Title<br>
      Your Contact Information</p>
    </div>
    <div class="footer">
      <p>This email was sent to ${business.email}. If you wish to unsubscribe, please reply to this email.</p>
    </div>
  </div>
</body>
</html>
  `.trim();

  return { subject, text, html };
}

