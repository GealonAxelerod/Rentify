using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for PUT /api/listings/{id}. Editable content fields only —
/// Status, ApproveUserId, CreatedAt and the owner stay server-controlled.
/// </summary>
public class UpdateListingRequest
{
    [Required]
    [StringLength(200)]
    public string Title { get; set; } = string.Empty;

    [StringLength(100)]
    public string? PropertyType { get; set; }

    [Required]
    [Range(0, double.MaxValue)]
    public decimal DailyRate { get; set; }

    [StringLength(100)]
    public string? Type { get; set; }

    public int? CategoryId { get; set; }
}
