package com.urlshortener.shortly.controller;

import com.urlshortener.shortly.dto.ShortenRequest;
import com.urlshortener.shortly.dto.UrlResponse;
import com.urlshortener.shortly.dto.UrlStatsResponse;
import com.urlshortener.shortly.service.UrlService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.security.core.Authentication;

import java.util.Map;

@RestController
@RequestMapping("/api/urls")
@RequiredArgsConstructor
public class UrlController {

    private final UrlService urlService;

    @GetMapping("/validate/{shortCode}")
    public ResponseEntity<Void> validateShortUrl(@PathVariable String shortCode,
                                                  @RequestParam(required = false) String password) {
        urlService.validateShortUrl(shortCode, password);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/shorten")
    public ResponseEntity<UrlResponse> shortenUrl(@Valid @RequestBody ShortenRequest request,
                                                   Authentication authentication) {
        UrlResponse response = urlService.shortenUrl(request, authentication.getName());
        return new ResponseEntity<>(response, HttpStatus.CREATED);
    }

    @GetMapping("/{shortCode}")
    public ResponseEntity<UrlResponse> getUrlDetails(@PathVariable String shortCode,
                                                      Authentication authentication) {
        UrlResponse response = urlService.getUrlByShortCode(shortCode, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping("/{shortCode}/stats")
    public ResponseEntity<UrlStatsResponse> getUrlStats(@PathVariable String shortCode,
                                                         Authentication authentication) {
        UrlStatsResponse response = urlService.getUrlStats(shortCode, authentication.getName());
        return ResponseEntity.ok(response);
    }

    @GetMapping
    public ResponseEntity<Page<UrlResponse>> getAllUrls(@PageableDefault(size = 20) Pageable pageable,
                                                        Authentication authentication) {
        Page<UrlResponse> urls = urlService.getUserUrls(authentication.getName(), pageable);
        return ResponseEntity.ok(urls);
    }

    @DeleteMapping("/{shortCode}")
    public ResponseEntity<Map<String, String>> deleteUrl(@PathVariable String shortCode,
                                                         Authentication authentication) {
        urlService.deleteUrl(shortCode, authentication.getName());
        return ResponseEntity.ok(Map.of("message", "URL with short code '" + shortCode + "' successfully deleted"));
    }

    @PutMapping("/{shortCode}")
    public ResponseEntity<UrlResponse> updateUrl(@PathVariable String shortCode,
                                                 @Valid @RequestBody ShortenRequest request,
                                                 Authentication authentication) {
        return ResponseEntity.ok(urlService.updateUrl(shortCode, request, authentication.getName()));
    }
}
