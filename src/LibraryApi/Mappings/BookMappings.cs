using LibraryApi.Data;
using LibraryApi.DTOs;
using LibraryApi.Models;
using LibraryApi.Services;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Mappings;

public static class BookMappings
{
    public static BookSummaryDto ToSummaryDto(this Book book)
    {
        var activeCheckout = BookService.GetActiveCheckout(book);
        return new BookSummaryDto(
            book.Id,
            book.Title,
            book.Author,
            book.Description,
            book.CoverImageUrl,
            book.ISBN,
            Math.Round(BookService.GetAverageRating(book), 1),
            activeCheckout == null);
    }

    public static BookDetailDto ToDetailDto(this Book book)
    {
        var activeCheckout = BookService.GetActiveCheckout(book);
        return new BookDetailDto(
            book.Id,
            book.Title,
            book.Author,
            book.Description,
            book.CoverImageUrl,
            book.Publisher,
            book.PublicationDate,
            book.Category,
            book.ISBN,
            book.PageCount,
            Math.Round(BookService.GetAverageRating(book), 1),
            activeCheckout == null,
            activeCheckout?.User?.FullName,
            activeCheckout?.DueDate,
            book.Reviews
                .OrderByDescending(r => r.CreatedAt)
                .Select(r => new ReviewDto(r.Id, r.User.FullName, r.Message, r.Rating, r.CreatedAt)));
    }

    public static Book ToEntity(this CreateBookDto dto) => new()
    {
        Title = dto.Title,
        Author = dto.Author,
        Description = dto.Description,
        CoverImageUrl = dto.CoverImageUrl,
        Publisher = dto.Publisher,
        PublicationDate = dto.PublicationDate,
        Category = dto.Category,
        ISBN = dto.ISBN,
        PageCount = dto.PageCount
    };

    public static void ApplyUpdate(this Book book, UpdateBookDto dto)
    {
        book.Title = dto.Title;
        book.Author = dto.Author;
        book.Description = dto.Description;
        book.CoverImageUrl = dto.CoverImageUrl;
        book.Publisher = dto.Publisher;
        book.PublicationDate = dto.PublicationDate;
        book.Category = dto.Category;
        book.ISBN = dto.ISBN;
        book.PageCount = dto.PageCount;
    }
}
