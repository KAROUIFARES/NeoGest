using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.ProductService.Entities;

namespace NeoGest.ProductService.Consumers
{
    public class OrderCancelledConsumer : IConsumer<OrderCancelled>
    {
        private readonly IRepository<ProductEntity> _repository;
        private readonly IPublishEndpoint _publishEndpoint;

        public OrderCancelledConsumer(IRepository<ProductEntity> repository, IPublishEndpoint publishEndpoint)
        {
            _repository = repository;
            _publishEndpoint = publishEndpoint;
        }

        public async Task Consume(ConsumeContext<OrderCancelled> context)
        {
            var message = context.Message;

            foreach (var item in message.Items)
            {
                var product = await _repository.GetAsync(item.ProductId);
                if (product != null)
                {
                    product.Quantity += item.Quantity;
                    await _repository.UpdateAsync(product);

                    // Notify Other Services (OrderService Cache)
                    await _publishEndpoint.Publish(new ProductUpdated(
                        product.Id, 
                        product.Name, 
                        product.Description, 
                        product.Price, 
                        product.Quantity,
                        product.WarehouseAddress,
                        product.SlpIp,
                        product.SlpPin));
                }
            }
        }
    }
}
