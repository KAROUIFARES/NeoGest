using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.OrderService.Entities;

namespace NeoGest.OrderService.Consumers
{
    public class ProductCreatedSubscriber : IConsumer<ProductCreated>
    {
        private readonly IRepository<ProductCache> _repository;

        public ProductCreatedSubscriber(IRepository<ProductCache> repository)
        {
            _repository = repository;
        }

        public async Task Consume(ConsumeContext<ProductCreated> context)
        {
            var message = context.Message;
            var product = await _repository.GetAsync(message.Id);

            if (product == null)
            {
                product = new ProductCache
                {
                    Id = message.Id,
                    Name = message.Name,
                    Description = message.Description,
                    Price = message.Price,
                    AvailableQuantity = message.Quantity,
                    WarehouseAddress = message.WarehouseAddress,
                    SlpIp = message.SlpIp,
                    SlpPin = message.SlpPin
                };
                await _repository.CreateAsync(product);
            }
        }
    }
}
