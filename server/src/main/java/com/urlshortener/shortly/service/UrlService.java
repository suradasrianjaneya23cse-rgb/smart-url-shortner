
package com.urlshortener.shortly.service;

import com.urlshortener.shortly.dto.ShortenRequest;
import com.urlshortener.shortly.dto.UrlResponse;
import com.urlshortener.shortly.dto.UrlStatsResponse;
import com.urlshortener.shortly.exception.AliasAlreadyExistsException;
import com.urlshortener.shortly.exception.InvalidUrlException;
import com.urlshortener.shortly.exception.UrlExpiredException;
import com.urlshortener.shortly.exception.UrlNotFoundException;
import com.urlshortener.shortly.model.UrlMapping;
import com.urlshortener.shortly.model.User;
import com.urlshortener.shortly.repository.UrlMappingRepository;
import com.urlshortener.shortly.repository.UserRepository;
import com.urlshortener.shortly.util.Base62;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.access.AccessDeniedException;

import java.net.URI;
import java.time.LocalDateTime;

@Service
public class UrlService {

    private final UrlMappingRepository repository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final String baseUrl;

    public UrlService(UrlMappingRepository repository, UserRepository userRepository, PasswordEncoder passwordEncoder,
                      @Value("${app.base-url:https://shortly.com}") String baseUrl) {
        this.repository = repository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.baseUrl = baseUrl.replaceAll("/+$", "");
    }

    @Transactional
    public UrlResponse shortenUrl(ShortenRequest request, String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        return shortenUrlForUser(request, user);
    }

    @Transactional
    public UrlResponse shortenUrlForUser(ShortenRequest request, User user) {
        String originalUrl = normalizeAndValidateUrl(request.getUrl());

        String customAlias = request.getCustomAlias();
        String shortCode;

        if (customAlias != null && !customAlias.trim().isEmpty()) {
            shortCode = customAlias.trim();

            if (repository.existsByShortCode(shortCode)) {
                throw new AliasAlreadyExistsException(
                        "Short code '" + shortCode + "' is already in use"
                );
            }
        } else {
            shortCode = Base62.generateRandomCode(7).toLowerCase();

            while (repository.existsByShortCode(shortCode)) {
                shortCode = Base62.generateRandomCode(7).toLowerCase();
            }
        }

        UrlMapping mapping = UrlMapping.builder()
                .shortCode(shortCode)
                .originalUrl(originalUrl)
                .password(request.getPassword() == null || request.getPassword().isBlank()
                        ? null
                        : passwordEncoder.encode(request.getPassword()))
                .clickCount(0L)
                .createdAt(LocalDateTime.now())
                .expiresAt(request.getExpiresAt())
                .user(user)
                .build();

        UrlMapping saved = repository.save(mapping);

        return mapToResponse(saved);
    }

    @Transactional
    public String getOriginalUrlAndIncrementClick(String shortCode, String suppliedPassword) {
        UrlMapping mapping = findActiveMapping(shortCode);
        verifyPassword(mapping, suppliedPassword);

        if (repository.incrementClickCount(shortCode) == 0) {
            throw notFound(shortCode);
        }

        return mapping.getOriginalUrl();
    }

    @Transactional(readOnly = true)
    public void validateShortUrl(String shortCode, String suppliedPassword) {
        UrlMapping mapping = findActiveMapping(shortCode);
        verifyPassword(mapping, suppliedPassword);
    }

    @Transactional(readOnly = true)
    public UrlResponse getUrlByShortCode(String shortCode, String email) {
        UrlMapping mapping = repository.findByShortCode(shortCode)
                .orElseThrow(() -> new UrlNotFoundException(
                        "URL with short code '" + shortCode + "' was not found"
                ));
        verifyOwner(mapping, email);

        return mapToResponse(mapping);
    }

    @Transactional(readOnly = true)
    public UrlStatsResponse getUrlStats(String shortCode, String email) {
        UrlMapping mapping = repository.findByShortCode(shortCode)
                .orElseThrow(() -> new UrlNotFoundException(
                        "URL with short code '" + shortCode + "' was not found"
                ));
        verifyOwner(mapping, email);

        return UrlStatsResponse.builder()
                .shortCode(mapping.getShortCode())
                .originalUrl(mapping.getOriginalUrl())
                .clickCount(mapping.getClickCount())
                .createdAt(mapping.getCreatedAt())
                .expiresAt(mapping.getExpiresAt())
                .build();
    }

    @Transactional(readOnly = true)
    public Page<UrlResponse> getUserUrls(String email, Pageable pageable) {
        return repository.findAllByUser_Email(email, pageable)
                .map(this::mapToResponse);
    }

    @Transactional
    public void deleteUrl(String shortCode, String email) {
        UrlMapping mapping = repository.findByShortCode(shortCode)
                .orElseThrow(() -> new UrlNotFoundException(
                        "URL with short code '" + shortCode + "' was not found"));
        verifyOwner(mapping, email);
        repository.delete(mapping);
    }

    @Transactional
    public UrlResponse updateUrl(String shortCode, ShortenRequest request, String email) {
        UrlMapping mapping = repository.findByShortCode(shortCode)
                .orElseThrow(() -> new UrlNotFoundException(
                        "URL with short code '" + shortCode + "' was not found"));
        verifyOwner(mapping, email);

        mapping.setOriginalUrl(normalizeAndValidateUrl(request.getUrl()));
        mapping.setExpiresAt(request.getExpiresAt());
        mapping.setPassword(request.getPassword() == null || request.getPassword().isBlank()
                ? null
                : passwordEncoder.encode(request.getPassword()));

        return mapToResponse(repository.save(mapping));
    }

    private void verifyOwner(UrlMapping mapping, String email) {
        if (mapping.getUser() == null || !email.equalsIgnoreCase(mapping.getUser().getEmail())) {
            throw new AccessDeniedException("You do not have permission to access this URL");
        }
    }

    private UrlMapping findActiveMapping(String shortCode) {
        UrlMapping mapping = repository.findByShortCode(shortCode)
                .orElseThrow(() -> notFound(shortCode));

        if (mapping.getExpiresAt() != null &&
                mapping.getExpiresAt().isBefore(LocalDateTime.now())) {
            throw new UrlExpiredException(
                    "URL with short code '" + shortCode + "' has expired"
            );
        }

        return mapping;
    }

    private void verifyPassword(UrlMapping mapping, String suppliedPassword) {
        if (mapping.getPassword() != null &&
                (suppliedPassword == null || !passwordEncoder.matches(suppliedPassword, mapping.getPassword()))) {
            throw new AccessDeniedException("A valid password is required");
        }
    }

    private UrlNotFoundException notFound(String shortCode) {
        return new UrlNotFoundException("URL with short code '" + shortCode + "' was not found");
    }

    private String normalizeAndValidateUrl(String rawUrl) {
        if (rawUrl == null || rawUrl.trim().isEmpty()) {
            throw new InvalidUrlException("URL must not be empty");
        }

        String url = rawUrl.trim();

        if (!url.startsWith("http://") && !url.startsWith("https://")) {
            url = "https://" + url;
        }

        try {
            URI uri = new URI(url);

            if (uri.getHost() == null || uri.getHost().isEmpty()) {
                throw new InvalidUrlException(
                        "Invalid URL domain format: " + rawUrl
                );
            }

            return url;

        } catch (Exception e) {
            throw new InvalidUrlException("Invalid URL format: " + rawUrl);
        }
    }

    private UrlResponse mapToResponse(UrlMapping mapping) {
        String fullShortUrl = baseUrl + "/" + mapping.getShortCode();

        return UrlResponse.builder()
                .shortCode(mapping.getShortCode())
                .shortUrl(fullShortUrl)
                .originalUrl(mapping.getOriginalUrl())
                .clickCount(mapping.getClickCount())
                .clicks(mapping.getClickCount())
                .createdAt(mapping.getCreatedAt())
                .expiresAt(mapping.getExpiresAt())
                .build();
    }
}
