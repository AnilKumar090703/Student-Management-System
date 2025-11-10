package com.studentmgmt.backend.service;

import org.springframework.stereotype.Component;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Very small in-memory token store for development/demo only.
 * Maps token -> (userId, createdAt).
 */
@Component
public class TokenService {

    private static class Entry {
        final Long userId;
        final Instant createdAt;

        Entry(Long userId) {
            this.userId = userId;
            this.createdAt = Instant.now();
        }
    }

    private final Map<String, Entry> tokens = new ConcurrentHashMap<>();

    public String generateToken(Long userId) {
        String token = UUID.randomUUID().toString();
        tokens.put(token, new Entry(userId));
        return token;
    }

    public Long getUserIdForToken(String token) {
        Entry e = tokens.get(token);
        return (e == null) ? null : e.userId;
    }

    public void revoke(String token) {
        tokens.remove(token);
    }
}
