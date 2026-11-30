import type { Service } from '@domain/@shared/service.type';
import type { People } from '@domain/people/people.type';

import type { Involvement } from './Involvement.type';

export const INVOLVEMENT_TYPE_LABELS: {
    [K in Involvement.InvolvementType]: string;
} = {
    whistleblower: 'Relatante',
    witness: 'Testemunha',
    victim: 'Vítima',
    denounced: 'Denunciado',
};

export const INVOLVEMENT_TYPE_COLORS: {
    [K in Involvement.InvolvementType]: string;
} = {
    whistleblower: 'blue',
    witness: 'purple',
    victim: 'orange',
    denounced: 'red',
};

export const INVOLVEMENT_TYPE_OPTIONS: {
    label: string;
    value: Involvement.InvolvementType;
}[] = [
    { label: INVOLVEMENT_TYPE_LABELS.whistleblower, value: 'whistleblower' },
    { label: INVOLVEMENT_TYPE_LABELS.witness, value: 'witness' },
    { label: INVOLVEMENT_TYPE_LABELS.victim, value: 'victim' },
    { label: INVOLVEMENT_TYPE_LABELS.denounced, value: 'denounced' },
];

export type DraftInvolvement = {
    person_id: People.Model['id'];
    type: Involvement.InvolvementType;
};

export function hasPersonInvolvement(
    involvements: Pick<Involvement.Model, 'person_id'>[],
    personId: People.Model['id'],
): boolean {
    return involvements.some(involvement => involvement.person_id === personId);
}

export function isDraftListAnonymous(
    involvements: Pick<Involvement.Model, 'type'>[],
): boolean {
    return !involvements.some(
        involvement => involvement.type === 'whistleblower',
    );
}

export function mergePendingDraftInvolvement(
    drafts: DraftInvolvement[],
    pending?: Partial<DraftInvolvement>,
): DraftInvolvement[] {
    if (!pending?.person_id || !pending?.type)
        return drafts;

    if (hasPersonInvolvement(drafts, pending.person_id))
        return drafts;

    return [
        ...drafts,
        { person_id: pending.person_id, type: pending.type },
    ];
}

export function getWhistleblowerNames(
    involvements: Involvement.Model[],
): string[] {
    return involvements
        .filter(involvement => involvement.type === 'whistleblower')
        .map(
            involvement =>
                involvement.person?.name ?? `Pessoa #${involvement.person_id}`,
        );
}

export function isRecordAnonymous(
    recordInvolvements: Involvement.RecordInvolvements | undefined,
): boolean {
    if (!recordInvolvements)
        return true;

    return recordInvolvements.is_anonymous;
}

export function makeInvolvementErrorMessage(
    response: Service.ServerException,
): string | null {
    if (response.statusCode === 409)
        return 'Esta pessoa já possui um envolvimento neste relato.';

    if (response.statusCode === 404)
        return 'Relato ou pessoa não encontrados.';

    if (response.statusCode === 422)
        return 'Dados inválidos. Selecione uma pessoa e um tipo de envolvimento válidos.';

    return null;
}
