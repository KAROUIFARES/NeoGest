namespace NeoGest.ProductService.Dtos.Response
{
    public record SLPResponseDto(Guid Id, string Name, string IpAddress, int TotalPins, int AvailablePins, bool IsActive);
}
