using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class PaymentsController : ControllerBase
{
    private readonly AppDbContext _context;

    public PaymentsController(AppDbContext context) => _context = context;

    /// <summary>Get all payments.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var payments = await _context.Payments
            .Include(p => p.Rental)
            .ToListAsync();
        return Ok(payments);
    }

    /// <summary>Get a payment by ID.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var payment = await _context.Payments
            .Include(p => p.Rental)
            .Include(p => p.Refunds)
            .FirstOrDefaultAsync(p => p.PaymentId == id);
        return payment == null ? NotFound() : Ok(payment);
    }

    /// <summary>Get payments for a rental.</summary>
    [HttpGet("rental/{rentalId}")]
    public async Task<IActionResult> GetByRental(int rentalId)
    {
        var payments = await _context.Payments
            .Where(p => p.RentalId == rentalId)
            .Include(p => p.Refunds)
            .ToListAsync();
        return Ok(payments);
    }

    /// <summary>Create a payment for a rental.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Payment payment)
    {
        _context.Payments.Add(payment);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = payment.PaymentId }, payment);
    }

    /// <summary>Issue a refund on a payment.</summary>
    [HttpPost("{id}/refunds")]
    public async Task<IActionResult> AddRefund(int id, [FromBody] Refund refund)
    {
        var payment = await _context.Payments.FindAsync(id);
        if (payment == null) return NotFound();
        refund.PaymentId = id;
        _context.Refunds.Add(refund);
        await _context.SaveChangesAsync();
        return Ok(refund);
    }
}
