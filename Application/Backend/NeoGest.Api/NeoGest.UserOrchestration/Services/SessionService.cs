using System.Text.Json;
using Microsoft.Extensions.Caching.Distributed;

namespace NeoGest.UserOrchestration.Services
{
    // ============================================================
    //  SessionService — NeoGest.UserOrchestration
    //  Implémentation de la gestion des sessions utilisateur dans Redis.
    //  Chaque session est stockée sous la clé :
    //      "session:{userId}:{refreshToken}"
    //  avec un TTL automatique aligné sur l'expiration du refresh token.
    // ============================================================

    /// <summary>
    /// Implémentation de <see cref="ISessionService"/> utilisant Redis
    /// (<see cref="IDistributedCache"/>) pour le stockage des sessions utilisateur.
    /// </summary>
    public class SessionService : ISessionService
    {
        // ── Injection ────────────────────────────────────────────
        private readonly IDistributedCache _redisCache;

        /// <summary>Préfixe de toutes les clés de session dans Redis.</summary>
        private const string SessionPrefix = "session:";

        /// <summary>
        /// Initialise le SessionService avec le cache Redis injecté.
        /// </summary>
        public SessionService(IDistributedCache redisCache)
        {
            _redisCache = redisCache;
        }

        // ╔══════════════════════════════════════════════════════╗
        //  1. CRÉATION DE SESSION
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task CreateSessionAsync(
            string userId,
            string refreshToken,
            string deviceInfo,
            DateTime expiresAt)
        {
            // Construction de l'objet de session
            var session = new SessionData(
                UserId:       userId,
                RefreshToken: refreshToken,
                DeviceInfo:   deviceInfo,
                CreatedAt:    DateTime.UtcNow,
                ExpiresAt:    expiresAt
            );

            // Sérialisation en JSON pour le stockage Redis
            var serializedSession = JsonSerializer.Serialize(session);

            // Calcul du TTL : durée restante jusqu'à l'expiration
            var ttl = expiresAt - DateTime.UtcNow;
            if (ttl <= TimeSpan.Zero)
                throw new ArgumentException("La date d'expiration de la session doit être dans le futur.");

            var options = new DistributedCacheEntryOptions
            {
                AbsoluteExpirationRelativeToNow = ttl
            };

            // Stockage dans Redis : "session:{userId}:{refreshToken}"
            var key = BuildSessionKey(userId, refreshToken);
            await _redisCache.SetStringAsync(key, serializedSession, options);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  2. LECTURE DE SESSION
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task<SessionData?> GetSessionAsync(string userId, string refreshToken)
        {
            var key = BuildSessionKey(userId, refreshToken);
            var serializedSession = await _redisCache.GetStringAsync(key);

            if (serializedSession is null)
                return null; // Session inexistante ou expirée (Redis a supprimé la clé)

            // Désérialisation JSON → objet SessionData
            return JsonSerializer.Deserialize<SessionData>(serializedSession);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  3. INVALIDATION D'UNE SESSION SPÉCIFIQUE
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task InvalidateSessionAsync(string userId, string refreshToken)
        {
            var key = BuildSessionKey(userId, refreshToken);
            // Suppression de la clé Redis → session détruite immédiatement
            await _redisCache.RemoveAsync(key);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  MÉTHODES PRIVÉES
        // ╚══════════════════════════════════════════════════════╝

        /// <summary>
        /// Construit la clé Redis pour une session donnée.
        /// Format : "session:{userId}:{refreshToken}"
        /// </summary>
        private static string BuildSessionKey(string userId, string refreshToken)
            => $"{SessionPrefix}{userId}:{refreshToken}";
    }
}
