
package com.eventsphere.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "form_fields")
public class FormField extends BaseEntity {

    @Column(name = "event_id", nullable = false)
    private UUID eventId;

    private String label;

    @Enumerated(EnumType.STRING)
    private FieldType fieldType;

    @Column(name = "is_required")
    private boolean required;

    @Column(columnDefinition = "TEXT")
    private String options; // JSON array

    private int displayOrder;

    public UUID getEventId() {
        return eventId;
    }

    public void setEventId(UUID eventId) {
        this.eventId = eventId;
    }

    public String getLabel() {
        return label;
    }

    public void setLabel(String label) {
        this.label = label;
    }

    public FieldType getFieldType() {
        return fieldType;
    }

    public void setFieldType(FieldType fieldType) {
        this.fieldType = fieldType;
    }

    public boolean isRequired() {
        return required;
    }

    public void setRequired(boolean required) {
        this.required = required;
    }

    public String getOptions() {
        return options;
    }

    public void setOptions(String options) {
        this.options = options;
    }

    public int getDisplayOrder() {
        return displayOrder;
    }

    public void setDisplayOrder(int displayOrder) {
        this.displayOrder = displayOrder;
    }
}
