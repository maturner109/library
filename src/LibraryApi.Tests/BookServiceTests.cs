using LibraryApi.Models;
using LibraryApi.Services;
using Xunit;

namespace LibraryApi.Tests;

public class BookServiceTests
{
    [Fact]
    public void IsAvailable_ReturnsTrue_WhenNoActiveCheckout()
    {
        var book = new Book
        {
            Id = 1,
            Title = "Test Book",
            Checkouts =
            [
                new Checkout { ReturnedAt = DateTime.UtcNow.AddDays(-1) }
            ]
        };

        Assert.True(BookService.IsAvailable(book));
    }

    [Fact]
    public void IsAvailable_ReturnsFalse_WhenActiveCheckoutExists()
    {
        var book = new Book
        {
            Id = 1,
            Title = "Test Book",
            Checkouts =
            [
                new Checkout { ReturnedAt = null, DueDate = DateTime.UtcNow.AddDays(5) }
            ]
        };

        Assert.False(BookService.IsAvailable(book));
    }

    [Fact]
    public void GetAverageRating_ReturnsZero_WhenNoReviews()
    {
        var book = new Book { Id = 1, Title = "Test Book", Reviews = [] };
        Assert.Equal(0, BookService.GetAverageRating(book));
    }

    [Fact]
    public void GetAverageRating_CalculatesCorrectAverage()
    {
        var book = new Book
        {
            Id = 1,
            Title = "Test Book",
            Reviews =
            [
                new Review { Rating = 4 },
                new Review { Rating = 2 },
                new Review { Rating = 5 }
            ]
        };

        Assert.Equal(3.6666666666666665, BookService.GetAverageRating(book), 5);
    }

    [Fact]
    public void CheckoutDays_IsFive()
    {
        Assert.Equal(5, BookService.CheckoutDays);
    }
}
