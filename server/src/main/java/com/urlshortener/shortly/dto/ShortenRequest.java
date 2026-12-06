package com.urlshortener.shortly.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ShortenRequest {

    @NotBlank(message = "URL is required")
    private String url;

    @Pattern(regexp = "^[a-zA-Z0-9_-]{3,50}$", message = "Custom alias must be 3-50 alphanumeric characters, hyphens, or underscores")
    private String customAlias;

    private LocalDateTime expiresAt;

    private String password;
}
