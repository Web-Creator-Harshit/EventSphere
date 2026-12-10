package com.eventsphere.entity;

import jakarta.persistence.*;

import java.util.UUID;

@Entity
@Table(name = "registration_answers")
public class RegistrationAnswer extends BaseEntity {
    @Column(name = "registration_id", nullable = false)
    private UUID registrationId;
    @Column(name = "form_field_id")
    private UUID formFieldId;
    private String fieldLabel;
    private String answerValue;

    public UUID getRegistrationId() { return registrationId; }
    public void setRegistrationId(UUID registrationId) { this.registrationId = registrationId; }
    public UUID getFormFieldId() { return formFieldId; }
    public void setFormFieldId(UUID formFieldId) { this.formFieldId = formFieldId; }
    public String getFieldLabel() { return fieldLabel; }
    public void setFieldLabel(String fieldLabel) { this.fieldLabel = fieldLabel; }
    public String getAnswerValue() { return answerValue; }
    public void setAnswerValue(String answerValue) { this.answerValue = answerValue; }
}
