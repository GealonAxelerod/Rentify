using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/reviews. The reviewer is taken from the caller's token
/// (sub claim) and Status starts as "pending" — a caller can no longer write
/// ReviewerId, pre-approve the review, or inject the primary key.
/// </summary>
public class CreateReviewRequest
{
    [Required]
    public int RentalPaymentId { get; set; }

    [Range(1, 5)]
    public int Rating { get; set; }
}
