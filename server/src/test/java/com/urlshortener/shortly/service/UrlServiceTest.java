package com.urlshortener.shortly.service;

import com.urlshortener.shortly.exception.UrlExpiredException;
import com.urlshortener.shortly.exception.UrlNotFoundException;
import com.urlshortener.shortly.model.UrlMapping;
import com.urlshortener.shortly.repository.UrlMappingRepository;
import com.urlshortener.shortly.repository.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.time.LocalDateTime;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.*;

class UrlServiceTest {

    private UrlMappingRepository repository;
    private UrlService urlService;

    @BeforeEach
    void setUp() {
        repository = mock(UrlMappingRepository.class);
        urlService = new UrlService(repository, mock(UserRepository.class), mock(PasswordEncoder.class),
                "http://localhost:8080/");
    }

    @Test
    void redirectIncrementsClickCountExactlyOnce() {
        UrlMapping mapping = UrlMapping.builder()
                .shortCode("abc123")
                .originalUrl("https://example.com")
                .clickCount(0L)
                .build();
        when(repository.findByShortCode("abc123")).thenReturn(Optional.of(mapping));
        when(repository.incrementClickCount("abc123")).thenReturn(1);

        assertEquals("https://example.com", urlService.getOriginalUrlAndIncrementClick("abc123", null));
        verify(repository, times(1)).incrementClickCount("abc123");
    }

    @Test
    void validationDoesNotIncrementClickCount() {
        UrlMapping mapping = UrlMapping.builder()
                .shortCode("abc123")
                .originalUrl("https://example.com")
                .clickCount(0L)
                .build();
        when(repository.findByShortCode("abc123")).thenReturn(Optional.of(mapping));

        urlService.validateShortUrl("abc123", null);

        verify(repository, never()).incrementClickCount(anyString());
    }

    @Test
    void expiredUrlIsRejectedWithoutIncrementing() {
        UrlMapping mapping = UrlMapping.builder()
                .shortCode("abc123")
                .originalUrl("https://example.com")
                .expiresAt(LocalDateTime.now().minusMinutes(1))
                .clickCount(0L)
                .build();
        when(repository.findByShortCode("abc123")).thenReturn(Optional.of(mapping));

        assertThrows(UrlExpiredException.class, () -> urlService.getOriginalUrlAndIncrementClick("abc123", null));
        verify(repository, never()).incrementClickCount(anyString());
    }

    @Test
    void missingUrlIsRejectedWithoutIncrementing() {
        when(repository.findByShortCode("missing")).thenReturn(Optional.empty());

        assertThrows(UrlNotFoundException.class, () -> urlService.validateShortUrl("missing", null));
        verify(repository, never()).incrementClickCount(anyString());
    }
}
