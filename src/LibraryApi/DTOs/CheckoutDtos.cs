namespace LibraryApi.DTOs;

public record CheckoutDto(
    int Id,
    int BookId,
    string BookTitle,
    string BookAuthor,
    string CustomerName,
    string CustomerEmail,
    DateTime CheckedOutAt,
    DateTime DueDate,
    bool IsOverdue);

public record CheckoutResultDto(
    int CheckoutId,
    int BookId,
    string BookTitle,
    DateTime DueDate);
