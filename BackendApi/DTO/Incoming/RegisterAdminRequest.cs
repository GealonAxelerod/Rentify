namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Bootstrap-only: creates the first (and only) admin account.
/// Inherits the standard register fields; adds a shared secret required
/// when "AdminBootstrap:Secret" is set in configuration.
/// </summary>
public class RegisterAdminRequest : RegisterRequest
{
    /// <summary>Must match "AdminBootstrap:Secret" when that config value is set.</summary>
    [System.ComponentModel.DataAnnotations.Required]
    public string AdminSecret { get; set; } = string.Empty;
}
