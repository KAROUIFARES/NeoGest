using Ocelot.Middleware;
using Ocelot.DependencyInjection;
using Microsoft.Extensions.Configuration;
using NeoGest.Common.Security;

var builder = WebApplication.CreateBuilder(args);

// Add Ocelot configuration
builder.Configuration.AddJsonFile("ocelot.json", optional: false, reloadOnChange: true);

// Configure CORS
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAll", policy =>
    {
        policy.WithOrigins("http://localhost:4200", "http://localhost")
              .AllowAnyHeader()
              .AllowAnyMethod()
              .AllowCredentials();
    });
});

// ── API KEY CONFIGURATION ────────────────────────────────────────
var apiKey = builder.Configuration["ApiSettings:ApiKey"] ?? "NeoGest_Secret_Key_2026";

builder.Services.AddOcelot(builder.Configuration);

// ── SECURITY & RATE LIMITING SERVICES ───────────────────────────
builder.Services.AddNeoGestSecurity();

var app = builder.Build();

app.UseCors("AllowAll");

// ── API KEY MIDDLEWARE ───────────────────────────────────────────
app.Use(async (context, next) =>
{
    if (!context.Request.Headers.TryGetValue("X-Api-Key", out var extractedApiKey))
    {
        context.Response.StatusCode = 401;
        await context.Response.WriteAsync("API Key manquante.");
        return;
    }

    if (!apiKey.Equals(extractedApiKey))
    {
        context.Response.StatusCode = 403;
        await context.Response.WriteAsync("API Key invalide.");
        return;
    }

    await next();
});

// ── ENABLE STANDARDIZED SECURITY & RATE LIMITING ──────────────────
app.UseNeoGestSecurity();

await app.UseOcelot();

app.Run();
