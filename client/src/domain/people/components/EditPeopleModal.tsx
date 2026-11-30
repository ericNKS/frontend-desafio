import { useState } from 'react';

import { App, Divider, Form, Modal } from 'antd';

import {
    handleServiceError,
    hasServiceError,
} from '@domain/@shared/service.helper';
import { sleep } from '@domain/@shared/sleep';

import { updatePeople } from '../api/update-people.service';
import { usePeopleContext } from '../People.context';
import { PeopleFields, type Values } from './PeopleFields';
import dayjs from 'dayjs';

export function EditPeopleModal() {
    const [isSending, setIsSending] = useState(false);

    const { person, setIsEditModalVisible, setPersonId, fetchPeople } =
        usePeopleContext();

    if (!person) throw new Error('Value of the `company` property is unknown');

    const app = App.useApp();

    const [form] = Form.useForm<Values>();

    const close = () => {
        setIsEditModalVisible(false);
        setPersonId(null);
    };

    const onFinish = async (values: Values) => {
        setIsSending(true);

        const body = {
            ...values,
            birth_date: values.birth_date
                ? dayjs(values.birth_date).format('YYYY-MM-DD')
                : null,
        };
        const response = await updatePeople(person.id, body);

        await sleep(1000);

        setIsSending(false);

        if (hasServiceError(response)) return handleServiceError(app, response);

        close();
        fetchPeople();
    };

    return (
        <Modal
            open
            title="Editar empresa"
            confirmLoading={isSending}
            onOk={form.submit}
            okText="Confirmar"
            onCancel={close}
            cancelText="Cancelar"
        >
            <Divider />

            <Form
                form={form}
                onFinish={onFinish}
                name="editPeople"
                layout="vertical"
                autoComplete="off"
                initialValues={{
                    ...person,
                    birth_date: person.birth_date
                        ? dayjs(person.birth_date)
                        : undefined,
                }}
            >
                <PeopleFields />
            </Form>
        </Modal>
    );
}
