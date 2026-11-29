package com.pqcmigrate;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

/** Minimal Java 11+ client for the PQC Migrate HTTP API. */
public final class PqcMigrateClient {
  private final String baseUrl;
  private final HttpClient http;

  public PqcMigrateClient(String baseUrl) {
    this.baseUrl = baseUrl.replaceAll("/$", "");
    this.http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(10)).build();
  }

  private String request(String method, String path, String jsonBody) throws Exception {
    HttpRequest.Builder b =
        HttpRequest.newBuilder(URI.create(baseUrl + path))
            .timeout(Duration.ofSeconds(30))
            .header("Content-Type", "application/json");
    if ("GET".equals(method)) {
      b.GET();
    } else {
      b.method(method, HttpRequest.BodyPublishers.ofString(jsonBody == null ? "{}" : jsonBody));
    }
    HttpResponse<String> res = http.send(b.build(), HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
    if (res.statusCode() >= 300) {
      throw new IllegalStateException("HTTP " + res.statusCode() + ": " + res.body());
    }
    return res.body();
  }

  public String status() throws Exception {
    return request("GET", "/api/status", null);
  }

  public String encrypt(String plaintext) throws Exception {
    String body = "{\"plaintext\":" + jsonString(plaintext) + "}";
    return request("POST", "/api/encrypt", body);
  }

  public String decrypt(String envelopeJson) throws Exception {
    String body = "{\"envelope\":" + envelopeJson + ",\"prefer\":\"auto\"}";
    return request("POST", "/api/decrypt", body);
  }

  private static String jsonString(String value) {
    return "\"" + value.replace("\\", "\\\\").replace("\"", "\\\"") + "\"";
  }
}
