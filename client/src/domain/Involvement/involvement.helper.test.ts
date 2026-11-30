import type { Service } from '@domain/@shared/service.type';
import { describe, expect, it } from 'vitest';

import {
    getWhistleblowerNames,
    hasPersonInvolvement,
    isDraftListAnonymous,
    isRecordAnonymous,
    makeInvolvementErrorMessage,
    mergePendingDraftInvolvement,
} from './involvement.helper';
import type { Involvement } from './Involvement.type';

const makeInvolvement = (
    overrides: Partial<Involvement.Model> = {},
): Involvement.Model => ({
    id: 1,
    type: 'whistleblower',
    record_id: 1,
    person_id: 1,
    person: {
        id: 1,
        name: 'Ana Silva',
        cpf: '12345678901',
        email: 'ana.silva@example.com',
        birth_date: null,
        created_at: '2026-06-10T20:40:42.000000Z',
        updated_at: '2026-06-10T20:40:42.000000Z',
        deleted_at: null,
    },
    created_at: '2026-06-10T20:40:42.000000Z',
    updated_at: null,
    deleted_at: null,
    ...overrides,
});

describe('hasPersonInvolvement', () => {
    it('returns true when person already has any involvement in the record', () => {
        const involvements = [
            makeInvolvement({ id: 1, person_id: 1, type: 'witness' }),
            makeInvolvement({ id: 2, person_id: 2, type: 'denounced' }),
        ];

        expect(hasPersonInvolvement(involvements, 1)).toBe(true);
        expect(hasPersonInvolvement(involvements, 2)).toBe(true);
    });

    it('returns false when person is not involved in the record', () => {
        const involvements = [
            makeInvolvement({ id: 1, person_id: 1, type: 'whistleblower' }),
        ];

        expect(hasPersonInvolvement(involvements, 3)).toBe(false);
        expect(hasPersonInvolvement([], 1)).toBe(false);
    });
});

describe('getWhistleblowerNames', () => {
    it('returns empty array when there is no whistleblower', () => {
        const involvements = [
            makeInvolvement({ id: 1, type: 'witness' }),
            makeInvolvement({ id: 2, type: 'denounced' }),
        ];

        expect(getWhistleblowerNames(involvements)).toEqual([]);
    });

    it('returns whistleblower names when present', () => {
        const involvements = [
            makeInvolvement({
                id: 1,
                type: 'whistleblower',
                person_id: 1,
                person: { ...makeInvolvement().person!, id: 1, name: 'Ana Silva' },
            }),
            makeInvolvement({
                id: 2,
                type: 'denounced',
                person_id: 2,
                person: { ...makeInvolvement().person!, id: 2, name: 'Bruno Costa' },
            }),
            makeInvolvement({
                id: 3,
                type: 'whistleblower',
                person_id: 3,
                person: { ...makeInvolvement().person!, id: 3, name: 'Carla Mendes' },
            }),
        ];

        expect(getWhistleblowerNames(involvements)).toEqual([
            'Ana Silva',
            'Carla Mendes',
        ]);
    });

    it('falls back to Pessoa #<person_id> when whistleblower person is null', () => {
        const involvements = [
            makeInvolvement({
                id: 1,
                type: 'whistleblower',
                person_id: 7,
                person: null,
            }),
        ];

        expect(getWhistleblowerNames(involvements)).toEqual(['Pessoa #7']);
    });
});

describe('isRecordAnonymous', () => {
    it('returns true when recordInvolvements is undefined or is_anonymous is true', () => {
        expect(isRecordAnonymous(undefined)).toBe(true);
        expect(
            isRecordAnonymous({ involvements: [], is_anonymous: true }),
        ).toBe(true);
        expect(
            isRecordAnonymous({
                involvements: [makeInvolvement({ type: 'witness' })],
                is_anonymous: true,
            }),
        ).toBe(true);
    });

    it('returns false when is_anonymous is false', () => {
        expect(
            isRecordAnonymous({
                involvements: [makeInvolvement({ type: 'whistleblower' })],
                is_anonymous: false,
            }),
        ).toBe(false);
    });
});

describe('makeInvolvementErrorMessage', () => {
    it('translates 409 conflict to duplicate involvement message', () => {
        const response: Service.ServerException = {
            statusCode: 409,
            error: {
                type: 'CONFLICT',
                description: 'Person already involved in this record',
            },
        };

        expect(makeInvolvementErrorMessage(response)).toBe(
            'Esta pessoa já possui um envolvimento neste relato.',
        );
    });

    it('translates 404 not found message', () => {
        const response: Service.ServerException = {
            statusCode: 404,
            error: {
                type: 'NOT_FOUND',
                description: 'Record not found',
            },
        };

        expect(makeInvolvementErrorMessage(response)).toBe(
            'Relato ou pessoa não encontrados.',
        );
    });

    it('translates 422 validation error message', () => {
        const response: Service.ServerException = {
            statusCode: 422,
            error: {
                type: 'UNPROCESSABLE_ENTITY',
                description: 'Type is required',
            },
        };

        expect(makeInvolvementErrorMessage(response)).toBe(
            'Dados inválidos. Selecione uma pessoa e um tipo de envolvimento válidos.',
        );
    });

    it('returns null for unhandled status codes', () => {
        const response: Service.ServerException = {
            statusCode: 500,
            error: {
                type: 'INTERNAL_ERROR',
                description: 'Server error',
            },
        };

        expect(makeInvolvementErrorMessage(response)).toBeNull();
    });
});

describe('isDraftListAnonymous', () => {
    it('returns true when draft list is empty or has no whistleblower', () => {
        expect(isDraftListAnonymous([])).toBe(true);
        expect(
            isDraftListAnonymous([{ type: 'witness' }, { type: 'denounced' }]),
        ).toBe(true);
    });

    it('returns false when draft list contains a whistleblower', () => {
        expect(
            isDraftListAnonymous([
                { type: 'witness' },
                { type: 'whistleblower' },
            ]),
        ).toBe(false);
    });
});

describe('mergePendingDraftInvolvement', () => {
    it('appends complete pending involvement when person is not yet in drafts', () => {
        const result = mergePendingDraftInvolvement(
            [{ person_id: 1, type: 'witness' }],
            { person_id: 2, type: 'whistleblower' },
        );

        expect(result).toEqual([
            { person_id: 1, type: 'witness' },
            { person_id: 2, type: 'whistleblower' },
        ]);
    });

    it('ignores incomplete or duplicate pending involvements', () => {
        const drafts = [{ person_id: 1, type: 'witness' as const }];

        expect(mergePendingDraftInvolvement(drafts, undefined)).toEqual(drafts);
        expect(mergePendingDraftInvolvement(drafts, { person_id: 2 })).toEqual(
            drafts,
        );
        expect(
            mergePendingDraftInvolvement(drafts, {
                person_id: 1,
                type: 'denounced',
            }),
        ).toEqual(drafts);
    });
});
