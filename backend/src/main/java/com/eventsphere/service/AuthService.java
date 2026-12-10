package com.eventsphere.service;

import com.eventsphere.dto.Dtos.*;
import com.eventsphere.entity.Organization;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.OrganizationRepository;
import com.eventsphere.security.CurrentOrg;
import com.eventsphere.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {
    private final OrganizationRepository orgRepo;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public static OrgDto toDto(Organization o) {
        return new OrgDto(o.getId(), o.getName(), o.getEmail(), o.getPhone(), o.getDescription(), o.getLogoUrl());
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    @Transactional
    public AuthResponse signup(SignupRequest r) {
        String email = r.email().trim().toLowerCase();
        if (orgRepo.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An organization with this email already exists");
        }
        Organization o = new Organization();
        o.setName(r.name().trim());
        o.setEmail(email);
        o.setPhone(blankToNull(r.phone()));
        o.setDescription(blankToNull(r.description()));
        o.setLogoUrl(blankToNull(r.logoUrl()));
        o.setPasswordHash(encoder.encode(r.password()));
        o = orgRepo.save(o);
        return new AuthResponse(jwt.generate(o.getId(), o.getEmail()), toDto(o));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest r) {
        Organization o = orgRepo.findByEmailIgnoreCase(r.email().trim())
                .filter(org -> encoder.matches(r.password(), org.getPasswordHash()))
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password"));
        return new AuthResponse(jwt.generate(o.getId(), o.getEmail()), toDto(o));
    }

    @Transactional(readOnly = true)
    public OrgDto me() {
        return toDto(orgRepo.findById(CurrentOrg.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account no longer exists")));
    }

    @Transactional
    public OrgDto update(OrgUpdateRequest r) {
        Organization o = orgRepo.findById(CurrentOrg.id())
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Account no longer exists"));
        o.setName(r.name().trim());
        o.setPhone(blankToNull(r.phone()));
        o.setDescription(blankToNull(r.description()));
        o.setLogoUrl(blankToNull(r.logoUrl()));
        return toDto(orgRepo.save(o));
    }

    public AuthService(OrganizationRepository orgRepo, PasswordEncoder encoder, JwtService jwt) { this.orgRepo = orgRepo; this.encoder = encoder; this.jwt = jwt; }
}
