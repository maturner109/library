using LibraryApi.Constants;
using LibraryApi.Data;
using LibraryApi.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize(Roles = Roles.Librarian)]
public class CheckoutsController(LibraryDbContext db) : ControllerBase
{
    [HttpGet("active")]
    public async Task<ActionResult<IEnumerable<CheckoutDto>>> GetActiveCheckouts()
    {
        var checkouts = await db.Checkouts
            .Include(c => c.Book)
            .Include(c => c.User)
            .Where(c => c.ReturnedAt == null)
            .OrderBy(c => c.DueDate)
            .Select(c => new CheckoutDto(
                c.Id,
                c.BookId,
                c.Book.Title,
                c.Book.Author,
                c.User.FullName,
                c.User.Email!,
                c.CheckedOutAt,
                c.DueDate,
                c.DueDate < DateTime.UtcNow))
            .ToListAsync();

        return Ok(checkouts);
    }
}
