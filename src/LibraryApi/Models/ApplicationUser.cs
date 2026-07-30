namespace LibraryApi.Models;

public class ApplicationUser : Microsoft.AspNetCore.Identity.IdentityUser
{
    public string FullName { get; set; } = string.Empty;
    public ICollection<Review> Reviews { get; set; } = [];
    public ICollection<Checkout> Checkouts { get; set; } = [];
}
