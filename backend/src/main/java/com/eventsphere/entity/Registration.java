package com.eventsphere.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "registrations")
public class Registration extends BaseEntity {
    @Column(name = "event_id", nullable = false)
    private UUID eventId;
    @Column(name = "ticket_category_id", nullable = false)
    private UUID ticketCategoryId;
    private String registrationNumber;
    private String participantName;
    private String participantEmail;
    private String participantPhone;

    public UUID getEventId() { return eventId; }
    public void setEventId(UUID eventId) { this.eventId = eventId; }
    public UUID getTicketCategoryId() { return ticketCategoryId; }
    public void setTicketCategoryId(UUID ticketCategoryId) { this.ticketCategoryId = ticketCategoryId; }
    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
    public String getParticipantName() { return participantName; }
    public void setParticipantName(String participantName) { this.participantName = participantName; }
    public String getParticipantEmail() { return participantEmail; }
    public void setParticipantEmail(String participantEmail) { this.participantEmail = participantEmail; }
    public String getParticipantPhone() { return participantPhone; }
    public void setParticipantPhone(String participantPhone) { this.participantPhone = participantPhone; }
}
