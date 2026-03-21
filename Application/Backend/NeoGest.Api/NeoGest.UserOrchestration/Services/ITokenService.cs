using NeGesto.UserOrchestration.Entites;

namespace NeoGest.UserOrchestration.Services
{
    // ============================================================
    //  Interface ITokenService — NeoGest.UserOrchestration
    //  Définit le contrat pour la génération et gestion des tokens JWT
    //  et refresh tokens dans le cadre de l'authentification.
    // ============================================================

    /// <summary>
    /// Service responsable de la création, validation et gestion
    /// des tokens JWT (access token) et des refresh tokens.
    /// </summary>
    public interface ITokenService
    {
        /// <summary>
        /// Génère un token d'accès JWT signé pour un utilisateur donné.
        /// Le token contient les claims : UserId, Email, Role, FirstName, LastName.
        /// </summary>
        /// <param name="user">L'entité utilisateur pour laquelle générer le token.</param>
        /// <returns>Le token JWT sous forme de chaîne encodée.</returns>
        string GenerateAccessToken(UserEntity user);

        /// <summary>
        /// Génère un refresh token cryptographiquement sécurisé (GUID).
        /// Le refresh token est stocké dans Redis avec un TTL long.
        /// </summary>
        /// <returns>Un refresh token unique sous forme de chaîne.</returns>
        string GenerateRefreshToken();

        /// <summary>
        /// Extrait l'identifiant utilisateur depuis un token JWT (même expiré).
        /// Utilisé lors du logout pour identifier la session à invalider.
        /// </summary>
        /// <param name="token">Le token JWT à décoder.</param>
        /// <returns>L'identifiant utilisateur, ou null si le token est invalide.</returns>
        string? GetUserIdFromToken(string token);

        /// <summary>
        /// Vérifie si un token JWT est présent dans la blacklist Redis.
        /// Un token blacklisté ne doit pas être accepté même s'il est encore valide cryptographiquement.
        /// </summary>
        /// <param name="token">Le token JWT à vérifier.</param>
        /// <returns>True si le token est blacklisté (révoqué), False sinon.</returns>
        Task<bool> IsTokenBlacklistedAsync(string token);

        /// <summary>
        /// Ajoute un token JWT à la blacklist Redis lors de la déconnexion.
        /// Le token est conservé jusqu'à son expiration naturelle, puis supprimé automatiquement.
        /// </summary>
        /// <param name="token">Le token JWT à blacklister.</param>
        /// <param name="expiry">La durée jusqu'à l'expiration du token (TTL Redis).</param>
        Task BlacklistTokenAsync(string token, TimeSpan expiry);
    }
}
