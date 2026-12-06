using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/rentals/reviews — the customer review form on the
/// "My Rentals" page. The reviewer is the caller (sub claim); only the
/// rental's own customer may submit (admins may act on any). One review per
/// rental — a second attempt is a 409, matching the frontend guard.
/// </summary>
public class CreateRentalReviewRequest
{
    [Required]
    public int RentalId { get; set; }

    [Required]
    public int CustomerId { get; set; }

    [Range(1, 5)]
    public int Rating { get; set; }

    [StringLength(500)]
    public string? Message { get; set; }
}
