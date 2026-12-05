namespace Rentify_Project_api.Services;

public interface IEmailService
{
    Task SendStaffApprovalEmailAsync(string toEmail, string fullName, string staffCode);
    Task SendPasswordResetOtpAsync(string toEmail, string otp);
}
