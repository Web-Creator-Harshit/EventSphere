import { z } from 'zod';

const PHONE_RE = /^\+?[0-9\s-]{7,15}$/;
const EMAIL_RE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export const FIELD_TYPES = [
  { value: 'TEXT', label: 'Short text' },
  { value: 'TEXTAREA', label: 'Long text' },
  { value: 'EMAIL', label: 'Email' },
  { value: 'PHONE', label: 'Phone' },
  { value: 'NUMBER', label: 'Number' },
  { value: 'DROPDOWN', label: 'Dropdown' },
  { value: 'RADIO', label: 'Radio' },
  { value: 'CHECKBOX', label: 'Checkbox' },
  { value: 'DATE', label: 'Date' },
];
export const HAS_OPTIONS = ['DROPDOWN', 'RADIO', 'CHECKBOX'];

function checkValue(f, v) {
  switch (f.fieldType) {
    case 'EMAIL': return EMAIL_RE.test(v) ? null : `${f.label} must be a valid email`;
    case 'PHONE': return PHONE_RE.test(v) ? null : `${f.label} must be a valid phone number`;
    case 'NUMBER': return v !== '' && !Number.isNaN(Number(v)) ? null : `${f.label} must be a number`;
    case 'DROPDOWN':
    case 'RADIO': return (f.options || []).includes(v) ? null : `${f.label} has an invalid option`;
    default: return null;
  }
}

function fieldSchema(f) {
  if (f.fieldType === 'CHECKBOX') {
    const arr = z.preprocess((v) => (Array.isArray(v) ? v : v ? [v] : []), z.array(z.string()));
    return f.required ? arr.refine((a) => a.length > 0, `Select at least one option for ${f.label}`) : arr;
  }
  return z.preprocess(
    (v) => (v === null || v === undefined ? '' : v),
    z.string().trim().superRefine((v, ctx) => {
      if (!v) {
        if (f.required) ctx.addIssue({ code: 'custom', message: `${f.label} is required` });
        return;
      }
      const err = checkValue(f, v);
      if (err) ctx.addIssue({ code: 'custom', message: err });
    })
  );
}

/** Builds the zod schema for the public registration form from the organiser-defined fields. */
export function buildRegistrationSchema(fields) {
  const answers = {};
  fields.forEach((f) => { answers[f.id] = fieldSchema(f); });
  return z.object({
    ticketCategoryId: z.string().min(1, 'Please select a ticket category'),
    name: z.string().trim().min(1, 'Full name is required').max(150),
    email: z.string().trim().min(1, 'Email is required').refine((v) => EMAIL_RE.test(v), 'Enter a valid email'),
    phone: z.string().trim().refine((v) => !v || PHONE_RE.test(v), 'Enter a valid phone number'),
    answers: z.object(answers),
  });
}

export function defaultValues(fields) {
  const answers = {};
  fields.forEach((f) => { answers[f.id] = f.fieldType === 'CHECKBOX' ? [] : ''; });
  return { ticketCategoryId: '', name: '', email: '', phone: '', answers };
}

export function toRegisterPayload(values, fields) {
  return {
    ticketCategoryId: values.ticketCategoryId,
    name: values.name.trim(),
    email: values.email.trim(),
    phone: values.phone?.trim() || null,
    answers: fields.map((f) => {
      const v = values.answers[f.id];
      return { fieldId: f.id, values: Array.isArray(v) ? v : v ? [String(v).trim()] : [] };
    }),
  };
}
