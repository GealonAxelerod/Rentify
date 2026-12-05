using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Route("api/[controller]")]
public class ReviewsController : ControllerBase
{
    private readonly AppDbContext _context;

    public ReviewsController(AppDbContext context) => _context = context;

    /// <summary>Get all reviews.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var reviews = await _context.Reviews
            .Include(r => r.Reviewer)
            .Include(r => r.RentalPayment)
            .ToListAsync();
        return Ok(reviews);
    }

    /// <summary>Get a review by ID.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var review = await _context.Reviews
            .Include(r => r.Reviewer)
            .Include(r => r.RentalPayment)
            .FirstOrDefaultAsync(r => r.ReviewId == id);
        return review == null ? NotFound() : Ok(review);
    }

    /// <summary>Create a review.</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] Review review)
    {
        review.CreatedAt = DateTime.UtcNow;
        _context.Reviews.Add(review);
        await _context.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = review.ReviewId }, review);
    }

    /// <summary>Update review status (approve/reject).</summary>
    [HttpPut("{id}/status")]
    public async Task<IActionResult> UpdateStatus(int id, [FromBody] string status)
    {
        var review = await _context.Reviews.FindAsync(id);
        if (review == null) return NotFound();
        review.Status = status;
        await _context.SaveChangesAsync();
        return NoContent();
    }
}
