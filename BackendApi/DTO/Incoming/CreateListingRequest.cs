using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/listings. Carries only the fields a caller may set on a
/// new listing. System fields (ListingId, Status, ApproveUserId, CreatedAt,
/// owner) are set by the server — a caller can no longer pre-approve a listing
/// or impersonate another owner.
/// </summary>
public class CreateListingRequest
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
