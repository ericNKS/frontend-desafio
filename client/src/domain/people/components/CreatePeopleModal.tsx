import { useState } from 'react';

import { App, Divider, Form, Modal } from 'antd';

import {
    handleServiceError,
    hasServiceError,
} from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';

import { createPeople } from '../api/create-people.service';
import { usePeopleContext } from '../People.context';
import { PeopleFields, type Values } from './PeopleFields';
import dayjs from 'dayjs';

export function CreatePeopleModal() {
    const [isSending, setIsSending] = useState(false);

    const { setIsCreateModalVisible, fetchPeople } = usePeopleContext();

    const [form] = Form.useForm<Values>();

    const app = App.useApp();

    const close = () => setIsCreateModalVisible(false);

    const onFinish = async (values: Values) => {
        setIsSending(true);

        const body = {
            ...values,
            birth_date: values.birth_date
                ? dayjs(values.birth_date).format('YYYY-MM-DD')
                : null,
        };
        const response = await createPeople(body);

        await sleep(1000);

        setIsSending(false);

        if (hasServiceError(response)) return handleServiceError(app, response);

        close();
        fetchPeople();
    };

    return (
        <Modal
            open
            title="Cadastrar pessoas"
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
                name="createPeople"
                layout="vertical"
                autoComplete="off"
            >
                <PeopleFields />
            </Form>
        </Modal>
    );
}
