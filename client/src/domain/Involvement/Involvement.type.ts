import type { People } from '@domain/people/people.type';

export namespace Involvement {
    export type InvolvementType =
        'whistleblower' | 'witness' | 'victim' | 'denounced';

    export type Model = {
        id: number;
        type: InvolvementType;
        record_id: number;
        person_id: number;
        person: People.Model | null;
        created_at: string;
        updated_at: string | null;
        deleted_at: string | null;
    };

    export type RecordInvolvements = {
        involvements: Model[];
        is_anonymous: boolean;
    };
}
