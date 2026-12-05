using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class RentalsController : ControllerBase
{
    private readonly AppDbContext _context;

    public RentalsController(AppDbContext context) => _context = context;

    /// <summary>Get all rentals.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var rentals = await _context.Rentals
            .Include(r => r.Listing)
            .Include(r => r.Customer)
            .ToListAsync();
        return Ok(rentals);
    }

    /// <summary>Get a rental by ID.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var rental = await _context.Rentals
            .Include(r => r.Listing)
            .Include(r => r.Customer)
            .Include(r => r.Payments)
            .Include(r => r.StatusHistory)
            .Include(r => r.Cancellations)
            .FirstOrDefaultAsync(r => r.RentalId == id);
        return rental == null ? NotFound() : Ok(rental);
    }

    /// <summary>Create a new rental.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Rental rental)
    {
        rental.CreatedAt = DateTime.UtcNow;
        rental.Status = "Pending";
        _context.Rentals.Add(rental);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = rental.RentalId }, rental);
    }

    /// <summary>Update rental status.</summary>
    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var rental = await _context.Rentals.FindAsync(id);
        if (rental == null) return NotFound();
        rental.Status = status;
        await _context.SaveChangesAsync();
        return NoContent();
    }

    /// <summary>Get status history for a rental.</summary>
    [HttpGet("{id}/status-history")]
    public async Task<IActionResult> GetStatusHistory(int id)
    {
        var history = await _context.RentalStatusHistories
            .Where(h => h.RentalId == id)
            .Include(h => h.ChangedByUser)
            .OrderBy(h => h.ChangedAt)
            .ToListAsync();
        return Ok(history);
    }

    /// <summary>Get cancellations for a rental.</summary>
    [HttpGet("{id}/cancellations")]
    public async Task<IActionResult> GetCancellations(int id)
    {
        var cancellations = await _context.RentalCancellations
            .Where(c => c.RentalId == id)
            .ToListAsync();
        return Ok(cancellations);
    }
}
