using LibraryApi.Constants;
using LibraryApi.Data;
using LibraryApi.DTOs;
using LibraryApi.Hubs;
using LibraryApi.Mappings;
using LibraryApi.Models;
using LibraryApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.SignalR;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class BooksController(
    LibraryDbContext db,
    BookService bookService,
    IHubContext<LibraryHub> hubContext) : ControllerBase
{
    [HttpGet]
    public async Task<ActionResult<IEnumerable<BookSummaryDto>>> GetBooks(
        [FromQuery] string? search,
        [FromQuery] string? sortBy,
        [FromQuery] bool? available,
        [FromQuery] bool featured = false,
        [FromQuery] int? count = null)
    {
        var query = bookService.QueryBooks();

        if (!string.IsNullOrWhiteSpace(search))
        {
            query = query.Where(b => b.Title.Contains(search));
        }

        query = sortBy?.ToLowerInvariant() switch
        {
            "title" => query.OrderBy(b => b.Title),
            "author" => query.OrderBy(b => b.Author),
            "availability" => query.OrderBy(b => b.Checkouts.Any(c => c.ReturnedAt == null)),
            _ => query.OrderBy(b => b.Title)
        };

        var books = await query.ToListAsync();

        if (available.HasValue)
        {
            books = books
                .Where(b => BookService.IsAvailable(b) == available.Value)
                .ToList();
        }

        if (featured)
        {
            books = books.OrderBy(_ => Random.Shared.Next()).Take(count ?? 6).ToList();
        }

        return Ok(books.Select(b => b.ToSummaryDto()));
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<BookDetailDto>> GetBook(int id)
    {
        var book = await bookService.QueryBooks()
            .Include(b => b.Reviews).ThenInclude(r => r.User)
            .Include(b => b.Checkouts.Where(c => c.ReturnedAt == null)).ThenInclude(c => c.User)
            .FirstOrDefaultAsync(b => b.Id == id);

        if (book == null)
        {
            return NotFound();
        }

        return Ok(book.ToDetailDto());
    }

    [HttpPost]
    [Authorize(Roles = Roles.Librarian)]
    public async Task<ActionResult<BookDetailDto>> CreateBook(CreateBookDto dto)
    {
        if (await db.Books.AnyAsync(b => b.ISBN == dto.ISBN))
        {
            return BadRequest(new { message = "A book with this ISBN already exists." });
        }

        var book = dto.ToEntity();
        db.Books.Add(book);
        await db.SaveChangesAsync();

        var created = await bookService.GetBookAsync(book.Id);
        return CreatedAtAction(nameof(GetBook), new { id = book.Id }, created!.ToDetailDto());
    }

    [HttpPut("{id:int}")]
    [Authorize(Roles = Roles.Librarian)]
    public async Task<ActionResult<BookDetailDto>> UpdateBook(int id, UpdateBookDto dto)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null)
        {
            return NotFound();
        }

        if (await db.Books.AnyAsync(b => b.ISBN == dto.ISBN && b.Id != id))
        {
            return BadRequest(new { message = "A book with this ISBN already exists." });
        }

        book.ApplyUpdate(dto);
        await db.SaveChangesAsync();

        var updated = await bookService.GetBookAsync(id);
        return Ok(updated!.ToDetailDto());
    }

    [HttpDelete("{id:int}")]
    [Authorize(Roles = Roles.Librarian)]
    public async Task<IActionResult> DeleteBook(int id)
    {
        var book = await db.Books.FindAsync(id);
        if (book == null)
        {
            return NotFound();
        }

        var hasActiveCheckout = await db.Checkouts.AnyAsync(c => c.BookId == id && c.ReturnedAt == null);
        if (hasActiveCheckout)
        {
            return BadRequest(new { message = "Cannot delete a book that is currently checked out." });
        }

        db.Books.Remove(book);
        await db.SaveChangesAsync();
        return NoContent();
    }

    [HttpPost("{id:int}/checkout")]
    [Authorize(Roles = Roles.Customer)]
    public async Task<ActionResult<CheckoutResultDto>> CheckoutBook(int id)
    {
        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value;
        var book = await bookService.QueryBooks().FirstOrDefaultAsync(b => b.Id == id);

        if (book == null)
        {
            return NotFound();
        }

        if (!BookService.IsAvailable(book))
        {
            return BadRequest(new { message = "This book is not available." });
        }

        var checkout = new Checkout
        {
            BookId = id,
            UserId = userId,
            CheckedOutAt = DateTime.UtcNow,
            DueDate = DateTime.UtcNow.AddDays(BookService.CheckoutDays)
        };

        db.Checkouts.Add(checkout);
        await db.SaveChangesAsync();

        var summary = (await bookService.GetBookAsync(id))!.ToSummaryDto();
        await hubContext.Clients.All.SendAsync("BookAvailabilityChanged", summary);

        return Ok(new CheckoutResultDto(checkout.Id, book.Id, book.Title, checkout.DueDate));
    }

    [HttpPost("{id:int}/return")]
    [Authorize(Roles = Roles.Librarian)]
    public async Task<ActionResult<BookDetailDto>> ReturnBook(int id)
    {
        var checkout = await db.Checkouts
            .Include(c => c.Book)
            .FirstOrDefaultAsync(c => c.BookId == id && c.ReturnedAt == null);

        if (checkout == null)
        {
            return BadRequest(new { message = "This book is not currently checked out." });
        }

        checkout.ReturnedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();

        var updated = await bookService.GetBookAsync(id);
        var summary = updated!.ToSummaryDto();
        await hubContext.Clients.All.SendAsync("BookAvailabilityChanged", summary);

        return Ok(updated.ToDetailDto());
    }
}
