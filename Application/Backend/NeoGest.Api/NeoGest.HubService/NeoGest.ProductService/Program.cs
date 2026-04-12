using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using NeoGest.Common.MongoDB;
using NeoGest.Common.Settings;
using NeoGest.Common.MassTransit;
using NeoGest.ProductService.Entities;
using NeoGest.ProductService.Services;
using NeoGest.Common.Security;
using Microsoft.AspNetCore.Mvc;

var builder = WebApplication.CreateBuilder(args);

// ── 1. CONFIGURATION DES PARAMÈTRES ─────────────────────────────
var serviceSettings = builder.Configuration.GetSection(nameof(ServiceSettings)).Get<ServiceSettings>();

// ── 2. MONGODB ───────────────────────────────────────────────────
builder.Services.AddMongo(builder.Configuration)
                .AddMongoRepository<ProductEntity>("products")
                .AddMongoRepository<SLPEntity>("slps");

// ── 3. SERVICES APPLICATIFS ──────────────────────────────────────
builder.Services.AddScoped<IProductService, NeoGest.ProductService.Services.ProductService>();

// ── 4. MASSTRANSIT ───────────────────────────────────────────────
builder.Services.AddMassTransitWithRabbitMq();

// ── 4. CONTRÔLEURS ───────────────────────────────────────────────
builder.Services.AddControllers(options =>
{
    options.SuppressAsyncSuffixInActionNames = false;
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

// ── 5. AUTHENTIFICATION JWT BEARER ──────────────────────────────
var jwtSettings = builder.Configuration.GetSection("JwtSettings");
var secretKey = jwtSettings["SecretKey"] ?? throw new InvalidOperationException("JwtSettings:SecretKey manquant.");

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.TokenValidationParameters = new TokenValidationParameters
    {
        ValidateIssuerSigningKey = true,
        IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secretKey)),
        ValidateIssuer = true,
        ValidIssuer = jwtSettings["Issuer"],
        ValidateAudience = true,
        ValidAudience = jwtSettings["Audience"],
        ValidateLifetime = true,
        ClockSkew = TimeSpan.Zero,
        RoleClaimType = "http://schemas.microsoft.com/ws/2008/06/identity/claims/role",
        NameClaimType = "http://schemas.xmlsoap.org/ws/2005/05/identity/claims/name"
    };
});

// ── 6. AUTORISATION ──────────────────────────────────────────────
builder.Services.AddAuthorization();

// ── 7. SWAGGER / OPENAPI ─────────────────────────────────────────
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    options.SwaggerDoc("v1", new OpenApiInfo
    {
        Title = "NeoGest — Product Service API",
        Version = "v1",
        Description = "Microservice de gestion des produits de l'entrepôt."
    });

    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Name = "Authorization",
        Type = SecuritySchemeType.Http,
        Scheme = "Bearer",
        BearerFormat = "JWT",
        In = ParameterLocation.Header,
        Description = "Entrez votre token JWT. Exemple : Bearer {token}"
    });

    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme
            {
                Reference = new OpenApiReference
                {
                    Type = ReferenceType.SecurityScheme,
                    Id = "Bearer"
                }
            },
            Array.Empty<string>()
        }
    });
});

// ── 8. CORS ──────────────────────────────────────────────────────
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
        policy.AllowAnyOrigin()
              .AllowAnyHeader()
              .AllowAnyMethod()
    );
});

var app = builder.Build();

// Forcer l'écoute sur le port 5000
app.Urls.Add("http://localhost:5000");

// ================================================================
//  PIPELINE HTTP
// ================================================================

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();

// Middleware de sécurité unifié (Headers, Rate Limiting, CSP)
app.UseNeoGestSecurity();
app.UseCors("AllowAll");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();

// ── Exécution du Seeder de Produits ──────────────────────────
using (var scope = app.Services.CreateScope())
{
    var services = scope.ServiceProvider;
    try
    {
        await NeoGest.ProductService.Extensions.DataSeeder.SeedProductsAsync(services);
        await NeoGest.ProductService.Extensions.DataSeeder.SeedSLPsAsync(services);
    }
    catch (Exception ex)
    {
        var logger = services.GetRequiredService<ILogger<Program>>();
        logger.LogError(ex, "Une erreur est survenue lors de l'initialisation des produits.");
    }
}

app.Run();
