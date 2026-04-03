using System;
using Microsoft.Extensions.Configuration;
using System.Collections.Generic;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using AspNetCore.Identity.MongoDbCore.Models;
using Microsoft.Extensions.DependencyInjection;
using NeGest.UserOrchestration.Dto.Response;
using NeGesto.UserOrchestration.Dtos;
using NeGesto.UserOrchestration.Entites;
using NeoGest.UserOrchestration.Helpers;
using NeoGest.UserOrchestration.Services;
using System.IdentityModel.Tokens.Jwt;
using System.Linq;
using MongoDB.Driver;

namespace NeoGest.User.UserOrchestration.Repository
{
    // ============================================================
    //  UserOrchestrationRepository — NeoGest.UserOrchestration
    //  Implémentation des services de gestion des utilisateurs
    //  utilisant ASP.NET Core Identity et MongoDB.
    // ============================================================
    public class UserOrchestrationRepository : IUserOrchestrationRepository
    {
        private readonly UserManager<UserEntity> _userManager;
        private readonly SignInManager<UserEntity> _signInManager;
        private readonly ITokenService _tokenService;
        private readonly ISessionService _sessionService;
        private readonly IConfiguration _configuration;
        private readonly IMongoCollection<AttendanceLog> _attendanceLogs;

        public UserOrchestrationRepository(
            UserManager<UserEntity> userManager,
            SignInManager<UserEntity> signInManager,
            ITokenService tokenService,
            ISessionService sessionService,
            IConfiguration configuration,
            IMongoDatabase mongoDatabase)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _tokenService = tokenService;
            _sessionService = sessionService;
            _configuration = configuration;
            _attendanceLogs = mongoDatabase.GetCollection<AttendanceLog>("AttendanceLogs");
        }

        // ╔══════════════════════════════════════════════════════╗
        //  1. GESTION DES UTILISATEURS (CRUD)
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task<ApiResponseObject> AddUserResponseAsync(AddUserRequest req)
        {
            // Résoudre l'identifiant du rôle en nom de rôle
            var roleManager = _signInManager.Context.RequestServices.GetRequiredService<RoleManager<RoleEntity>>();
            var roleEntity = await roleManager.FindByIdAsync(req.RoleId.ToString());
            if (roleEntity is null)
                return new ApiResponseObject(null, "Rôle introuvable.", false);

            var user = new UserEntity
            {
                FirstName = req.FirstName,
                LastName  = req.LastName,
                UserName  = req.UserName,
                Email     = req.Email,
                Phone     = req.Phone,
                Role      = roleEntity.Name!,
                RoleId    = roleEntity.Id,
                RFID_Tag  = req.RFID_Tag ?? string.Empty,   // RFID assigné séparément via l'interface
                CanLogin  = true,
                IsClockedIn = false
            };

            var result = await _userManager.CreateAsync(user, req.Password);
            if (result.Succeeded)
            {
                await _userManager.AddToRoleAsync(user, roleEntity.Name!);
                return new ApiResponseObject(user.ToUserViewDto(), "Utilisateur créé avec succès.", true);
            }

            var errorMessages = BuildFrenchErrorMessages(result.Errors);
            return new ApiResponseObject(null, $"Échec de la création : {errorMessages}", false);
        }

        /// <inheritdoc/>
        public async Task<UserViewDto?> GetUserByIdAsync(Guid userId)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            return user?.ToUserViewDto();
        }

        /// <inheritdoc/>
        public async Task<IEnumerable<UserViewDto>> GetAllUsersAsync()
        {
            var users = _userManager.Users.ToList();
            return users.Select(u => u.ToUserViewDto());
        }

        /// <inheritdoc/>
        public async Task<IEnumerable<UserViewDto>> GetUsersByRoleAsync(string roleName)
        {
            var usersInRole = await _userManager.GetUsersInRoleAsync(roleName);
            return usersInRole.Select(u => u.ToUserViewDto());
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> ToggleUserStatusAsync(Guid userId, bool canLogin)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            user.CanLogin = canLogin;
            var result = await _userManager.UpdateAsync(user);

            if (result.Succeeded)
            {
                string statusText = canLogin ? "activé" : "désactivé";
                return new ApiResponseObject(null, $"Le compte de {user.FirstName} a été {statusText} avec succès.", true);
            }

            return new ApiResponseObject(null, "Erreur lors de la modification du statut.", false);
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> UpdateUserAsync(Guid userId, UpdateUserRequest req)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user is null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            // Résoudre l'identifiant du rôle en nom de rôle
            var roleManager = _signInManager.Context.RequestServices.GetRequiredService<RoleManager<RoleEntity>>();
            var roleEntity = await roleManager.FindByIdAsync(req.RoleId.ToString());
            if (roleEntity is null)
                return new ApiResponseObject(null, "Rôle introuvable.", false);

            user.FirstName = req.FirstName;
            user.LastName  = req.LastName;
            user.Phone     = req.Phone;

            // Si le rôle change, on met à jour Identity
            if (user.Role != roleEntity.Name)
            {
                var currentRoles = await _userManager.GetRolesAsync(user);
                await _userManager.RemoveFromRolesAsync(user, currentRoles);
                await _userManager.AddToRoleAsync(user, roleEntity.Name!);
                user.Role = roleEntity.Name!;
                user.RoleId = roleEntity.Id;
            }

            var result = await _userManager.UpdateAsync(user);
            return result.Succeeded 
                ? new ApiResponseObject(user.ToUserViewDto(), "Informations mises à jour.", true)
                : new ApiResponseObject(null, BuildFrenchErrorMessages(result.Errors), false);
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> UpdateUserRfidTagAsync(Guid userId, string newRfidTag)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user is null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            user.RFID_Tag = newRfidTag;
            var result = await _userManager.UpdateAsync(user);

            return result.Succeeded 
                ? new ApiResponseObject(user.ToUserViewDto(), "Tag RFID mis à jour.", true)
                : new ApiResponseObject(null, "Erreur lors de la mise à jour du tag.", false);
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> UpdateThemeAsync(Guid userId, string themeMode)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user is null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            user.ThemeMode = themeMode;
            var result = await _userManager.UpdateAsync(user);

            return result.Succeeded 
                ? new ApiResponseObject(user.ToUserViewDto(), "Thème mis à jour avec succès.", true)
                : new ApiResponseObject(null, "Erreur lors de la mise à jour du thème.", false);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  2. AUTHENTIFICATION (LOGIN/LOGOUT)
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task<AuthResponseDto?> LoginAsync(UserLoginRequest loginRequest, string deviceInfo)
        {
            var user = await _userManager.FindByEmailAsync(loginRequest.Email);
            if (user == null || !user.CanLogin) return null;

            if (!user.IsClockedIn) throw new Exception("Pointage requis. Vous devez pointer via le SGP pour vous authentifier.");

            var result = await _signInManager.CheckPasswordSignInAsync(user, loginRequest.Password, false);
            if (!result.Succeeded) return null;

            var accessToken = _tokenService.GenerateAccessToken(user);
            var refreshToken = _tokenService.GenerateRefreshToken();

            await _sessionService.CreateSessionAsync(user.Id.ToString(), refreshToken, deviceInfo, DateTime.UtcNow.AddDays(7));

            return new AuthResponseDto(
                AccessToken: accessToken,
                RefreshToken: refreshToken,
                ExpiresAt: DateTime.UtcNow.AddMinutes(60),
                TokenType: "Bearer",
                User: user.ToUserViewDto()
            );
        }

        /// <inheritdoc/>
        public async Task<MessageResponseDto> LogoutAsync(string userId, string accessToken, string refreshToken)
        {
            try {
                var handler = new JwtSecurityTokenHandler();
                var jwtToken = handler.ReadJwtToken(accessToken);
                var remaining = jwtToken.ValidTo - DateTime.UtcNow;

                if (remaining > TimeSpan.Zero)
                    await _tokenService.BlacklistTokenAsync(accessToken, remaining);

                await _sessionService.InvalidateSessionAsync(userId, refreshToken);
                return new MessageResponseDto("Déconnexion réussie.", true);
            }
            catch {
                return new MessageResponseDto("Erreur lors de la déconnexion.", false);
            }
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> AdminChangePasswordAsync(Guid userId, AdminChangePasswordRequest req)
        {
            if (req.NewPassword != req.ConfirmNewPassword)
                return new ApiResponseObject(null, "Les mots de passe ne correspondent pas.", false);

            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            var token = await _userManager.GeneratePasswordResetTokenAsync(user);
            var result = await _userManager.ResetPasswordAsync(user, token, req.NewPassword);

            return result.Succeeded
                ? new ApiResponseObject(null, "Mot de passe modifié par l'administrateur.", true)
                : new ApiResponseObject(null, BuildFrenchErrorMessages(result.Errors), false);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  3. GESTION DES RÔLES
        // ╚══════════════════════════════════════════════════════╝

        /// <inheritdoc/>
        public async Task<IEnumerable<RoleDto>> GetAllRolesAsync()
        {
            var roleManager = _signInManager.Context.RequestServices.GetRequiredService<RoleManager<RoleEntity>>();
            var roles = roleManager.Roles.ToList();
            return roles.Select(r => new RoleDto(r.Id, r.Name!, r.IsEnabled));
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> AddRoleAsync(AddRoleRequest req)
        {
            var roleManager = _signInManager.Context.RequestServices.GetRequiredService<RoleManager<RoleEntity>>();
            if (await roleManager.RoleExistsAsync(req.RoleName))
                return new ApiResponseObject(null, $"Le rôle '{req.RoleName}' existe déjà.", false);

            var result = await roleManager.CreateAsync(new RoleEntity(req.RoleName));
            return result.Succeeded
                ? new ApiResponseObject(null, $"Rôle '{req.RoleName}' créé.", true)
                : new ApiResponseObject(null, "Erreur création rôle.", false);
        }

        /// <inheritdoc/>
        public async Task<ApiResponseObject> ToggleRoleStatusAsync(string roleName, bool isEnabled)
        {
            var roleManager = _signInManager.Context.RequestServices.GetRequiredService<RoleManager<RoleEntity>>();
            var role = await roleManager.FindByNameAsync(roleName);
            if (role == null) return new ApiResponseObject(null, "Rôle introuvable.", false);

            role.IsEnabled = isEnabled;
            var result = await roleManager.UpdateAsync(role);
            return result.Succeeded
                ? new ApiResponseObject(null, $"Statut du rôle '{roleName}' mis à jour.", true)
                : new ApiResponseObject(null, "Erreur mise à jour rôle.", false);
        }

        // ╔══════════════════════════════════════════════════════╗
        //  4. SGP POINTAGE & ATTENDANCE
        // ╚══════════════════════════════════════════════════════╝

        public async Task<MessageResponseDto> ProcessRfidScanAsync(string rfidTag)
        {
            var user = _userManager.Users.FirstOrDefault(u => u.RFID_Tag == rfidTag);
            if (user == null) 
                return new MessageResponseDto("Badge Inconnu", false);

            if (!user.IsClockedIn)
            {
                // Entrée
                user.IsClockedIn = true;
                await _userManager.UpdateAsync(user);

                var log = new AttendanceLog { UserId = user.Id.ToString(), EntryTime = DateTime.UtcNow };
                await _attendanceLogs.InsertOneAsync(log);

                return new MessageResponseDto($"Bienvenue {user.FirstName}", true);
            }
            else
            {
                // Sortie
                user.IsClockedIn = false;
                await _userManager.UpdateAsync(user);

                var openLog = await _attendanceLogs.Find(x => x.UserId == user.Id.ToString() && x.ExitTime == null)
                                                   .SortByDescending(x => x.EntryTime)
                                                   .FirstOrDefaultAsync();
                
                if (openLog != null)
                {
                    openLog.ExitTime = DateTime.UtcNow;
                    await _attendanceLogs.ReplaceOneAsync(x => x.Id == openLog.Id, openLog);
                }

                return new MessageResponseDto($"A tres bientot {user.FirstName}", true);
            }
        }

        public async Task<ApiResponseObject> AssignRfidTagAsync(Guid userId, string rfidTag)
        {
            var user = await _userManager.FindByIdAsync(userId.ToString());
            if (user == null) return new ApiResponseObject(null, "Utilisateur introuvable.", false);

            // Vérifier si le badge est déjà assigné
            var existingUser = _userManager.Users.FirstOrDefault(u => u.RFID_Tag == rfidTag);
            if (existingUser != null)
                return new ApiResponseObject(null, "Ce badge est déjà assigné à " + existingUser.FirstName, false);

            user.RFID_Tag = rfidTag;
            var result = await _userManager.UpdateAsync(user);

            return result.Succeeded 
                ? new ApiResponseObject(user.ToUserViewDto(), "Badge RFID assigné avec succès.", true)
                : new ApiResponseObject(null, "Erreur lors de l'assignation.", false);
        }

        public async Task<IEnumerable<AttendanceLog>> GetUserAttendanceAsync(Guid userId)
        {
            var logs = await _attendanceLogs.Find(x => x.UserId == userId.ToString())
                                            .SortByDescending(x => x.EntryTime)
                                            .ToListAsync();
            return logs;
        }

        private static string BuildFrenchErrorMessages(IEnumerable<IdentityError> errors)
        {
            var translations = new Dictionary<string, string>
            {
                ["Passwords must have at least one non alphanumeric character."] = "Le mot de passe doit contenir au moins un caractère spécial.",
                ["Passwords must have at least one digit ('0'-'9')."] = "Le mot de passe doit contenir au moins un chiffre.",
                ["Passwords must have at least one uppercase ('A'-'Z')."] = "Le mot de passe doit contenir au moins une majuscule."
            };

            return string.Join(" ", errors.Select(e => translations.GetValueOrDefault(e.Description, e.Description)));
        }
    }
}
