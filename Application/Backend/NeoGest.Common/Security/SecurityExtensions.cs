using Microsoft.AspNetCore.Builder;
using Microsoft.Extensions.DependencyInjection;
using AspNetCoreRateLimit;
using Microsoft.AspNetCore.Http;
using System.Collections.Generic;

namespace NeoGest.Common.Security
{
    public static class SecurityExtensions
    {
        public static IServiceCollection AddNeoGestSecurity(this IServiceCollection services)
        {
            // 1. Rate Limiting Configuration
            services.AddMemoryCache();
            services.Configure<IpRateLimitOptions>(options =>
            {
                options.EnableEndpointRateLimiting = true;
                options.StackBlockedRequests = false;
                options.RealIpHeader = "X-Real-IP";
                options.ClientIdHeader = "X-ClientId";
                options.GeneralRules = new List<RateLimitRule>
                {
                    new RateLimitRule
                    {
                        Endpoint = "*",
                        Period = "1m",
                        Limit = 100
                    }
                };
            });
            services.AddInMemoryRateLimiting();
            services.AddSingleton<IRateLimitConfiguration, RateLimitConfiguration>();

            return services;
        }

        public static IApplicationBuilder UseNeoGestSecurity(this IApplicationBuilder app)
        {
            // 2. HTTP Security Headers Middleware
            app.Use(async (context, next) =>
            {
                // Content-Security-Policy
                context.Response.Headers.Append("Content-Security-Policy", "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self' data:;");
                
                // X-Frame-Options (DENY)
                context.Response.Headers.Append("X-Frame-Options", "DENY");
                
                // X-Content-Type-Options (nosniff)
                context.Response.Headers.Append("X-Content-Type-Options", "nosniff");
                
                // Referrer-Policy (same-origin)
                context.Response.Headers.Append("Referrer-Policy", "same-origin");
                
                // Permissions-Policy
                context.Response.Headers.Append("Permissions-Policy", "geolocation=(), camera=(), microphone=()");
                
                // Strict-Transport-Security (HSTS)
                context.Response.Headers.Append("Strict-Transport-Security", "max-age=31536000; includeSubDomains");
                
                // X-XSS-Protection
                context.Response.Headers.Append("X-XSS-Protection", "1; mode=block");

                await next();
            });

            // 3. Enable Rate Limiting
            app.UseIpRateLimiting();

            return app;
        }
    }
}
