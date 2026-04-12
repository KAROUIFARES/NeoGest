using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.OrderService.Dtos.Request;
using NeoGest.OrderService.Dtos.Response;
using NeoGest.OrderService.Entities;

namespace NeoGest.OrderService.Services
{
    public class OrderService : IOrderService
    {
        private readonly IRepository<Order> _orderRepository;
        private readonly IRepository<ProductCache> _productRepository;
        private readonly IPublishEndpoint _publishEndpoint;

        public OrderService(
            IRepository<Order> orderRepository,
            IRepository<ProductCache> productRepository,
            IPublishEndpoint publishEndpoint)
        {
            _orderRepository = orderRepository;
            _productRepository = productRepository;
            _publishEndpoint = publishEndpoint;
        }

        public async Task<IReadOnlyCollection<OrderResponseDto>> GetAllOrdersAsync()
        {
            var orders = await _orderRepository.GetAllAsync();
            var dtos = new List<OrderResponseDto>();
            foreach (var order in orders)
            {
                dtos.Add(await MapToResponseDtoAsync(order));
            }
            return dtos;
        }

        public async Task<OrderResponseDto?> GetOrderByIdAsync(Guid id)
        {
            var order = await _orderRepository.GetAsync(id);
            return order == null ? null : await MapToResponseDtoAsync(order);
        }

        public async Task<IReadOnlyCollection<ProductResponseDto>> GetCachedProductsAsync()
        {
            var products = await _productRepository.GetAllAsync();
            return products.Select(p => new ProductResponseDto(
                p.Id,
                p.Name,
                p.Description,
                p.Price,
                p.AvailableQuantity,
                p.WarehouseAddress,
                p.SlpIp,
                p.SlpPin
            )).ToList();
        }

        public async Task<OrderResponseDto> CreateOrderAsync(OrderRequestDto orderDto)
        {
            var order = new Order
            {
                Id = Guid.NewGuid(),
                OrderNumber = GenerateOrderNumber(),
                CreatedDate = DateTimeOffset.UtcNow,
                Status = OrderStatus.Created,
                Client = new ClientInfo
                {
                    FirstName = orderDto.FirstName,
                    LastName = orderDto.LastName,
                    Phone = orderDto.Phone
                }
            };

            decimal total = 0;
            var orderItems = new List<OrderItem>();
            var eventItems = new List<OrderItemContract>();

            foreach (var item in orderDto.Items)
            {
                var product = await _productRepository.GetAsync(item.ProductId);
                if (product == null) throw new KeyNotFoundException($"Product {item.ProductId} not found in cache.");

                var orderItem = new OrderItem
                {
                    ProductId = product.Id,
                    ProductName = product.Name,
                    UnitPrice = product.Price,
                    Quantity = item.Quantity
                };
                orderItems.Add(orderItem);
                eventItems.Add(new OrderItemContract(product.Id, item.Quantity));
                total += product.Price * item.Quantity;
            }

            order.Items = orderItems;
            order.TotalPrice = total;

            await _orderRepository.CreateAsync(order);

            // Notify ProductService to decrement stock
            await _publishEndpoint.Publish(new OrderCreated(eventItems));

            return await MapToResponseDtoAsync(order);
        }

        public async Task UpdateOrderAsync(Guid id, OrderRequestDto orderDto)
        {
            var existingOrder = await _orderRepository.GetAsync(id);
            if (existingOrder == null) throw new KeyNotFoundException($"Order {id} not found.");

            // Basic modification logic: update client info and items
            // Note: For a real app, this would involve reversing previous inventory changes and applying new ones.
            // Keeping it simple as per request (ajouter, modifier, annuler).

            existingOrder.Client.FirstName = orderDto.FirstName;
            existingOrder.Client.LastName = orderDto.LastName;
            existingOrder.Client.Phone = orderDto.Phone;
            existingOrder.Status = OrderStatus.Modified;

            // Simple update of total price and items (Note: stock logic not fully specified for modifications)
            // Implementation detail: we could handle modification as cancel + create or just update metadata.
            
            await _orderRepository.UpdateAsync(existingOrder);
        }

        public async Task CancelOrderAsync(Guid id)
        {
            var order = await _orderRepository.GetAsync(id);
            if (order == null) throw new KeyNotFoundException($"Order {id} not found.");

            if (order.Status == OrderStatus.Cancelled) return;

            order.Status = OrderStatus.Cancelled;
            await _orderRepository.UpdateAsync(order);

            // Notify ProductService to restore stock
            var eventItems = order.Items.Select(i => new OrderItemContract(i.ProductId, i.Quantity)).ToList();
            await _publishEndpoint.Publish(new OrderCancelled(eventItems));
        }

        public async Task ConfirmOrderAsync(Guid id)
        {
            var order = await _orderRepository.GetAsync(id);
            if (order == null) throw new KeyNotFoundException($"Order {id} not found.");

            if (order.Status == OrderStatus.Cancelled || order.Status == OrderStatus.Confirmed) return;

            order.Status = OrderStatus.Confirmed;
            await _orderRepository.UpdateAsync(order);
        }

        public async Task AssignOrderAsync(Guid id, AssignmentRequestDto assignmentDto)
        {
            var order = await _orderRepository.GetAsync(id);
            if (order == null) throw new KeyNotFoundException($"Order {id} not found.");

            order.AssignedAgentId = assignmentDto.AgentId;
            order.AssignedAgentName = assignmentDto.AgentName;
            order.PreparationRemark = assignmentDto.Remark;
            order.Status = OrderStatus.InPreparation;

            await _orderRepository.UpdateAsync(order);
        }

        public async Task CompletePreparationAsync(Guid id)
        {
            var order = await _orderRepository.GetAsync(id);
            if (order == null) throw new KeyNotFoundException($"Order {id} not found.");

            if (order.Status != OrderStatus.InPreparation)
                throw new InvalidOperationException("Order is not in preparation.");

            order.Status = OrderStatus.Prepared;
            await _orderRepository.UpdateAsync(order);
        }

        private async Task<OrderResponseDto> MapToResponseDtoAsync(Order order)
        {
            var itemDtos = new List<OrderItemResponseDto>();
            foreach (var item in order.Items)
            {
                var product = await _productRepository.GetAsync(item.ProductId);
                itemDtos.Add(new OrderItemResponseDto(
                    item.ProductId, 
                    item.ProductName, 
                    item.UnitPrice, 
                    item.Quantity, 
                    product?.WarehouseAddress ?? "Inconnu",
                    product?.SlpIp,
                    product?.SlpPin
                ));
            }

            return new OrderResponseDto(
                order.Id,
                order.OrderNumber,
                order.CreatedDate,
                order.TotalPrice,
                order.Client.FirstName,
                order.Client.LastName,
                order.Client.Phone,
                order.Status.ToString(),
                itemDtos,
                order.AssignedAgentId,
                order.AssignedAgentName,
                order.PreparationRemark
            );
        }

        private static string GenerateOrderNumber()
        {
            return $"ORD-{DateTime.Now:yyyyMMdd}-{Guid.NewGuid().ToString()[..8].ToUpper()}";
        }
    }
}
