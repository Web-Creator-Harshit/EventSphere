package com.eventsphere.security;

import io.jsonwebtoken.JwtException;
import org.junit.jupiter.api.Test;

import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;

class JwtServiceTest {
    private static final String SECRET = "unit-test-secret-unit-test-secret-1234";

    @Test
    void roundTripReturnsSameOrganizationId() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        UUID id = UUID.randomUUID();
        assertEquals(id, jwt.parseOrganizationId(jwt.generate(id, "a@b.com")));
    }

    @Test
    void tamperedOrExpiredTokenIsRejected() {
        JwtService jwt = new JwtService(SECRET, 60_000);
        String token = jwt.generate(UUID.randomUUID(), "a@b.com");
        assertThrows(JwtException.class, () -> jwt.parseOrganizationId(token + "x"));
        JwtService expired = new JwtService(SECRET, -1000);
        assertThrows(JwtException.class, () -> expired.parseOrganizationId(expired.generate(UUID.randomUUID(), "a@b.com")));
    }

    @Test
    void shortSecretIsRefused() {
        assertThrows(IllegalStateException.class, () -> new JwtService("short", 1000));
    }
}
