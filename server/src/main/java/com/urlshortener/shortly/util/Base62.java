package com.urlshortener.shortly.util;

import java.security.SecureRandom;

public class Base62 {

    private static final String BASE62_ALPHABET = "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final int BASE = BASE62_ALPHABET.length();
    private static final SecureRandom RANDOM = new SecureRandom();

    /**
     * Encodes a long numerical ID into a Base62 string.
     */
    public static String encode(long id) {
        if (id <= 0) {
            return "0";
        }
        StringBuilder sb = new StringBuilder();
        while (id > 0) {
            int remainder = (int) (id % BASE);
            sb.append(BASE62_ALPHABET.charAt(remainder));
            id /= BASE;
        }
        return sb.reverse().toString();
    }

    /**
     * Generates a random Base62 string of the specified length.
     */
    public static String generateRandomCode(int length) {
        StringBuilder sb = new StringBuilder(length);
        for (int i = 0; i < length; i++) {
            int index = RANDOM.nextInt(BASE);
            sb.append(BASE62_ALPHABET.charAt(index));
        }
        return sb.toString();
    }
}
