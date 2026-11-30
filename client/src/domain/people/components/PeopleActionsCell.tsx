import { useState } from 'react';

import { App, Button, Popconfirm, Space } from 'antd';

import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import {
    handleServiceError,
    hasServiceError,
} from '@domain/@shared/service.helper';

import { deletePeople } from '../api/delete-people.service';
import { usePeopleContext } from '../People.context';
import type { People } from '../people.type';

type Props = { person: People.Model };

export function PeopleActionsCell({ person }: Props) {
    const [isPopconfirmVisible, setIsPopconfirmVisible] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const { setPersonId, setIsEditModalVisible, fetchPeople } =
        usePeopleContext();

    const app = App.useApp();

    const handleEdit = () => {
        setPersonId(person.id);
        setIsEditModalVisible(true);
    };

    const handleDelete = async () => {
        console.log('delete');
        setIsSending(true);
        const response = await deletePeople(person.id);
        setIsSending(false);

        if (hasServiceError(response)) return handleServiceError(app, response);
        setIsPopconfirmVisible(false);

        fetchPeople();
    };

    return (
        <Space size="middle">
            <Button
                type="text"
                icon={<EditOutlined />}
                title="Editar"
                onClick={handleEdit}
            />

            <Popconfirm
                title="Excluir empresa"
                description="Tem certeza que deseja excluir a empresa?"
                open={isPopconfirmVisible}
                placement="left"
                cancelText="Não"
                okText="Sim"
                okType="danger"
                okButtonProps={{ loading: isSending }}
                onConfirm={handleDelete}
                onCancel={() => setIsPopconfirmVisible(false)}
            >
                <Button
                    type="text"
                    icon={<DeleteOutlined />}
                    title="Excluir"
                    onClick={() => setIsPopconfirmVisible(true)}
                />
            </Popconfirm>
        </Space>
    );
}
