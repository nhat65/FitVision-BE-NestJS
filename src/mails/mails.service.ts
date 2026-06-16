import { mailerConfig } from '@/configs/nodemailer';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailsService {
  private readonly logger = new Logger(MailsService.name);
  private transporter: nodemailer.Transporter;

  constructor(private configService: ConfigService) {}

  async onModuleInit() {
    await this.initializeTransporter();
  }

  private async initializeTransporter() {
    try {
      this.transporter = nodemailer.createTransport(mailerConfig);
      await this.transporter.verify();
      this.logger.log('Mail server connection verified successfully');
    } catch (error) {
      this.logger.error('Failed to initialize mail transporter:', error);
      throw error;
    }
  }

  async sendMail(options: {
    to: string;
    subject: string;
    text?: string;
    html?: string;
    from?: string;
  }): Promise<boolean> {
    try {
      const mailOptions = {
        from: options.from || this.configService.get<string>('MAIL_FROM'),
        to: options.to,
        subject: options.subject,
        text: options.text,
        html: options.html,
      };
      const info = await this.transporter.sendMail(mailOptions);
      this.logger.log(`Email sent: ${info.messageId}`);
      return true;
    } catch (error) {
      this.logger.error('Error sending email:', error);
      return false;
    }
  }

  // ==================== AI MONITORING EMAILS ====================

  async sendAiMonitoringExpiredEmail(user: {
    email: string;
    fullName: string;
    expiredDate?: Date;
  }): Promise<boolean> {
    const subject = 'AI Monitoring Subscription của bạn đã hết hạn ⚠️';

    const html = `
      <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto;">
        <h2>Xin chào ${user.fullName},</h2>
        
        <p>Chúng tôi xin thông báo rằng <strong>AI Monitoring Subscription</strong> của bạn đã hết hạn vào ngày 
        <strong>${user.expiredDate ? user.expiredDate.toLocaleDateString('vi-VN') : 'gần đây'}</strong>.</p>
        
        <div style="background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0;">
          <p><strong>Tính năng AI Monitoring sẽ tạm dừng hoạt động.</strong></p>
          <p>Bạn sẽ không còn nhận được:</p>
          <ul>
            <li>Phân tích form tập luyện tự động</li>
            <li>Khuyến nghị điều chỉnh bài tập theo thời gian thực</li>
            <li>Báo cáo tiến bộ chi tiết bằng AI</li>
          </ul>
        </div>

        <p>Đừng lo! Bạn có thể dễ dàng gia hạn chỉ với vài click để tiếp tục hành trình tập luyện thông minh.</p>
        
        <a href="${process.env.FRONTEND_URL}/pricing" 
           style="display: inline-block; background-color: #2563eb; color: white; padding: 14px 28px; text-decoration: none; border-radius: 8px; font-weight: bold; margin: 20px 0;">
          Gia hạn AI Monitoring ngay
        </a>

        <p style="color: #666; font-size: 14px;">
          Nếu bạn có bất kỳ thắc mắc nào, hãy liên hệ với chúng tôi qua email support@fitvision.com
        </p>

        <br>
        <p><strong>Chúc bạn tập luyện hiệu quả!</strong></p>
        <p>Đội ngũ FitVision</p>
      </div>
    `;

    return this.sendMail({
      to: user.email,
      subject,
      html,
    });
  }

  // ==================== CÁC HÀM MAIL KHÁC (Gợi ý) ====================

  async sendAiMonitoringRenewSuccessEmail(user: {
    email: string;
    fullName: string;
    newExpiryDate: Date;
  }): Promise<boolean> {
    const subject = 'Gia hạn AI Monitoring thành công! 🎉';
    // ... tương tự cấu trúc, bạn có thể tự viết

     return this.sendMail({
      to: user.email,
      subject,
      html,
    });
  }

  async sendAiMonitoringExpiringSoonEmail(user: {
    email: string;
    fullName: string;
    daysLeft: number;
    expiryDate: Date;
  }): Promise<boolean> {
    const subject = `AI Monitoring sắp hết hạn trong ${daysLeft} ngày`;
    // Email nhắc nhở

     return this.sendMail({
      to: user.email,
      subject,
      html,
    });
  }
}