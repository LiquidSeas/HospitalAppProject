
using HospitalApp.Interfaces;
using HospitalApp.Repository;
using Auth0.AspNetCore.Authentication;


var builder = WebApplication.CreateBuilder(args);

// Add services to the container.

//En
builder.Services.AddRazorPages(options =>
{
    options.Conventions.AuthorizePage("/Account/Logout");
    options.Conventions.AuthorizePage("/Account/Profile");
});
//Enrich the DI container with custom repositories
builder.Services.AddScoped<IUserRepository, UserRepository>();

 
builder.Services.AddControllersWithViews();
builder.Services
    .AddAuth0WebAppAuthentication(options => {
        options.Domain = builder.Configuration["Auth0:Domain"];
        options.ClientId = builder.Configuration["Auth0:ClientId"];
        options.Scope = "openid profile email";
        options.ClientSecret =builder.Configuration["Auth0:ClientSecret"];
    }).WithAccessToken(options =>
    {
        options.Audience = "https://localhost:7117";// builder.Configuration["Auth0:Audience"];
        options.UseRefreshTokens = true;
    });
var app = builder.Build();

// Configure the HTTP request pipeline.
if (!app.Environment.IsDevelopment())
{
    app.UseExceptionHandler("/Error");
    // The default HSTS value is 30 days. You may want to change this for production scenarios, see https://aka.ms/aspnetcore-hsts.
    app.UseHsts();
}
app.UseHttpsRedirection();
app.UseStaticFiles();
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.MapRazorPages();
app.Run();


