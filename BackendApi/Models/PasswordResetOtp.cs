namespace Rentify_Project_api.Models;

/// <summary>
/// Stores a one-time 6-digit OTP for password reset.
/// Expires 15 minutes after creation. Deleted once used.
/// </summary>
public class PasswordResetOtp
{
    public int Id { get; set; }
    public int UserId { get; set; }

    /// <summary>Hashed OTP code — never store plain text.</summary>
    public string OtpHash { get; set; } = string.Empty;

    public DateTime ExpiresAt { get; set; }
    public bool Used { get; set; } = false;

    // Navigation
    public User User { get; set; } = null!;
}
