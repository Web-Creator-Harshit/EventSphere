package com.eventsphere.service;

import com.eventsphere.entity.Event;
import com.eventsphere.entity.EventStatus;
import org.junit.jupiter.api.Test;
import org.springframework.test.util.ReflectionTestUtils;

import java.time.LocalDateTime;

import static org.junit.jupiter.api.Assertions.*;

class RegistrationPolicyTest {
    private RegistrationPolicy policy() {
        RegistrationPolicy p = new RegistrationPolicy();
        ReflectionTestUtils.setField(p, "timezone", "Asia/Kolkata");
        return p;
    }

    private Event published() {
        Event e = new Event();
        e.setStatus(EventStatus.PUBLISHED);
        return e;
    }

    @Test
    void openWhenPublishedWithSeats() {
        assertNull(policy().closedReason(published(), 0, 5));
    }

    @Test
    void closedWhenDraftOrClosed() {
        Event e = published();
        e.setStatus(EventStatus.CLOSED);
        assertNotNull(policy().closedReason(e, 0, 5));
        e.setStatus(EventStatus.DRAFT);
        assertNotNull(policy().closedReason(e, 0, 5));
    }

    @Test
    void closedWhenTicketSoldOutOrEventFull() {
        assertNotNull(policy().closedReason(published(), 0, 0));
        Event e = published();
        e.setMaxRegistrations(10);
        assertNotNull(policy().closedReason(e, 10, 5));
        assertNull(policy().closedReason(e, 9, 5));
    }

    @Test
    void closedAfterDeadlineAndBeforeStart() {
        Event e = published();
        e.setRegistrationEnd(LocalDateTime.now().minusDays(1));
        assertNotNull(policy().closedReason(e, 0, 5));
        Event f = published();
        f.setRegistrationStart(LocalDateTime.now().plusDays(1));
        assertNotNull(policy().closedReason(f, 0, 5));
    }
}
