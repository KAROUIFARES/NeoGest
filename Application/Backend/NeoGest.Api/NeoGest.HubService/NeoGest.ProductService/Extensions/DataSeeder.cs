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
    }
}
