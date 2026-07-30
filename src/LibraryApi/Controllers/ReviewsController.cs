using LibraryApi.Constants;
using LibraryApi.Data;
using LibraryApi.DTOs;
using LibraryApi.Models;
using LibraryApi.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Controllers;

[ApiController]
[Route("api/books/{bookId:int}/reviews")]
[Authorize(Roles = Roles.Customer)]
public class ReviewsController(LibraryDbContext db) : ControllerBase
{
    [HttpPost]
    public async Task<ActionResult<ReviewDto>> CreateReview(int bookId, CreateReviewDto dto)
    {
        if (dto.Rating is < 1 or > 5)
        {
            return BadRequest(new { message = "Rating must be between 1 and 5." });
        }

        var bookExists = await db.Books.AnyAsync(b => b.Id == bookId);
        if (!bookExists)
        {
            return NotFound();
        }

        var userId = User.FindFirst(System.Security.Claims.ClaimTypes.NameIdentifier)!.Value;

        var review = new Review
        {
            BookId = bookId,
            UserId = userId,
            Message = dto.Message,
            Rating = dto.Rating
        };

        db.Reviews.Add(review);
        await db.SaveChangesAsync();

        var user = await db.Users.FindAsync(userId);
        return Ok(new ReviewDto(review.Id, user!.FullName, review.Message, review.Rating, review.CreatedAt));
    }
}
