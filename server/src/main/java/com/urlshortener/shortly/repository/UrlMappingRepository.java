
package com.urlshortener.shortly.repository;

import com.urlshortener.shortly.model.UrlMapping;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface UrlMappingRepository extends JpaRepository<UrlMapping, Long> {

    Optional<UrlMapping> findByShortCode(String shortCode);

    boolean existsByShortCode(String shortCode);

    @Modifying(clearAutomatically = true, flushAutomatically = true)
    @Query("update UrlMapping mapping set mapping.clickCount = mapping.clickCount + 1 where mapping.shortCode = :shortCode")
    int incrementClickCount(@Param("shortCode") String shortCode);

    void deleteByShortCode(String shortCode);

    Page<UrlMapping> findAllByUser_Email(String email, Pageable pageable);
}
