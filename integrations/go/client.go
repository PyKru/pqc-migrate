package pqcmigrate

import (
	"bytes"
	"encoding/json"
	"fmt"
	"io"
	"net/http"
	"strings"
)

type Client struct {
	BaseURL    string
	HTTPClient *http.Client
}

func New(baseURL string) *Client {
	return &Client{
		BaseURL:    strings.TrimRight(baseURL, "/"),
		HTTPClient: http.DefaultClient,
	}
}

func (c *Client) request(method, path string, payload any, out any) error {
	var body io.Reader
	if payload != nil {
		b, err := json.Marshal(payload)
		if err != nil {
			return err
		}
		body = bytes.NewReader(b)
	}
	req, err := http.NewRequest(method, c.BaseURL+path, body)
	if err != nil {
		return err
	}
	req.Header.Set("Content-Type", "application/json")
	res, err := c.HTTPClient.Do(req)
	if err != nil {
		return err
	}
	defer res.Body.Close()
	data, err := io.ReadAll(res.Body)
	if err != nil {
		return err
	}
	if res.StatusCode >= 300 {
		return fmt.Errorf("pqc-migrate: HTTP %d: %s", res.StatusCode, string(data))
	}
	if out == nil {
		return nil
	}
	return json.Unmarshal(data, out)
}

func (c *Client) Status(out any) error {
	return c.request(http.MethodGet, "/api/status", nil, out)
}

func (c *Client) Encrypt(plaintext string, phase string, out any) error {
	payload := map[string]any{"plaintext": plaintext}
	if phase != "" {
		payload["phase"] = phase
	}
	return c.request(http.MethodPost, "/api/encrypt", payload, out)
}

func (c *Client) Decrypt(envelope any, prefer string, out any) error {
	if prefer == "" {
		prefer = "auto"
	}
	return c.request(http.MethodPost, "/api/decrypt", map[string]any{
		"envelope": envelope,
		"prefer":   prefer,
	}, out)
}
