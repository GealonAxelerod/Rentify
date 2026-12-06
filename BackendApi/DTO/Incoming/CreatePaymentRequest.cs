using System.ComponentModel.DataAnnotations;

namespace Rentify_Project_api.DTO.Incoming;

/// <summary>
/// Body for POST /api/payments. Status starts as "pending" and ReviewedAt
/// stays null — a caller can no longer mark their own payment reviewed or
/// inject the primary key.
/// </summary>
public class CreatePaymentRequest
{
    [Required]
    public int RentalId { get; set; }

    [Required]
    [Range(0, double.MaxValue)]
    public decimal Amount { get; set; }

    [StringLength(50)]
    public string? Provider { get; set; }
}
