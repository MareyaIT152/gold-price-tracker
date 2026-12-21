
var builder = WebApplication.CreateBuilder(args);

// Register services
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Configure CORS for local Angular development
builder.Services.AddCors(options =>
{
    options.AddPolicy("AllowAngular", policy =>
    {
        policy
            .SetIsOriginAllowed(origin =>
            {
                return Uri.TryCreate(
                    origin,
                    UriKind.Absolute,
                    out var uri
                )
                && uri.Scheme == "http"
                && (
                    uri.Host == "localhost"
                    || uri.Host == "127.0.0.1"
                );
            })
            .AllowAnyHeader()
            .AllowAnyMethod();
    });
});

// Build application
var app = builder.Build();

// Enable HSTS in production
if (!app.Environment.IsDevelopment())
{
    app.UseHsts();
}

// Redirect HTTP to HTTPS
app.UseHttpsRedirection();

// Enable CORS
app.UseCors("AllowAngular");

// Serve Angular static files
app.UseDefaultFiles();
app.UseStaticFiles();

// Swagger in development
if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

// Map API controllers
app.MapControllers();

// Request information endpoint
app.MapGet("/info", (HttpContext context) => new
{
    context.Request.Method,
    Path = context.Request.Path.Value,
    Query = context.Request.QueryString.Value,
    UserAgent = context.Request.Headers.UserAgent.ToString(),
    Headers = context.Request.Headers.ToDictionary(
        h => h.Key,
        h => h.Value.ToString()
    ),
    Ip = context.Connection.RemoteIpAddress?.ToString(),
    context.TraceIdentifier
});

// Response writing endpoint
app.MapGet("/write", async (HttpContext context) =>
{
    context.Response.StatusCode = 201;
    context.Response.Headers["X-Course"] = "ASP.NET Core";
    context.Response.ContentType = "text/plain; charset=utf-8";

    await context.Response.WriteAsync(
        "Written directly to the response"
    );
});

// Angular SPA fallback
app.MapFallback(async context =>
{
    if (context.Request.Path.StartsWithSegments(
        "/api",
        StringComparison.OrdinalIgnoreCase))
    {
        context.Response.StatusCode = StatusCodes.Status404NotFound;
        return;
    }

    context.Response.ContentType = "text/html; charset=utf-8";

    var indexPath = Path.Combine(
        app.Environment.WebRootPath!,
        "index.html"
    );

    await context.Response.SendFileAsync(indexPath);
});

// Run application
app.Run();
