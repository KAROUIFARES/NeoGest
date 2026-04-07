using NeoGest.Common;

namespace NeoGest.OrderService.Entities
{
    public class Order : IEntity
    {
        public Guid Id { get; set; }
        public string OrderNumber { get; set; } = string.Empty;
        public DateTimeOffset CreatedDate { get; set; }
        public decimal TotalPrice { get; set; }
        public ClientInfo Client { get; set; } = new();
        public List<OrderItem> Items { get; set; } = new();
        public OrderStatus Status { get; set; }
        
        // Assignment for Preparation
        public Guid? AssignedAgentId { get; set; }
        public string? AssignedAgentName { get; set; }
        public string? PreparationRemark { get; set; }
    }

    public class OrderItem
    {
        public Guid ProductId { get; set; }
        public string ProductName { get; set; } = string.Empty;
        public decimal UnitPrice { get; set; }
        public int Quantity { get; set; }
    }

    public class ClientInfo
    {
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
    }

    public enum OrderStatus
    {
        Created,
        Modified,
        Confirmed,
        InPreparation,
        Prepared,
        Cancelled
    }
}
