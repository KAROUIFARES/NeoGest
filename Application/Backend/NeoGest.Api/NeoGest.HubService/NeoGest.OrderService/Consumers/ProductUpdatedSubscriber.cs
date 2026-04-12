using MassTransit;
using NeoGest.Common;
using NeoGest.Common.Contracts;
using NeoGest.OrderService.Entities;

namespace NeoGest.OrderService.Consumers
{
    public class ProductUpdatedSubscriber : IConsumer<ProductUpdated>
    {
        private readonly IRepository<ProductCache> _repository;

        public ProductUpdatedSubscriber(IRepository<ProductCache> repository)
        {
            _repository = repository;
        }

        public async Task Consume(ConsumeContext<ProductUpdated> context)
        {
            var message = context.Message;
            var product = await _repository.GetAsync(message.Id);

            if (product != null)
            {
                product.Name = message.Name;
                product.Description = message.Description;
                product.Price = message.Price;
                product.AvailableQuantity = message.Quantity;
                product.WarehouseAddress = message.WarehouseAddress;
                product.SlpIp = message.SlpIp;
                product.SlpPin = message.SlpPin;
                await _repository.UpdateAsync(product);
            }
            else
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
