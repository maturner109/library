using System.Globalization;
using Bogus;
using LibraryApi.Constants;
using LibraryApi.Data;
using LibraryApi.Models;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace LibraryApi.Services;

public static class DbSeeder
{
    public const string DefaultLibrarianEmail = "librarian@library.com";
    public const string DefaultCustomerEmail = "customer@library.com";
    public const string DefaultPassword = "Library@123";

    private static readonly string[] Categories =
    [
        "Fiction", "Science Fiction", "Fantasy", "Mystery", "Biography",
        "History", "Romance", "Thriller", "Young Adult", "Classic"
    ];

    private static readonly string[] TitleLeadWords =
    [
        "The", "A", "The Last", "The Secret", "Beyond the", "Return to",
        "Shadows of", "Whispers in", "Journey to", "Echoes of"
    ];

    private static readonly string[] TitleSubjects =
    [
        "Harbor", "Midnight Garden", "Forgotten Road", "Silver Lake",
        "Northern Star", "Hidden Valley", "Winter Light", "Golden Age",
        "Quiet Storm", "Open Sky", "Broken Compass", "Deep River",
        "Morning Paper", "City of Glass", "Blue Horizon", "Old Lighthouse"
    ];

    private static readonly string[] Publishers =
    [
        "Penguin House", "Harper & Row", "Oxford Press", "Summit Books",
        "Riverstone Publishing", "Northfield Press", "Cedar Lane Books",
        "Beacon Hill Publishing", "Maple Street Press", "Horizon Media"
    ];

    private static readonly string[] DescriptionTemplates =
    [
        "A moving story about courage, friendship, and second chances in a small coastal town.",
        "When an unexpected letter arrives, one family must confront the past they tried to leave behind.",
        "An unforgettable tale of adventure and discovery set against a changing world.",
        "Part mystery and part drama, this novel explores what we owe to the people we love.",
        "A richly detailed narrative that follows strangers whose lives intersect in surprising ways.",
        "From the first page to the last, this book blends suspense with heartfelt character study.",
        "A celebrated work that examines identity, memory, and the choices that define us.",
        "Perfect for readers who enjoy thoughtful plots, vivid settings, and memorable dialogue."
    ];

    public static async Task SeedAsync(IServiceProvider services)
    {
        using var scope = services.CreateScope();
        var context = scope.ServiceProvider.GetRequiredService<LibraryDbContext>();
        var userManager = scope.ServiceProvider.GetRequiredService<UserManager<ApplicationUser>>();
        var roleManager = scope.ServiceProvider.GetRequiredService<RoleManager<IdentityRole>>();

        await context.Database.MigrateAsync();

        foreach (var role in new[] { Roles.Librarian, Roles.Customer })
        {
            if (!await roleManager.RoleExistsAsync(role))
            {
                await roleManager.CreateAsync(new IdentityRole(role));
            }
        }

        await SeedUsersAsync(userManager);
        await SeedBooksAsync(context);
    }

    private static async Task SeedUsersAsync(UserManager<ApplicationUser> userManager)
    {
        if (await userManager.FindByEmailAsync(DefaultLibrarianEmail) == null)
        {
            var librarian = new ApplicationUser
            {
                UserName = DefaultLibrarianEmail,
                Email = DefaultLibrarianEmail,
                FullName = "Default Librarian",
                EmailConfirmed = true
            };
            await userManager.CreateAsync(librarian, DefaultPassword);
            await userManager.AddToRoleAsync(librarian, Roles.Librarian);
        }

        if (await userManager.FindByEmailAsync(DefaultCustomerEmail) == null)
        {
            var customer = new ApplicationUser
            {
                UserName = DefaultCustomerEmail,
                Email = DefaultCustomerEmail,
                FullName = "Default Customer",
                EmailConfirmed = true
            };
            await userManager.CreateAsync(customer, DefaultPassword);
            await userManager.AddToRoleAsync(customer, Roles.Customer);
        }
    }

    private static async Task SeedBooksAsync(LibraryDbContext context)
    {
        if (await context.Books.AnyAsync())
        {
            return;
        }

        var previousCulture = CultureInfo.CurrentCulture;
        var previousUiCulture = CultureInfo.CurrentUICulture;

        try
        {
            var englishCulture = CultureInfo.GetCultureInfo("en-US");
            CultureInfo.CurrentCulture = englishCulture;
            CultureInfo.CurrentUICulture = englishCulture;

            // en_US + fixed seed: always English names/text regardless of OS locale.
            Randomizer.Seed = new Random(20260728);

            var faker = new Faker<Book>("en_US")
                .RuleFor(b => b.Title, f => $"{f.PickRandom(TitleLeadWords)} {f.PickRandom(TitleSubjects)}")
                .RuleFor(b => b.Author, f => f.Name.FullName())
                .RuleFor(b => b.Description, f =>
                {
                    var intro = f.PickRandom(DescriptionTemplates);
                    var detail = f.PickRandom(DescriptionTemplates);
                    return $"{intro} {detail}";
                })
                .RuleFor(b => b.CoverImageUrl, f => $"https://picsum.photos/seed/{f.Random.Guid()}/400/600")
                .RuleFor(b => b.Publisher, f => f.PickRandom(Publishers))
                .RuleFor(b => b.PublicationDate, f => f.Date.Past(30))
                .RuleFor(b => b.Category, f => f.PickRandom(Categories))
                .RuleFor(b => b.ISBN, f => f.Random.Replace("978-##########"))
                .RuleFor(b => b.PageCount, f => f.Random.Int(120, 850))
                .RuleFor(b => b.CreatedAt, _ => DateTime.UtcNow);

            var books = faker.Generate(50);
            context.Books.AddRange(books);
            await context.SaveChangesAsync();
        }
        finally
        {
            CultureInfo.CurrentCulture = previousCulture;
            CultureInfo.CurrentUICulture = previousUiCulture;
        }
    }
}
