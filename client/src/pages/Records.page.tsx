import { Fragment } from 'react';

import {
    Button,
    Row,
    Spin,
    type TableColumnsType,
    Tag,
    Typography,
} from 'antd';

import { Show } from '@domain/@shared/Show';
import { Table } from '@domain/@shared/Table';
import { CompaniesContextProvider } from '@domain/company/Companies.context';
import {
    getWhistleblowerNames,
    isRecordAnonymous,
} from '@domain/Involvement/involvement.helper';
import {
    type InvolvementsByRecordMap,
    InvolvementsContextProvider,
} from '@domain/Involvement/Involvements.context';
import { PeopleContextProvider } from '@domain/people/People.context';
import { CreateRecordModal } from '@domain/record/components/CreateRecordModal';
import { EditRecordModal } from '@domain/record/components/EditRecordModal';
import { RecordsActionsCell } from '@domain/record/components/RecordsActionsCell';
import type { Record } from '@domain/record/record.type';
import { RecordsContextProvider } from '@domain/record/Records.context';

const STATUS_LABELS: { [K in Record.Status]: string } = {
    awaiting_investigation: 'Aguardando investigação',
    investigation_in_progress: 'Investigação em andamento',
    resolved: 'Resolvido',
    archived: 'Arquivado',
};

const makeColumns = (
    involvementsByRecordId: InvolvementsByRecordMap,
    isInvolvementsLoading: boolean,
): TableColumnsType<Record.Model> => [
    {
        title: 'ID',
        dataIndex: 'id',
        render: value => `#${value}`,
    },
    {
        title: 'Título',
        dataIndex: 'title',
    },
    {
        title: 'Relatante',
        key: 'whistleblower',
        render: (_, record) => {
            const recordInvolvements = involvementsByRecordId[record.id];

            if (!recordInvolvements && isInvolvementsLoading) {
                return <Spin size="small" />;
            }

            if (isRecordAnonymous(recordInvolvements)) {
                return <Tag>Anônimo</Tag>;
            }

            const whistleblowers = getWhistleblowerNames(
                recordInvolvements.involvements,
            );

            if (whistleblowers.length === 0) {
                return <Tag>Anônimo</Tag>;
            }

            return whistleblowers.join(', ');
        },
    },
    {
        title: 'Status',
        dataIndex: 'status',
        render: value => STATUS_LABELS[value as Record.Status] ?? value,
    },
    {
        render: (_, record) => <RecordsActionsCell record={record} />,
    },
];

export function Records() {
    return (
        <CompaniesContextProvider>
            {() => (
                <PeopleContextProvider>
                    {() => (
                        <RecordsContextProvider>
                            {({
                                isLoading,
                                records,
                                setRecordId,
                                setIsCreateModalVisible,
                                isCreateModalVisible,
                                isEditModalVisible,
                                setIsEditModalVisible,
                            }) => (
                                <InvolvementsContextProvider>
                                    {({
                                        involvementsByRecordId,
                                        isLoading: isInvolvementsLoading,
                                    }) => (
                                        <Fragment>
                                            <main>
                                                <Row
                                                    justify="space-between"
                                                    align="middle"
                                                >
                                                    <Typography.Title level={3}>
                                                        Relatos
                                                    </Typography.Title>

                                                    <Button
                                                        type="primary"
                                                        onClick={() =>
                                                            setIsCreateModalVisible(
                                                                true,
                                                            )
                                                        }
                                                    >
                                                        Cadastrar
                                                    </Button>
                                                </Row>

                                                <Table
                                                    columns={makeColumns(
                                                        involvementsByRecordId,
                                                        isInvolvementsLoading,
                                                    )}
                                                    dataSource={records}
                                                    loading={isLoading}
                                                    onRow={record => ({
                                                        onClick: () => {
                                                            setRecordId(
                                                                record.id,
                                                            );
                                                            setIsEditModalVisible(
                                                                true,
                                                            );
                                                        },
                                                        style: {
                                                            cursor: 'pointer',
                                                        },
                                                    })}
                                                />
                                            </main>

                                            <Show when={isCreateModalVisible}>
                                                <CreateRecordModal />
                                            </Show>

                                            <Show when={isEditModalVisible}>
                                                <EditRecordModal />
                                            </Show>
                                        </Fragment>
                                    )}
                                </InvolvementsContextProvider>
                            )}
                        </RecordsContextProvider>
                    )}
                </PeopleContextProvider>
            )}
        </CompaniesContextProvider>
    );
}
