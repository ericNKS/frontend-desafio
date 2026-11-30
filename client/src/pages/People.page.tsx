import { Button, Row, type TableColumnsType, Typography } from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CreatePeopleModal } from '@domain/people/components/CreatePeopleModal';
import { EditPeopleModal } from '@domain/people/components/EditPeopleModal';
import { PeopleActionsCell } from '@domain/people/components/PeopleActionsCell';
import { PeopleContextProvider } from '@domain/people/People.context';
import type { People } from '@domain/people/people.type';
import dayjs from 'dayjs';

const COLUMNS: TableColumnsType<People.Model> = [
    {
        title: 'ID',
        dataIndex: 'id',
        render: (value) => `#${value}`,
    },
    {
        title: 'Nome',
        dataIndex: 'name',
    },
    {
        title: 'CPF',
        dataIndex: 'cpf',
    },
    {
        title: 'E-mail',
        dataIndex: 'email',
    },
    {
        title: 'Data de nascimento',
        dataIndex: 'birth_date',
        render: (date: string) =>
            date ? dayjs(date).format('DD/MM/YYYY') : '-',
    },
    {
        render: (_, record) => <PeopleActionsCell person={record} />,
    },
];

export function People() {
    return (
        <PeopleContextProvider>
            {({
                isLoading,
                people,
                isCreateModalVisible,
                isEditModalVisible,
                setIsCreateModalVisible,
            }) => (
                <>
                    <main>
                        <Row justify="space-between" align="middle">
                            <Typography.Title level={3}>
                                Pessoas
                            </Typography.Title>

                            <Button
                                type="primary"
                                onClick={() => setIsCreateModalVisible(true)}
                            >
                                Cadastrar
                            </Button>
                        </Row>

                        <Table
                            columns={COLUMNS}
                            dataSource={people}
                            loading={isLoading}
                        />
                    </main>
                    <Show when={isCreateModalVisible}>
                        <CreatePeopleModal />
                    </Show>
                    <Show when={isEditModalVisible}>
                        <EditPeopleModal />
                    </Show>
                </>
            )}
        </PeopleContextProvider>
    );
}
