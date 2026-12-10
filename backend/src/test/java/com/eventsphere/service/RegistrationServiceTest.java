package com.eventsphere.service;

import com.eventsphere.dto.Dtos.AnswerInput;
import com.eventsphere.dto.Dtos.RegisterRequest;
import com.eventsphere.entity.*;
import com.eventsphere.exception.ApiException;
import com.eventsphere.repository.*;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.mockito.junit.jupiter.MockitoSettings;
import org.mockito.quality.Strictness;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
@MockitoSettings(strictness = Strictness.LENIENT)
class RegistrationServiceTest {
    @Mock EventRepository eventRepo;
    @Mock TicketCategoryRepository ticketRepo;
    @Mock FormFieldRepository fieldRepo;
    @Mock RegistrationRepository regRepo;
    @Mock RegistrationAnswerRepository answerRepo;
    @Mock RegistrationPolicy policy;
    @InjectMocks RegistrationService service;

    private final UUID eventId = UUID.randomUUID();
    private final UUID ticketId = UUID.randomUUID();

    private void arrangeOpenEvent() {
        Event e = new Event();
        e.setId(eventId);
        e.setSlug("fest");
        e.setTitle("Fest");
        e.setStatus(EventStatus.PUBLISHED);
        TicketCategory t = new TicketCategory();
        t.setId(ticketId);
        t.setName("General");
        t.setRemainingQuantity(1);
        when(eventRepo.findBySlug("fest")).thenReturn(Optional.of(e));
        when(eventRepo.findByIdForUpdate(eventId)).thenReturn(Optional.of(e));
        when(ticketRepo.findByIdAndEventId(ticketId, eventId)).thenReturn(Optional.of(t));
        when(policy.closedReason(any(), anyLong(), anyInt())).thenReturn(null);
        when(fieldRepo.findByEventIdOrderByDisplayOrderAsc(eventId)).thenReturn(List.of());
    }

    @Test
    void lostRaceForLastSeatIsRejectedAndNothingIsSaved() {
        arrangeOpenEvent();
        when(ticketRepo.decrementRemaining(ticketId)).thenReturn(0);   // another request took the last seat
        ApiException ex = assertThrows(ApiException.class,
                () -> service.register("fest", new RegisterRequest(ticketId, "A", "a@b.com", null, List.of())));
        assertEquals(409, ex.getStatus().value());
        verify(regRepo, never()).save(any());
    }

    @Test
    void closedEventIsRejected() {
        arrangeOpenEvent();
        when(policy.closedReason(any(), anyLong(), anyInt())).thenReturn("Registrations are closed for this event.");
        assertThrows(ApiException.class,
                () -> service.register("fest", new RegisterRequest(ticketId, "A", "a@b.com", null, List.of())));
        verify(ticketRepo, never()).decrementRemaining(any());
    }

    @Test
    void missingRequiredDynamicFieldIsReportedPerField() {
        FormField f = new FormField();
        f.setId(UUID.randomUUID());
        f.setLabel("College");
        f.setFieldType(FieldType.TEXT);
        f.setRequired(true);
        ApiException ex = assertThrows(ApiException.class, () -> service.validateAnswers(List.of(f), List.<AnswerInput>of()));
        assertTrue(ex.getErrors().containsKey(f.getId().toString()));
    }

    @Test
    void emailMaskingHidesLocalPart() {
        assertEquals("a***@x.com", RegistrationService.maskEmail("alice@x.com"));
    }
}
