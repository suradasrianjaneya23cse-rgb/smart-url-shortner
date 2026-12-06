package com.urlshortener.shortly.repository;

import com.urlshortener.shortly.model.UrlMapping;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.assertEquals;

@DataJpaTest
class UrlMappingRepositoryTest {

    @Autowired
    private UrlMappingRepository repository;

    @Test
    void incrementsPersistedClickCountAtomicallyForEachCall() {
        UrlMapping mapping = repository.saveAndFlush(UrlMapping.builder()
                .shortCode("count-test")
                .originalUrl("https://example.com")
                .clickCount(0L)
                .createdAt(LocalDateTime.now())
                .build());

        assertEquals(1, repository.incrementClickCount(mapping.getShortCode()));
        assertEquals(1, repository.incrementClickCount(mapping.getShortCode()));
        repository.flush();

        assertEquals(2L, repository.findByShortCode(mapping.getShortCode()).orElseThrow().getClickCount());
    }
}
