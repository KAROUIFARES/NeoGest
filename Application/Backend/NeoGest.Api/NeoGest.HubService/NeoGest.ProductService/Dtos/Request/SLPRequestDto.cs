namespace NeoGest.ProductService.Dtos.Request
{
    public record SLPRequestDto(string Name, string IpAddress, int TotalPins = 16);
}
