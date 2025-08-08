using AutoMapper;
using HospitalApp.Interfaces;
using HospitalApp.Repository;
using Microsoft.AspNetCore.Authentication.JwtBearer;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();
builder.Services.AddScoped<IPatientsRepository, PatientsRepository>();
builder.Services.AddAutoMapper(AppDomain.CurrentDomain.GetAssemblies());

builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowFrontend", policy =>
    {
        policy.WithOrigins("https://localhost:7153")
              .AllowAnyHeader()
              .AllowAnyMethod();
    });
});

var domain = builder.Configuration["Auth0:Domain"];
var audience = builder.Configuration["Auth0:Audience"];

builder.Services.AddAuthentication(options =>
{
    options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
    options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
})
.AddJwtBearer(options =>
{
    options.Authority = builder.Configuration["Auth0:Authority"];
    options.Audience = builder.Configuration["Auth0:Audience"];


});
builder.Services.AddAuthorization(options =>
{
    options.AddPolicy("AdminOnly", policy =>
    {
        policy.RequireClaim("https://hospitalapi.com/userEmail", "admin@hospital.com");
    });
    options.AddPolicy("StaffOnly", policy =>
    {
        policy.RequireClaim("https://hospitalapi.com/title", "staff");
        policy.RequireAssertion(context =>
        {
            var emailClaim = context.User.FindFirst("https://hospitalapi.com/userEmail");
            var allowedEmails = new[] { "reception@hospital.com", "admin@hospital.com" };
            return emailClaim != null && allowedEmails.Contains(emailClaim.Value);
        });
    });
    options.AddPolicy("GuestOnly", policy =>
    {
        policy.RequireClaim("https://hospitalapi.com/title", "guest");
    });
    options.AddPolicy("Reception", policy =>
    {
        policy.RequireClaim("https://hospitalapi.com/title", "staff");
        policy.RequireAssertion(context =>
        {
            var emailClaim = context.User.FindFirst("https://hospitalapi.com/userEmail");
            var allowedEmails = new[] { "reception@hospital.com", "admin@hospital.com" };
            return emailClaim != null && allowedEmails.Contains(emailClaim.Value);
        });
    });
   options.AddPolicy("Doctor", policy =>
{
    policy.RequireClaim("https://hospitalapi.com/title", "staff");
    policy.RequireAssertion(context =>
    {
        var emailClaim = context.User.FindFirst("https://hospitalapi.com/userEmail");
        var allowedDomains = new[] { 
            "@hospitalphysio.com",
            "@hospitalpediatrics.com", 
            "@hospitalmedicine.com" 
        };
        
        return emailClaim != null && 
               allowedDomains.Any(domain => emailClaim.Value.EndsWith(domain));
    });
    options.AddPolicy("AdminReceptionDoctor", policy =>
    {
        policy.RequireAssertion(context =>
        {
            var titleClaim = context.User.FindFirst("https://hospitalapi.com/title");
            var emailClaim = context.User.FindFirst("https://hospitalapi.com/userEmail");

            if (titleClaim?.Value == "admin") return true;

            if (titleClaim?.Value == "staff" && emailClaim != null)
            {

                // Doctor check (specific domains)
                var doctorDomains = new[] {
                "@hospitalphysio.com",
                "@hospitalpediatrics.com",
                "@hospitalmedicine.com"
            };
                if (doctorDomains.Any(domain => emailClaim.Value.EndsWith(domain))) return true;
            }

            return false;
        });
    });
});
});




var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("AllowFrontend");

app.UseAuthentication();

app.UseAuthorization();

app.MapControllers();

app.Run();