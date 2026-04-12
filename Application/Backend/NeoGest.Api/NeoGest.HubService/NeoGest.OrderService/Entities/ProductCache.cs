using NeoGest.Common;

namespace NeoGest.OrderService.Entities
{
    public class ProductCache : IEntity
    {
        public Guid Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Description { get; set; } = string.Empty;
        public decimal Price { get; set; }
        public int AvailableQuantity { get; set; }
        public string WarehouseAddress { get; set; } = string.Empty;
        public string? SlpIp { get; set; }
        public int? SlpPin { get; set; }
    }
}
