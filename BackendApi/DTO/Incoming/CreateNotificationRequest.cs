using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/notifications. CreatedAt comes from the server clock
/// and ReadAt stays null — a caller can no longer pre-mark a notification
/// read or inject the primary key.
/// </summary>
public class CreateNotificationRequest
{
    [Required]
    public int UserId { get; set; }

    [Required]
    public int NotificationTypeId { get; set; }

    [Required]
    [StringLength(500)]
    public string Message { get; set; } = string.Empty;
}
