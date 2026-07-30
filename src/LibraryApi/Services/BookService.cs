using LibraryApi.Data;
using LibraryApi.Models;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Services;

public class BookService(LibraryDbContext db)
{
    public const int CheckoutDays = 5;

    public IQueryable<Book> QueryBooks() =>
        db.Books
            .Include(b => b.Reviews)
            .Include(b => b.Checkouts.Where(c => c.ReturnedAt == null))
            .AsQueryable();

    public async Task<Book?> GetBookAsync(int id, CancellationToken ct = default) =>
        await QueryBooks().FirstOrDefaultAsync(b => b.Id == id, ct);

    public static bool IsAvailable(Book book) =>
        !book.Checkouts.Any(c => c.ReturnedAt == null);

    public static double GetAverageRating(Book book) =>
        book.Reviews.Count == 0 ? 0 : book.Reviews.Average(r => r.Rating);

    public static Checkout? GetActiveCheckout(Book book) =>
        book.Checkouts.FirstOrDefault(c => c.ReturnedAt == null);
}
