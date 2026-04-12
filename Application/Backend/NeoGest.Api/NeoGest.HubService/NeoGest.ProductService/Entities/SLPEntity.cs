using NeoGest.Common;

namespace NeoGest.ProductService.Entities
{
    /// <summary>
    /// Représente une carte ESP32 (Smart Location Picker) dans l'entrepôt.
    /// </summary>
    public class SLPEntity : IEntity
    {
        public Guid Id { get; set; }

        /// <summary>
        /// Nom convivial pour identifier l'emplacement (ex: "Rayon A", "Zone Frais").
        /// </summary>
        public string Name { get; set; } = string.Empty;

        /// <summary>
        /// Adresse IP de la carte sur le réseau local.
        /// </summary>
        public string IpAddress { get; set; } = string.Empty;

        /// <summary>
        /// Nombre total de pins (canaux) disponibles sur le multiplexeur (par défaut 16).
        /// </summary>
        public int TotalPins { get; set; } = 16;

        /// <summary>
        /// Indique si le module est actif ou désactivé.
        /// </summary>
        public bool IsActive { get; set; } = true;

        public DateTimeOffset CreatedAt { get; set; } = DateTimeOffset.Now;
    }
}
