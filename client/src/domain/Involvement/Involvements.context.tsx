import {
    createContext,
    type ReactNode,
    useCallback,
    useContext,
    useEffect,
    useState,
} from 'react';

import { App } from 'antd';

import {
    handleServiceError,
    hasServiceError,
} from '@domain/@shared/service.helper';
import { UnknownContextError } from '@domain/@shared/unknown-context-error';
import type { People } from '@domain/people/people.type';
import type { Record } from '@domain/record/record.type';
import { useRecordsContext } from '@domain/record/Records.context';

import { createInvolvement } from './api/create-involvement.service';
import { deleteInvolvement } from './api/delete-involvement.service';
import { listInvolvement } from './api/list-involvement.service';
import {
    hasPersonInvolvement,
    makeInvolvementErrorMessage,
} from './involvement.helper';
import type { Involvement } from './Involvement.type';

export type InvolvementsByRecordMap = {
    [recordId: number]: Involvement.RecordInvolvements;
};

type AddInvolvementInput = {
    person_id: People.Model['id'];
    type: Involvement.InvolvementType;
};

type Value = {
    involvementsByRecordId: InvolvementsByRecordMap;
    isLoading: boolean;
    loadingRecordId: Record.Model['id'] | null;
    fetchInvolvementsByRecord: (recordId: Record.Model['id']) => Promise<void>;
    addInvolvement: (
        recordId: Record.Model['id'],
        input: AddInvolvementInput,
    ) => Promise<boolean>;
    removeInvolvement: (
        recordId: Record.Model['id'],
        involvementId: Involvement.Model['id'],
    ) => Promise<boolean>;
    hasPersonInRecord: (
        recordId: Record.Model['id'],
        personId: People.Model['id'],
    ) => boolean;
};

type Props = { children: (value: Value) => ReactNode };

// eslint-disable-next-line react-refresh/only-export-components
export const InvolvementsContext = createContext<Value | null>(null);

export function InvolvementsContextProvider({ children }: Props) {
    const [involvementsByRecordId, setInvolvementsByRecordId] =
        useState<InvolvementsByRecordMap>({});
    const [isLoading, setIsLoading] = useState(false);
    const [loadingRecordId, setLoadingRecordId] =
        useState<Record.Model['id'] | null>(null);

    const { records, isLoading: isRecordsLoading } = useRecordsContext();
    const app = App.useApp();

    const fetchInvolvementsByRecord = useCallback(
        async (recordId: Record.Model['id']) => {
            setLoadingRecordId(recordId);

            const response = await listInvolvement(recordId);

            setLoadingRecordId(current => (current === recordId ? null : current));

            if (hasServiceError(response)) {
                handleServiceError(app, response, makeInvolvementErrorMessage);
                return;
            }

            setInvolvementsByRecordId(prev => ({
                ...prev,
                [recordId]: response.data,
            }));
        },
        [app],
    );

    useEffect(() => {
        if (isRecordsLoading) return;

        if (records.length === 0) {
            setInvolvementsByRecordId({});
            setIsLoading(false);
            return;
        }

        let isCancelled = false;

        const fetchAllInvolvements = async () => {
            setIsLoading(true);

            const results = await Promise.all(
                records.map(async record => ({
                    recordId: record.id,
                    response: await listInvolvement(record.id),
                })),
            );

            if (isCancelled) return;

            const nextMap: InvolvementsByRecordMap = {};

            for (const { recordId, response } of results) {
                if (hasServiceError(response)) {
                    handleServiceError(app, response, makeInvolvementErrorMessage);
                    continue;
                }

                nextMap[recordId] = response.data;
            }

            setInvolvementsByRecordId(nextMap);
            setIsLoading(false);
        };

        fetchAllInvolvements();

        return () => {
            isCancelled = true;
        };
    }, [records, isRecordsLoading, app]);

    const hasPersonInRecord = useCallback(
        (recordId: Record.Model['id'], personId: People.Model['id']) => {
            const currentInvolvements =
                involvementsByRecordId[recordId]?.involvements ?? [];

            return hasPersonInvolvement(currentInvolvements, personId);
        },
        [involvementsByRecordId],
    );

    const addInvolvement = useCallback(
        async (
            recordId: Record.Model['id'],
            { person_id, type }: AddInvolvementInput,
        ): Promise<boolean> => {
            if (hasPersonInRecord(recordId, person_id)) {
                app.notification.error({
                    message: 'Algo deu errado!',
                    description:
                        'Esta pessoa já possui um envolvimento neste relato.',
                });
                return false;
            }

            const response = await createInvolvement(recordId, {
                record_id: recordId,
                person_id,
                type,
            });

            if (hasServiceError(response)) {
                handleServiceError(app, response, makeInvolvementErrorMessage);
                return false;
            }

            await fetchInvolvementsByRecord(recordId);
            return true;
        },
        [app, hasPersonInRecord, fetchInvolvementsByRecord],
    );

    const removeInvolvement = useCallback(
        async (
            recordId: Record.Model['id'],
            involvementId: Involvement.Model['id'],
        ): Promise<boolean> => {
            const response = await deleteInvolvement(involvementId, recordId);

            if (hasServiceError(response)) {
                handleServiceError(app, response, makeInvolvementErrorMessage);
                return false;
            }

            await fetchInvolvementsByRecord(recordId);
            return true;
        },
        [app, fetchInvolvementsByRecord],
    );

    const value: Value = {
        involvementsByRecordId,
        isLoading,
        loadingRecordId,
        fetchInvolvementsByRecord,
        addInvolvement,
        removeInvolvement,
        hasPersonInRecord,
    };

    return (
        <InvolvementsContext.Provider value={value}>
            {children(value)}
        </InvolvementsContext.Provider>
    );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useInvolvementsContext() {
    const context = useContext(InvolvementsContext);

    if (!context)
        throw new UnknownContextError();

    return context;
}
