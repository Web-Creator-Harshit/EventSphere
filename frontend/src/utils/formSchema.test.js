import { describe, it, expect } from 'vitest';
import { buildRegistrationSchema, defaultValues } from './formSchema';

const fields = [
  { id: 'f1', label: 'College', fieldType: 'TEXT', required: true, options: [] },
  { id: 'f2', label: 'Year', fieldType: 'DROPDOWN', required: false, options: ['1st', '2nd'] },
  { id: 'f3', label: 'Interests', fieldType: 'CHECKBOX', required: true, options: ['AI', 'Web'] },
  { id: 'f4', label: 'Age', fieldType: 'NUMBER', required: false, options: [] },
];
const base = () => ({ ...defaultValues(fields), ticketCategoryId: 't1', name: 'Asha', email: 'asha@x.com' });

describe('buildRegistrationSchema', () => {
  const schema = buildRegistrationSchema(fields);

  it('accepts a valid submission', () => {
    const v = base();
    v.answers.f1 = 'IIT Delhi';
    v.answers.f3 = ['AI'];
    expect(schema.safeParse(v).success).toBe(true);
  });

  it('flags missing required fields per field id', () => {
    const r = schema.safeParse(base());
    expect(r.success).toBe(false);
    const paths = r.error.issues.map((i) => i.path.join('.'));
    expect(paths).toContain('answers.f1');
    expect(paths).toContain('answers.f3');
  });

  it('rejects bad email, bad number and invalid option', () => {
    const v = base();
    v.email = 'nope';
    v.answers.f1 = 'x';
    v.answers.f3 = ['AI'];
    v.answers.f4 = 'abc';
    v.answers.f2 = '9th';
    const paths = schema.safeParse(v).error.issues.map((i) => i.path.join('.'));
    expect(paths).toEqual(expect.arrayContaining(['email', 'answers.f4', 'answers.f2']));
  });

  it('requires a ticket category', () => {
    const v = base();
    v.ticketCategoryId = '';
    v.answers.f1 = 'x';
    v.answers.f3 = ['AI'];
    expect(schema.safeParse(v).error.issues[0].path[0]).toBe('ticketCategoryId');
  });
});
