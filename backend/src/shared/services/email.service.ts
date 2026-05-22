import nodemailer from "nodemailer";
import { NotificationType } from "../../modules/notifications/notification.model";

// Email configuration
const emailConfig = {
    host: process.env.EMAIL_HOST || "sandbox.smtp.mailtrap.io",
    port: parseInt(process.env.EMAIL_PORT || "2525"),
    auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS || process.env.EMAIL_PASSWORD,
    },
};

// Create transporter
const transporter = nodemailer.createTransport(emailConfig);

// Verify connection
transporter.verify((error, success) => {
    if (error) {
        console.error("❌ Email service error:", error);
    } else {
        console.log("✅ Email service ready");
    }
});

export interface EmailOptions {
    to: string;
    subject: string;
    html: string;
    text?: string;
}

export interface SMSOptions {
    to: string;
    message: string;
}

class EmailService {
    /**
     * Send email
     */
    async sendEmail(options: EmailOptions): Promise<boolean> {
        try {
            const mailOptions = {
                from:
                    process.env.EMAIL_FROM ||
                    "Microloan System <noreply@microloan.com>",
                to: options.to,
                subject: options.subject,
                html: options.html,
                text: options.text || options.html.replace(/<[^>]*>/g, ""), // Strip HTML for text version
            };

            await transporter.sendMail(mailOptions);
            console.log(`✉️  Email sent to ${options.to}: ${options.subject}`);
            return true;
        } catch (error) {
            console.error("Email send error:", error);
            return false;
        }
    }

    /**
     * Send SMS (placeholder - would integrate with SMS provider)
     */
    async sendSMS(options: SMSOptions): Promise<boolean> {
        try {
            // TODO: Integrate with SMS provider (Twilio, Africa's Talking, etc.)
            console.log(
                `📱 SMS would be sent to ${options.to}: ${options.message}`
            );
            return true;
        } catch (error) {
            console.error("SMS send error:", error);
            return false;
        }
    }

    /**
     * Generate email HTML template
     */
    generateEmailTemplate(params: {
        title: string;
        body: string;
        actionUrl?: string;
        actionText?: string;
    }): string {
        return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <style>
            body {
              font-family: Arial, sans-serif;
              line-height: 1.6;
              color: #333;
              background-color: #f4f4f4;
              margin: 0;
              padding: 0;
            }
            .container {
              max-width: 600px;
              margin: 20px auto;
              background: #fff;
              border-radius: 8px;
              overflow: hidden;
              box-shadow: 0 2px 4px rgba(0,0,0,0.1);
            }
            .header {
              background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              color: #fff;
              padding: 30px;
              text-align: center;
            }
            .header h1 {
              margin: 0;
              font-size: 24px;
            }
            .content {
              padding: 30px;
            }
            .button {
              display: inline-block;
              padding: 12px 30px;
              background: #667eea;
              color: #fff;
              text-decoration: none;
              border-radius: 5px;
              margin: 20px 0;
            }
            .footer {
              background: #f9f9f9;
              padding: 20px;
              text-align: center;
              color: #777;
              font-size: 14px;
            }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🏦 Microloan Management System</h1>
            </div>
            <div class="content">
              <h2>${params.title}</h2>
              <p>${params.body}</p>
              ${
                  params.actionUrl && params.actionText
                      ? `<a href="${params.actionUrl}" class="button">${params.actionText}</a>`
                      : ""
              }
            </div>
            <div class="footer">
              <p>This is an automated message from Microloan Management System.</p>
              <p>Please do not reply to this email.</p>
            </div>
          </div>
        </body>
      </html>
    `;
    }

    /**
     * Email templates for different notification categories
     */
    getEmailTemplate(
        category: string,
        data: any
    ): { subject: string; html: string } {
        switch (category) {
            case "loan_application":
                return {
                    subject: "Loan Application Received",
                    html: this.generateEmailTemplate({
                        title: "Loan Application Received",
                        body: `Dear ${data.borrowerName},<br><br>Your loan application for ${data.currency} ${data.amount} has been received and is under review. You will be notified once a decision is made.<br><br>Application Reference: ${data.applicationId}`,
                    }),
                };

            case "loan_approval":
                return {
                    subject: "Loan Application Approved! 🎉",
                    html: this.generateEmailTemplate({
                        title: "Congratulations! Your Loan is Approved",
                        body: `Dear ${data.borrowerName},<br><br>Great news! Your loan application for ${data.currency} ${data.amount} has been approved.<br><br>Loan Details:<br>- Amount: ${data.currency} ${data.amount}<br>- Interest Rate: ${data.interestRate}%<br>- Tenure: ${data.tenure} ${data.tenureType}<br><br>Your loan will be disbursed shortly.`,
                    }),
                };

            case "loan_disbursement":
                return {
                    subject: "Loan Disbursed Successfully",
                    html: this.generateEmailTemplate({
                        title: "Loan Amount Disbursed",
                        body: `Dear ${data.borrowerName},<br><br>Your loan of ${data.currency} ${data.amount} has been successfully disbursed to your account.<br><br>Disbursement Details:<br>- Amount: ${data.currency} ${data.amount}<br>- Method: ${data.method}<br>- Reference: ${data.reference}<br><br>Your first payment is due on ${data.firstPaymentDate}.`,
                    }),
                };

            case "payment_due":
                return {
                    subject: "Payment Reminder - Due Soon",
                    html: this.generateEmailTemplate({
                        title: "Payment Reminder",
                        body: `Dear ${data.borrowerName},<br><br>This is a friendly reminder that your loan payment of ${data.currency} ${data.amount} is due on ${data.dueDate}.<br><br>Please ensure timely payment to avoid penalties.`,
                        actionUrl: data.paymentUrl,
                        actionText: "Make Payment",
                    }),
                };

            case "payment_received":
                return {
                    subject: "Payment Received - Thank You",
                    html: this.generateEmailTemplate({
                        title: "Payment Confirmation",
                        body: `Dear ${data.borrowerName},<br><br>We have successfully received your payment of ${data.currency} ${data.amount}.<br><br>Payment Details:<br>- Amount: ${data.currency} ${data.amount}<br>- Date: ${data.paymentDate}<br>- Outstanding Balance: ${data.currency} ${data.outstanding}<br><br>Thank you for your payment!`,
                    }),
                };

            case "payment_overdue":
                return {
                    subject: "⚠️ Payment Overdue - Action Required",
                    html: this.generateEmailTemplate({
                        title: "Overdue Payment Notice",
                        body: `Dear ${data.borrowerName},<br><br>Your loan payment of ${data.currency} ${data.amount} was due on ${data.dueDate} and is now overdue.<br><br>Please make payment immediately to avoid additional penalties and maintain your credit standing.`,
                        actionUrl: data.paymentUrl,
                        actionText: "Pay Now",
                    }),
                };

            case "penalty_applied":
                return {
                    subject: "Late Payment Penalty Applied",
                    html: this.generateEmailTemplate({
                        title: "Penalty Notice",
                        body: `Dear ${data.borrowerName},<br><br>A penalty of ${data.currency} ${data.penaltyAmount} has been applied to your loan due to late payment.<br><br>New Outstanding Amount: ${data.currency} ${data.totalOutstanding}<br><br>Please make payment as soon as possible.`,
                    }),
                };

            case "loan_completed":
                return {
                    subject: "Congratulations! Loan Fully Paid 🎉",
                    html: this.generateEmailTemplate({
                        title: "Loan Completed Successfully",
                        body: `Dear ${data.borrowerName},<br><br>Congratulations! You have successfully completed your loan payment.<br><br>Loan Summary:<br>- Principal: ${data.currency} ${data.principal}<br>- Total Paid: ${data.currency} ${data.totalPaid}<br>- Completion Date: ${data.completionDate}<br><br>Thank you for being a valued customer!`,
                    }),
                };

            case "loan_defaulted":
                return {
                    subject: "⚠️ Loan Default Notice",
                    html: this.generateEmailTemplate({
                        title: "Loan Default Notice",
                        body: `Dear ${data.borrowerName},<br><br>Your loan account has been marked as defaulted due to non-payment.<br><br>Outstanding Amount: ${data.currency} ${data.outstanding}<br><br>Please contact us immediately to discuss repayment options.`,
                    }),
                };

            default:
                return {
                    subject: "Notification from Microloan System",
                    html: this.generateEmailTemplate({
                        title: "Notification",
                        body: data.message || "You have a new notification.",
                    }),
                };
        }
    }
}

export default new EmailService();
