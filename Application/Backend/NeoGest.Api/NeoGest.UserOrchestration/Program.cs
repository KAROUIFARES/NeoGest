using MassTransit;
using System.Text;
using AspNetCore.Identity.MongoDbCore.Extensions;
using AspNetCore.Identity.MongoDbCore.Infrastructure;
using AspNetCore.Identity.MongoDbCore.Models;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.Identity;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using NeGesto.UserOrchestration.Entites;
using NeoGest.User.UserOrchestration.Repository;
using NeoGest.UserOrchestration.Services;
using NeoGest.UserOrchestration.Helpers;
using NeoGest.UserOrchestration.Extensions;
using NeoGest.Common.Security;
using Microsoft.AspNetCore.Mvc;

// ================================================================
//  Program.cs — NeoGest.UserOrchestration
//  Point d'entrée du microservice de gestion des utilisateurs.
//  Configuration : MongoDB Identity, JWT Auth, Redis, CORS, Swagger.
// ================================================================

var builder = WebApplication.CreateBuilder(args);

// ── 1. CONTRÔLEURS ───────────────────────────────────────────────
builder.Services.AddControllers()
    .AddJsonOptions(options =>
    {
        options.JsonSerializerOptions.PropertyNamingPolicy = System.Text.Json.JsonNamingPolicy.CamelCase;
    });

builder.Services.AddHttpClient();

// ── SECURITY HARDENING ───────────────────────────────────────────
builder.Services.AddNeoGestSecurity();

// ── API VERSIONING ───────────────────────────────────────────────
builder.Services.AddApiVersioning(options =>
{
    options.AssumeDefaultVersionWhenUnspecified = true;
    options.DefaultApiVersion = new ApiVersion(1, 0);
    options.ReportApiVersions = true;
});

// ── 2. SWAGGER / OPENAPI ─────────────────────────────────────────
// Configuration Swagger pour supporter l'authentification JWT Bearer
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title       = "NeoGest — User Orchestration API",
        Version     = "v1",
        Description = "Microservice de gestion des utilisateurs, de l'authentification JWT et des sessions Redis."
    });

    // Schéma de sécurité JWT pour Swagger UI (bouton "Authorize")
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name         = "Authorization",
        Type         = SecuritySchemeType.Http,
        Scheme       = "Bearer",
        BearerFormat = "JWT",
        In           = ParameterLocation.Header,
        Description  = "Entrez votre token JWT ici. Exemple : Bearer {votre_token}"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id   = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ── 3. MONGODB IDENTITY ──────────────────────────────────────────
// Configuration de ASP.NET Core Identity avec le store MongoDB
var mongoDbSettings = builder.Configuration.GetSection("MongoDbSettings");
var mongoIdentityConfig = new MongoDbIdentityConfiguration
{
    MongoDbSettings = new MongoDbSettings
    {
        ConnectionString = mongoDbSettings["ConnectionString"] ?? "mongodb://localhost:27017",
        DatabaseName     = mongoDbSettings["DatabaseName"]     ?? "NeoGestDb"
    },
    IdentityOptionsAction = options =>
    {
        // ── Paramètres du mot de passe ───────────────────────
        options.Password.RequireDigit           = true;
        options.Password.RequiredLength         = 8;
        options.Password.RequireUppercase       = true;
        options.Password.RequireLowercase       = true;
        options.Password.RequireNonAlphanumeric = true;

        // ── Paramètres du compte ─────────────────────────────
        options.User.RequireUniqueEmail         = true;

        // ── Paramètres de verrouillage ───────────────────────
        options.Lockout.DefaultLockoutTimeSpan  = TimeSpan.FromMinutes(15);
        options.Lockout.MaxFailedAccessAttempts = 5;
        options.Lockout.AllowedForNewUsers      = true;
    }
};

builder.Services.ConfigureMongoDbIdentity<UserEntity, RoleEntity, Guid>(mongoIdentityConfig)
    .AddUserManager<UserManager<UserEntity>>()
    .AddSignInManager<SignInManager<UserEntity>>()
    .AddDefaultTokenProviders();

builder.Services.AddSingleton<MongoDB.Driver.IMongoDatabase>(sp =>
{
    var client = new MongoDB.Driver.MongoClient(mongoDbSettings["ConnectionString"] ?? "mongodb://localhost:27017");
    return client.GetDatabase(mongoDbSettings["DatabaseName"] ?? "NeoGestDb");
});

// ── 4. AUTHENTIFICATION JWT BEARER ──────────────────────────────
// Configuration du middleware d'authentification JWT
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey   = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JwtSettings:SecretKey manquant.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme    = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        // Validation de la signature du token (HMAC-SHA256)
        ValidateIssuerSigningKey = true,
        IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),

        // Validation de l'émetteur et de l'audience
        ValidateIssuer   = true,
        ValidIssuer      = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience    = jwtSettings["Audience"],

        // Validation de la durée de vie du token
        ValidateLifetime         = true,
        ClockSkew                = TimeSpan.Zero,  // Pas de tolérance de décalage horaire

        // Mapping des claims pour Role et Name (valeurs exactes de ClaimTypes)
        RoleClaimType = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
        NameClaimType = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
    };

    // Interception des événements JWT pour vérifier la blacklist Redis
    options.Events = new JwtBearerEvents
    {
        OnTokenValidated = async context =>
        {
            // Vérification si le token est dans la blacklist Redis
            var tokenService = context.HttpContext.RequestServices.GetRequiredService<ITokenService>();
            var token        = context.HttpContext.Request.Headers["Authorization"]
                                   .ToString()
                                   .Replace("Bearer ", string.Empty, StringComparison.OrdinalIgnoreCase)
                                   .Trim();

            if (await tokenService.IsTokenBlacklistedAsync(token))
            {
                // Token révoqué → refus de la requête
                context.Fail("Token révoqué. Veuillez vous reconnecter.");
            }
        }
    };
});

// ── 5. AUTORISATION ──────────────────────────────────────────────
builder.Services.AddAuthorization();

// ── 6. REDIS ─────────────────────────────────────────────────────
// Cache Redis distribué pour : blacklist des tokens + sessions
var redisConnectionString = builder.Configuration["Redis:ConnectionString"]
    ?? throw new InvalidOperationException("Redis:ConnectionString manquant.");

builder.Services.AddStackExchangeRedisCache(options =>
{
    options.Configuration = redisConnectionString;
    options.InstanceName  = "NeoGest_";   // Préfixe toutes les clés Redis du microservice
});

// ── 7. CORS ──────────────────────────────────────────────────────
var allowedOrigins = builder.Configuration
    .GetSection("CorsSettings:AllowedOrigins")
    .Get<string[]>() ?? [];

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.WithOrigins(allowedOrigins)
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials()
    );
});

// ── 7.5 MASSTRANSIT & RABBITMQ ──────────────────────────────────
var rabbitMqSettings = builder.Configuration.GetSection("RabbitMqSettings");
builder.Services.AddMassTransit(x =>
{
    x.UsingRabbitMq((context, cfg) =>
    {
        cfg.Host(rabbitMqSettings["Host"], ushort.Parse(rabbitMqSettings["Port"] ?? "5672"), "/", h =>
        {
            h.Username(rabbitMqSettings["Username"]);
            h.Password(rabbitMqSettings["Password"]);
        });
        
        cfg.ConfigureEndpoints(context);
    });
});

// ── 8. INJECTION DES SERVICES APPLICATIFS ───────────────────────
// Services métier enregistrés en tant que Scoped (cycle de vie par requête HTTP)
builder.Services.AddScoped<ITokenService,             TokenService>();
builder.Services.AddScoped<ISessionService,           SessionService>();
builder.Services.AddScoped<IUserOrchestrationRepository, UserOrchestrationRepository>();

// ── 9. LOGGING ───────────────────────────────────────────────────
builder.Logging.AddConsole();

// ================================================================
//  PIPELINE HTTP
// ================================================================

var app = builder.Build();

// Swagger UI (disponible aussi en production pour faciliter les tests)
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI(c =>
    {
        c.SwaggerEndpoint("/swagger/v1/swagger.json", "NeoGest UserOrchestration v1");
        c.RoutePrefix = "swagger";   // Swagger accessible sur /swagger
    });
}

// Redirection HTTPS
app.UseHttpsRedirection();

// CORS doit être activé AVANT Authentication et Authorization
app.UseCors("AllowAll");

// Middleware de sécurité unifié (Headers, Rate Limiting, CSP)
app.UseNeoGestSecurity();

// Middleware d'authentification (vérifie le token JWT + blacklist Redis)
app.UseAuthentication();

// Middleware d'autorisation (vérifie les rôles et policies)
app.UseAuthorization();

// Mapping des contrôleurs
app.MapControllers();

// ── Exécution du Seeder d'Administrateur ────────────────────────
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        await NeoGest.UserOrchestration.Extensions.DataSeeder.SeedRolesAndAdminAsync(services);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Une erreur est survenue lors de l'initialisation des données de base.");
    }
}

app.Run();
