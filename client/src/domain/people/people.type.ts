export namespace People {
    export type Model = {
        id: number;
        name: string;
        email: string;
        cpf: string;
        birth_date: Date | null;
        created_at: string;
        updated_at: string;
        deleted_at: string | null;
    };

    export type BodyModel = {
        name: string;
        email: string;
        cpf: string;
        birth_date: string | null;
    };
}
