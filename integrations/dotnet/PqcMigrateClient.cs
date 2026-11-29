using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;

namespace PqcMigrate;

/// <summary>Minimal .NET client for the PQC Migrate HTTP API.</summary>
public sealed class PqcMigrateClient
{
    private readonly HttpClient _http;
    private readonly string _baseUrl;

    public PqcMigrateClient(string baseUrl, HttpClient? httpClient = null)
    {
        _baseUrl = baseUrl.TrimEnd('/');
        _http = httpClient ?? new HttpClient();
        _http.DefaultRequestHeaders.Accept.Add(new MediaTypeWithQualityHeaderValue("application/json"));
    }

    public Task<JsonDocument> StatusAsync() => SendAsync(HttpMethod.Get, "/api/status");

    public Task<JsonDocument> EncryptAsync(string plaintext, string? phase = null)
    {
        var payload = new { plaintext, phase };
        return SendAsync(HttpMethod.Post, "/api/encrypt", payload);
    }

    public Task<JsonDocument> DecryptAsync(object envelope, string prefer = "auto")
    {
        var payload = new { envelope, prefer };
        return SendAsync(HttpMethod.Post, "/api/decrypt", payload);
    }

    private async Task<JsonDocument> SendAsync(HttpMethod method, string path, object? payload = null)
    {
        using var req = new HttpRequestMessage(method, _baseUrl + path);
        if (payload != null)
        {
            req.Content = new StringContent(JsonSerializer.Serialize(payload), Encoding.UTF8, "application/json");
        }

        using var res = await _http.SendAsync(req).ConfigureAwait(false);
        var body = await res.Content.ReadAsStringAsync().ConfigureAwait(false);
        if (!res.IsSuccessStatusCode)
        {
            throw new HttpRequestException($"HTTP {(int)res.StatusCode}: {body}");
        }

        return JsonDocument.Parse(body);
    }
}
