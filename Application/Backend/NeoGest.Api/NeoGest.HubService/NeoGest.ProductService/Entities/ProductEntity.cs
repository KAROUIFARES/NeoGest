using NeoGest.Common;

namespace NeoGest.ProductService.Entities
{
    /// <summary>
    /// Représente un produit stocké dans l'entrepôt.
    /// </summary>
    public class ProductEntity : IEntity
    {
        public Guid Id { get; set; }

        public string Name { get; set; } = string.Empty;

        public string Description { get; set; } = string.Empty;

        public decimal Price { get; set; }

        public int Quantity { get; set; }

        /// <summary>
        /// Date d'entrée dans l'entrepôt.
        /// </summary>
        public DateTimeOffset EntryDate { get; set; }

        /// <summary>
        /// Date de fabrication.
        /// </summary>
        public DateTimeOffset ManufacturingDate { get; set; }

        /// <summary>
        /// Date de fin d'utilisation (périmer).
        /// </summary>
        public DateTimeOffset ExpiryDate { get; set; }

        /// <summary>
        /// Adresse dans l'entrepôt pour la localisation électronique.
        /// </summary>
        public string WarehouseAddress { get; set; } = string.Empty;

        /// <summary>
        /// Seuil critique de réapprovisionnement.
        /// </summary>
        public int ReorderQuantity { get; set; }

        /// <summary>
        /// Adresse IP de la carte SLP associée.
        /// </summary>
        public string? SlpIp { get; set; }

        /// <summary>
        /// Numéro du pin (0-15) utilisé pour ce produit.
        /// </summary>
        public int? SlpPin { get; set; }
    }
}
