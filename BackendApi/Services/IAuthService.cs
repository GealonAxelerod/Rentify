using Rentify_Project_api.DTO.Incoming;
using Rentify_Project_api.DTO.Outcoming;

namespace Rentify_Project_api.Services;

public interface IAuthService
{
    // ── Login ────────────────────────────────────────────────────────────
    Task<AuthResponse> LoginAsync(LoginRequest request);
    Task<AuthResponse> AdminLoginAsync(LoginRequest request);
    Task<AuthResponse> StaffLoginAsync(StaffLoginRequest request);
    Task LogoutAsync(int userId);

    // ── Registration ─────────────────────────────────────────────────────
    Task<RegisterResponse> RegisterAsync(RegisterRequest request);
    Task<RegisterResponse> RegisterAdminAsync(RegisterAdminRequest request);

    // ── Staff application ────────────────────────────────────────────────
    Task<StaffApplicationResponse> ApplyForStaffAsync(StaffApplicationRequest request);
    Task<RegisterResponse> RegisterStaffAsync(RegisterStaffRequest request);

    // ── Password reset ───────────────────────────────────────────────────
    Task<RegisterResponse> ForgotPasswordAsync(ForgotPasswordRequest request);
    Task<RegisterResponse> VerifyResetCodeAsync(VerifyResetCodeRequest request);
    Task<RegisterResponse> ResetPasswordAsync(ResetPasswordRequest request);
}
