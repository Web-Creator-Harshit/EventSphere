package com.eventsphere.service;

import com.eventsphere.dto.Dtos.RegistrationResponse;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

/** Confirmation e-mail. Silently skipped when SMTP is not configured (SPRING_MAIL_HOST unset). */
@Service
public class EmailService {
    private static final org.slf4j.Logger log = org.slf4j.LoggerFactory.getLogger(EmailService.class);
    private final ObjectProvider<JavaMailSender> mailSender;

    @Value("${app.mail.from}")
    private String from;
    @Value("${app.frontend-url}")
    private String frontendUrl;

    @Async
    public void sendConfirmation(RegistrationResponse r) {
        JavaMailSender sender = mailSender.getIfAvailable();
        if (sender == null) {
            log.info("SMTP not configured - skipping confirmation e-mail for {}", r.registrationNumber());
            return;
        }
        try {
            SimpleMailMessage m = new SimpleMailMessage();
            m.setFrom(from);
            m.setTo(r.participantEmail());
            m.setSubject("Registration confirmed: " + r.eventTitle());
            m.setText("Hi " + r.participantName() + ",\n\nYou are registered for " + r.eventTitle() + ".\n"
                    + "Registration number: " + r.registrationNumber() + "\nTicket: " + r.ticketName() + "\n\n"
                    + "View your confirmation: " + frontendUrl + "/registration/" + r.registrationNumber() + "\n");
            sender.send(m);
        } catch (Exception ex) {
            log.warn("Could not send confirmation e-mail: {}", ex.getMessage());
        }
    }

    public EmailService(ObjectProvider<JavaMailSender> mailSender) { this.mailSender = mailSender; }
}
