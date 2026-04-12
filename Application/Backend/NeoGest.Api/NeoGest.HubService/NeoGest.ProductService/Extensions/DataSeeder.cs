using NeoGest.Common;
using NeoGest.ProductService.Entities;

namespace NeoGest.ProductService.Extensions
{
    public static class DataSeeder
    {
        public static async Task SeedProductsAsync(IServiceProvider serviceProvider)
        {
            var repository = serviceProvider.GetRequiredService<IRepository<ProductEntity>>();
            
            var existingProducts = await repository.GetAllAsync();
            if (existingProducts.Any()) return;

            var product = new ProductEntity
            {
                Id = Guid.NewGuid(),
                Name = "Produit de Test",
                Description = "Ceci est un produit généré automatiquement pour le test.",
                Price = 150.50m,
                Quantity = 25,
                EntryDate = DateTimeOffset.Now,
                ManufacturingDate = DateTimeOffset.Now.AddMonths(-2),
                ExpiryDate = DateTimeOffset.Now.AddYears(1),
                WarehouseAddress = "Zone A-12-B"
            };

            await repository.CreateAsync(product);
        }

        public static async Task SeedSLPsAsync(IServiceProvider serviceProvider)
        {
            var repository = serviceProvider.GetRequiredService<IRepository<SLPEntity>>();
            
            var existingSlps = await repository.GetAllAsync();
            if (existingSlps.Any()) return;

            var slps = new List<SLPEntity>
            {
                new SLPEntity { Id = Guid.NewGuid(), Name = "Rayon A - Zone 1", IpAddress = "192.168.1.50", TotalPins = 16, IsActive = true },
                new SLPEntity { Id = Guid.NewGuid(), Name = "Rayon B - Zone 2", IpAddress = "192.168.1.51", TotalPins = 16, IsActive = false },
                new SLPEntity { Id = Guid.NewGuid(), Name = "Zone Expédition", IpAddress = "192.168.43.158", TotalPins = 16, IsActive = true }
            };

            foreach (var slp in slps) {
                await repository.CreateAsync(slp);
            }
        }
    }
}
