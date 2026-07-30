using LibraryApi.DTOs;
using Microsoft.AspNetCore.SignalR;

namespace LibraryApi.Hubs;

public class LibraryHub : Hub
{
    public async Task NotifyBookAvailabilityChanged(BookSummaryDto book)
    {
        await Clients.All.SendAsync("BookAvailabilityChanged", book);
    }
}
