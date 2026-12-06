using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Rentify_Project_api.Data;
using Rentify_Project_api.Models;

namespace Rentify_Project_api.Controllers;

[ApiController]
[Authorize("AdminOnly")]
[Route("api/[controller]")]
public class CustomersController : ControllerBase
{
    private readonly AppDbContext _context;

    public CustomersController(AppDbContext context) => _context = context;

    /// <summary>Get all customers.</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var customers = await _context.Customers
            .Include(c => c.User)
            .ToListAsync();
        return Ok(customers);
    }

    /// <summary>Get a customer by ID.</summary>
    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(int id)
    {
        var customer = await _context.Customers
            .Include(c => c.User)
            .FirstOrDefaultAsync(c => c.CustomerId == id);
        return customer == null ? NotFound() : Ok(customer);
    }

    /// <summary>Get all rentals for a customer.</summary>
    [HttpGet("{id}/rentals")]
    public async Task<IActionResult> GetRentals(int id)
    {
        var rentals = await _context.Rentals
            .Where(r => r.CustomerUserId == id)
            .Include(r => r.Listing)
            .ToListAsync();
        return Ok(rentals);
    }
}
