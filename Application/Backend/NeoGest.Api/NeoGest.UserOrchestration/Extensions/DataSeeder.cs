using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.DependencyInjection;
using AspNetCore.Identity.MongoDbCore.Models;
using Microsoft.AspNetCore.Identity;
using NeGesto.UserOrchestration.Entites;

namespace NeoGest.UserOrchestration.Extensions
{
    // ============================================================
    //  DataSeeder — NeoGest.UserOrchestration
    //  Classe utilitaire pour insérer les données initiales
    //  (rôles et utilisateur admin par défaut) au démarrage.
    // ============================================================

    public class DataSeeder
    {
        public static async Task SeedRolesAndAdminAsync(IServiceProvider serviceProvider)
        {
            var roleManager = serviceProvider.GetRequiredService<RoleManager<RoleEntity>>();
            var userManager = serviceProvider.GetRequiredService<UserManager<UserEntity>>();
            var logger      = serviceProvider.GetRequiredService<ILogger<DataSeeder>>();

            // 1. Définition des rôles de base
            var roles = new[] { "Admin", "HubManager", "HubAgent" };

            foreach (var role in roles)
            {
                if (!await roleManager.RoleExistsAsync(role))
                {
                    await roleManager.CreateAsync(new RoleEntity(role));
                    logger.LogInformation("Le rôle '{Role}' a été créé.", role);
                }
            }

            // 2. Création de l'Administrateur par défaut
            var adminEmail = "admin@neogest.com";
            var adminUser  = await userManager.FindByEmailAsync(adminEmail);
            var adminRoleEntity = await roleManager.FindByNameAsync("Admin");

            if (adminUser == null && adminRoleEntity != null)
            {
                logger.LogInformation("Création de l'Administrateur par défaut...");

                var newAdmin = new UserEntity
                {
                    UserName  = adminEmail,
                    Email     = adminEmail,
                    FirstName = "Super",
                    LastName  = "Admin",
                    Role      = "Admin",
                    RoleId    = adminRoleEntity.Id,
                    ThemeMode = "light",
                    CanLogin  = true,
                    RFID_Tag  = "MASTER-BA-123",
                    Phone     = "0000000000"
                };

                // Le mot de passe devra être changé lors de la mise en production
                var createResult = await userManager.CreateAsync(newAdmin, "Admin123!");

                if (createResult.Succeeded)
                {
                    await userManager.AddToRoleAsync(newAdmin, "Admin");
                    logger.LogInformation("Administrateur par défaut '{Email}' créé avec succès.", adminEmail);
                }
                else
                {
                    var errors = string.Join(", ", createResult.Errors.Select(e => e.Description));
                    logger.LogError("Échec de la création de l'Administrateur : {Errors}", errors);
                }
            }
            else
            {
                logger.LogInformation("L'Administrateur par défaut existe déjà.");
            }
        }
    }
}
