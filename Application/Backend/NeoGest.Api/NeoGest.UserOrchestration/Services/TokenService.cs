using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Distributed;
using Microsoft.IdentityModel.Tokens;
using NeGesto.UserOrchestration.Entites;

namespace NeoGest.UserOrchestration.Services
{
    // ============================================================
    //  TokenService — NeoGest.UserOrchestration
    //  Implémentation du service de gestion des tokens JWT.
    //  - Génère des Access Tokens JWT signés (HMAC-SHA256)
    //  - Génère des Refresh Tokens cryptographiquement sécurisés
    //  - Blackliste les tokens révoqués dans Redis (TTL = expiry du token)
    // ============================================================

    /// <summary>
    /// Implémentation de <see cref="ITokenService"/> utilisant les JWT Bearer Tokens
    /// et Redis (<see cref="IDistributedCache"/>) pour la blacklist des tokens révoqués.
    /// </summary>
    public class TokenService : ITokenService
    {
        // ── Injections ───────────────────────────────────────────
        private readonly IConfiguration _configuration;
        private readonly IDistributedCache _redisCache;

        // ── Préfixe Redis pour les tokens blacklistés ────────────
        // Format clé : "blacklist:{token_hash}"  (on stocke le hash SHA256 du token
        // pour éviter de stocker le token complet en clair dans Redis)
        private const string BlacklistPrefix = "blacklist:";

        /// <summary>
        /// Initialise le TokenService avec la configuration et le cache Redis.
        /// </summary>
        public TokenService(IConfiguration configuration, IDistributedCache redisCache)
        {
            _configuration = configuration;
            _redisCache = redisCache;
        }

        // ╔══════════════════════════════════════════════════════╗
        //  1. GÉNÉRATION DE L'ACCESS TOKEN JWT
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public string GenerateAccessToken(UserEntity user)
        {
            // Récupération de la configuration JWT depuis appsettings.json
            var jwtSettings = _configuration.GetSection("JwtSettings");
            var secretKey   = jwtSettings["SecretKey"]  ?? throw new InvalidOperationException("JwtSettings:SecretKey est manquant.");
            var issuer      = jwtSettings["Issuer"]     ?? "NeoGest";
            var audience    = jwtSettings["Audience"]   ?? "NeoGestClients";
            var expiryMinutes = int.Parse(jwtSettings["AccessTokenExpiryMinutes"] ?? "60");

            // Clé de signature HMAC-SHA256
            var key   = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey));
            var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

            // Claims embarqués dans le token (informations non-sensibles)
            var claims = new List<Claim>
            {
                new Claim(JwtRegisteredClaimNames.Sub,   user.Id.ToString()),
                new Claim(JwtRegisteredClaimNames.Email, user.Email ?? string.Empty),
                new Claim(JwtRegisteredClaimNames.Jti,   Guid.NewGuid().ToString()),   // JWT ID unique
                new Claim(ClaimTypes.NameIdentifier,     user.Id.ToString()),
                new Claim(ClaimTypes.Name,               user.UserName ?? string.Empty),
                new Claim(ClaimTypes.GivenName,          user.FirstName),
                new Claim(ClaimTypes.Surname,            user.LastName),
                new Claim(ClaimTypes.Role,               user.Role),
            };

            // Construction du token JWT
            var token = new JwtSecurityToken(
                issuer:             issuer,
                audience:           audience,
                claims:             claims,
                notBefore:          DateTime.UtcNow,
                expires:            DateTime.UtcNow.AddMinutes(expiryMinutes),
                signingCredentials: creds
            );

            return new JwtSecurityTokenHandler().WriteToken(token);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  2. GÉNÉRATION DU REFRESH TOKEN
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public string GenerateRefreshToken()
        {
            // Génération d'un token aléatoire cryptographiquement sûr (32 octets → 64 hex chars)
            var randomBytes = RandomNumberGenerator.GetBytes(32);
            return Convert.ToHexString(randomBytes).ToLowerInvariant();
        }

        // ╔══════════════════════════════════════════════════════╗
        //  3. EXTRACTION DE L'ID UTILISATEUR DEPUIS UN TOKEN
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public string? GetUserIdFromToken(string token)
        {
            try
            {
                var handler    = new JwtSecurityTokenHandler();
                var jwtToken   = handler.ReadJwtToken(token);
                // Le claim "sub" contient l'UserId
                return jwtToken.Claims.FirstOrDefault(c => c.Type == JwtRegisteredClaimNames.Sub)?.Value;
            }
            catch
            {
                // Token malformé : on retourne null
                return null;
            }
        }

        // ╔══════════════════════════════════════════════════════╗
        //  4. VÉRIFICATION DE LA BLACKLIST
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task<bool> IsTokenBlacklistedAsync(string token)
        {
            var tokenHash = ComputeTokenHash(token);
            var cachedValue = await _redisCache.GetStringAsync($"{BlacklistPrefix}{tokenHash}");
            // Si une valeur est présente dans Redis → token révoqué
            return cachedValue is not null;
        }

        // ╔══════════════════════════════════════════════════════╗
        //  5. AJOUT À LA BLACKLIST
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task BlacklistTokenAsync(string token, TimeSpan expiry)
        {
            var tokenHash = ComputeTokenHash(token);
            var options   = new DistributedCacheEntryOptions
            {
                // Le TTL Redis correspond à la durée de vie restante du token
                AbsoluteExpirationRelativeToNow = expiry
            };
            // On stocke "revoked" comme valeur symbolique (la clé suffit à identifier le token)
            await _redisCache.SetStringAsync($"{BlacklistPrefix}{tokenHash}", "revoked", options);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  MÉTHODES PRIVÉES
        // ╚══════════════════════════════════════════════════════╝

        /// <summary>
        /// Calcule le hash SHA256 d'un token pour l'utiliser comme clé Redis.
        /// Évite de stocker le token en clair dans Redis.
        /// </summary>
        private static string ComputeTokenHash(string token)
        {
            var bytes = SHA256.HashData(Encoding.UTF8.GetBytes(token));
            return Convert.ToHexString(bytes).ToLowerInvariant();
        }
    }
}
