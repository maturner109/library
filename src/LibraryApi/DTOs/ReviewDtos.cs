namespace LibraryApi.DTOs;

public record ReviewDto(
    int Id,
    string UserName,
    string Message,
    int Rating,
    DateTime CreatedAt);

public record CreateReviewDto(string Message, int Rating);
