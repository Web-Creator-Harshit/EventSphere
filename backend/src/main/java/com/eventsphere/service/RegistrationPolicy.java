package com.eventsphere.service;

import com.eventsphere.entity.Event;
import com.eventsphere.entity.EventStatus;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;
import java.time.ZoneId;

/** Single place that decides whether an event accepts registrations right now. */
@Component
public class RegistrationPolicy {
    @Value("${app.timezone:Asia/Kolkata}")
    private String timezone;

    /** @return null when registration is open, otherwise a human readable reason. */
    public String closedReason(Event e, long registered, int ticketSeatsLeft) {
        if (e.getStatus() != EventStatus.PUBLISHED) return "Registrations are closed for this event.";
        LocalDateTime now = LocalDateTime.now(ZoneId.of(timezone));
        if (e.getRegistrationStart() != null && now.isBefore(e.getRegistrationStart()))
            return "Registrations have not opened yet.";
        if (e.getRegistrationEnd() != null && now.isAfter(e.getRegistrationEnd()))
            return "The registration deadline has passed.";
        if (e.getMaxRegistrations() != null && registered >= e.getMaxRegistrations())
            return "This event is fully booked.";
        if (ticketSeatsLeft <= 0) return "Tickets are sold out.";
        return null;
    }
}
