import { useState } from 'react';

import { App, Divider, Form, Modal } from 'antd';

import {
    handleServiceError,
    hasServiceError,
} from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';
import { useCompaniesContext } from '@domain/company/Companies.context';
import { createInvolvement } from '@domain/Involvement/api/create-involvement.service';
import { DraftInvolvementsSection } from '@domain/Involvement/components/DraftInvolvementsSection';
import {
    type DraftInvolvement,
    makeInvolvementErrorMessage,
    mergePendingDraftInvolvement,
} from '@domain/Involvement/involvement.helper';
import type { People } from '@domain/people/people.type';

import { createRecord } from '../api/create-record.service';
import { useRecordsContext } from '../Records.context';
import { RecordFields, type Values } from './RecordFields';

export function CreateRecordModal() {
    const [isSending, setIsSending] = useState(false);
    const [draftInvolvements, setDraftInvolvements] = useState<
        DraftInvolvement[]
    >([]);

    const { setIsCreateModalVisible, fetchRecords } = useRecordsContext();
    const { companies } = useCompaniesContext();

    const [form] = Form.useForm<Values>();
    const [involvementForm] = Form.useForm<DraftInvolvement>();

    const app = App.useApp();

    const close = () => setIsCreateModalVisible(false);

    const handleAddDraft = (involvement: DraftInvolvement) => {
        setDraftInvolvements(prev => [...prev, involvement]);
    };

    const handleRemoveDraft = (personId: People.Model['id']) => {
        setDraftInvolvements(prev =>
            prev.filter(item => item.person_id !== personId),
        );
    };

    const onFinish = async (values: Values) => {
        const pending = involvementForm.getFieldsValue();
        const hasPartialPending = Boolean(pending.person_id) !== Boolean(pending.type);

        if (hasPartialPending) {
            try {
                await involvementForm.validateFields();
            } catch {
                return;
            }
        }

        const involvementsToCreate = mergePendingDraftInvolvement(
            draftInvolvements,
            pending,
        );

        setIsSending(true);

        const response = await createRecord(values);

        if (hasServiceError(response)) {
            await sleep(1000);
            setIsSending(false);
            return handleServiceError(app, response);
        }

        const createdRecordId = response.data.record.id;

        if (involvementsToCreate.length > 0) {
            const involvementResponses = await Promise.all(
                involvementsToCreate.map(involvement =>
                    createInvolvement(createdRecordId, {
                        record_id: createdRecordId,
                        person_id: involvement.person_id,
                        type: involvement.type,
                    }),
                ),
            );

            for (const involvementResponse of involvementResponses) {
                if (hasServiceError(involvementResponse)) {
                    handleServiceError(
                        app,
                        involvementResponse,
                        makeInvolvementErrorMessage,
                    );
                }
            }
        }

        await sleep(1000);

        setIsSending(false);

        close();
        fetchRecords();
    };

    return (
        <Modal
            open
            width={720}
            title="Cadastrar relato"
            confirmLoading={isSending}
            onOk={form.submit}
            okText="Cadastrar"
            onCancel={close}
            cancelText="Cancelar"
        >
            <Divider />

            <Form
                form={form}
                onFinish={onFinish}
                name="createRecord"
                layout="vertical"
                autoComplete="off"
            >
                <RecordFields companies={companies} />
            </Form>

            <Divider />

            <DraftInvolvementsSection
                form={involvementForm}
                involvements={draftInvolvements}
                onAdd={handleAddDraft}
                onRemove={handleRemoveDraft}
            />
        </Modal>
    );
}
