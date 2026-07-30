namespace LibraryApi.DTOs;

public record BookSummaryDto(
    int Id,
    string Title,
    string Author,
    string Description,
    string CoverImageUrl,
    string ISBN,
    double AverageRating,
    bool IsAvailable);

public record BookDetailDto(
    int Id,
    string Title,
    string Author,
    string Description,
    string CoverImageUrl,
    string Publisher,
    DateTime PublicationDate,
    string Category,
    string ISBN,
    int PageCount,
    double AverageRating,
    bool IsAvailable,
    string? CheckedOutBy,
    DateTime? DueDate,
    IEnumerable<ReviewDto> Reviews);

public record CreateBookDto(
    string Title,
    string Author,
    string Description,
    string CoverImageUrl,
    string Publisher,
    DateTime PublicationDate,
    string Category,
    string ISBN,
    int PageCount);

public record UpdateBookDto(
    string Title,
    string Author,
    string Description,
    string CoverImageUrl,
    string Publisher,
    DateTime PublicationDate,
    string Category,
    string ISBN,
    int PageCount);
