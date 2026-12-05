using MailKit.Net.Smtp;
using MailKit.Security;
using MimeKit;

namespace Rentify_Project_api.Services;

public class EmailService : IEmailService
{
    private readonly IConfiguration _config;

    public EmailService(IConfiguration config) => _config = config;

    public async Task SendStaffApprovalEmailAsync(string toEmail, string fullName, string staffCode)
    {
        var subject = "✅ Your Rentify Staff Account is Approved";
        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border:1px solid #e5e7eb;border-radius:12px;'>
  <h2 style='color:#2563eb;'>Welcome to the Rentify Team!</h2>
  <p>Hi <strong>{fullName}</strong>,</p>
  <p>Your staff application has been <strong>approved</strong>! Here are your login credentials:</p>
  <div style='background:#f1f5f9;padding:16px;border-radius:8px;margin:20px 0;'>
    <p style='margin:4px 0;'><strong>Email:</strong> {toEmail}</p>
    <p style='margin:4px 0;'><strong>Staff Code:</strong> <span style='font-size:20px;letter-spacing:4px;color:#2563eb;'>{staffCode}</span></p>
  </div>
  <p>Go to the <strong>Rentify login page</strong>, enter your email, password, and the staff code above.</p>
  <p style='color:#ef4444;font-size:13px;'>Keep this code private. Do not share it with anyone.</p>
  <hr style='margin:24px 0;border:none;border-top:1px solid #e5e7eb;'/>
  <p style='color:#6b7280;font-size:12px;'>— Rentify Team</p>
</div>";

        await SendAsync(toEmail, subject, body);
    }

    public async Task SendPasswordResetOtpAsync(string toEmail, string otp)
    {
        var subject = "🔐 Your Rentify Password Reset Code";
        var body = $@"
<div style='font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:32px;border:1px solid #e5e7eb;border-radius:12px;'>
  <h2 style='color:#2563eb;'>Password Reset</h2>
  <p>Use the code below to reset your password. It expires in <strong>15 minutes</strong>.</p>
  <div style='background:#f1f5f9;padding:24px;border-radius:8px;text-align:center;margin:20px 0;'>
    <span style='font-size:36px;font-weight:bold;letter-spacing:8px;color:#2563eb;'>{otp}</span>
  </div>
  <p>If you didn't request this, ignore this email.</p>
  <hr style='margin:24px 0;border:none;border-top:1px solid #e5e7eb;'/>
  <p style='color:#6b7280;font-size:12px;'>— Rentify Team</p>
</div>";

        await SendAsync(toEmail, subject, body);
    }

    private async Task SendAsync(string toEmail, string subject, string htmlBody)
    {
        var senderEmail = _config["Gmail:SenderEmail"]!;
        var senderName  = _config["Gmail:SenderName"]!;
        var appPassword = _config["Gmail:AppPassword"]!;

        var message = new MimeMessage();
        message.From.Add(new MailboxAddress(senderName, senderEmail));
        message.To.Add(MailboxAddress.Parse(toEmail));
        message.Subject = subject;
        message.Body = new TextPart("html") { Text = htmlBody };

        using var smtp = new SmtpClient();
        await smtp.ConnectAsync("smtp.gmail.com", 587, SecureSocketOptions.StartTls);
        await smtp.AuthenticateAsync(senderEmail, appPassword);
        await smtp.SendAsync(message);
        await smtp.DisconnectAsync(true);
    }
}
