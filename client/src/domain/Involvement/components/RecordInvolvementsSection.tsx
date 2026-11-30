import { useMemo, useState } from 'react';

import {
    App,
    Button,
    Col,
    Form,
    List,
    Popconfirm,
    Row,
    Select,
    Space,
    Tag,
    Typography,
} from 'antd';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { usePeopleContext } from '@domain/people/People.context';
import type { People } from '@domain/people/people.type';
import type { Record } from '@domain/record/record.type';

import {
    INVOLVEMENT_TYPE_COLORS,
    INVOLVEMENT_TYPE_LABELS,
    INVOLVEMENT_TYPE_OPTIONS,
    isRecordAnonymous,
} from '../involvement.helper';
import type { Involvement } from '../Involvement.type';
import { useInvolvementsContext } from '../Involvements.context';

type FormValues = {
    person_id: People.Model['id'];
    type: Involvement.InvolvementType;
};

type Props = {
    recordId: Record.Model['id'];
};

export function RecordInvolvementsSection({ recordId }: Props) {
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [removingId, setRemovingId] =
        useState<Involvement.Model['id'] | null>(null);

    const { people, isLoading: isPeopleLoading } = usePeopleContext();
    const {
        involvementsByRecordId,
        isLoading: isInvolvementsLoading,
        loadingRecordId,
        addInvolvement,
        removeInvolvement,
        hasPersonInRecord,
    } = useInvolvementsContext();

    const [form] = Form.useForm<FormValues>();
    const app = App.useApp();

    const recordInvolvements = involvementsByRecordId[recordId];
    const involvements = recordInvolvements?.involvements ?? [];
    const anonymous = isRecordAnonymous(recordInvolvements);
    const isListLoading =
        (isInvolvementsLoading && !recordInvolvements) ||
        loadingRecordId === recordId;

    const personOptions = useMemo(
        () =>
            people.map(person => {
                const alreadyLinked = hasPersonInRecord(recordId, person.id);

                return {
                    value: person.id,
                    disabled: alreadyLinked,
                    label: alreadyLinked
                        ? `${person.name} (${person.cpf}) — Já vinculada`
                        : `${person.name} (${person.cpf})`,
                };
            }),
        [people, recordId, hasPersonInRecord],
    );

    const handleAdd = async (values: FormValues) => {
        setIsSubmitting(true);

        const success = await addInvolvement(recordId, values);

        setIsSubmitting(false);

        if (success) {
            form.resetFields();
            app.message.success('Envolvido vinculado com sucesso!');
        }
    };

    const handleRemove = async (involvementId: Involvement.Model['id']) => {
        setRemovingId(involvementId);

        const success = await removeInvolvement(recordId, involvementId);

        setRemovingId(null);

        if (success) {
            app.message.success('Envolvido removido com sucesso!');
        }
    };

    return (
        <div>
            <Row
                justify="space-between"
                align="middle"
                style={{ marginBottom: 12 }}
            >
                <Typography.Title level={5} style={{ margin: 0 }}>
                    Envolvidos ({involvements.length})
                </Typography.Title>

                {recordInvolvements && (
                    <Tag color={anonymous ? 'default' : 'green'}>
                        {anonymous ? 'Relato anônimo' : 'Relato identificado'}
                    </Tag>
                )}
            </Row>

            <Form
                form={form}
                name="addInvolvement"
                layout="vertical"
                autoComplete="off"
                onFinish={handleAdd}
            >
                <Row gutter={12} align="bottom">
                    <Col xs={24} sm={11}>
                        <Form.Item<FormValues>
                            name="person_id"
                            label="Pessoa"
                            rules={[
                                {
                                    required: true,
                                    message: 'Por favor, selecione uma pessoa.',
                                },
                            ]}
                            style={{ marginBottom: 12 }}
                        >
                            <Select
                                placeholder="Selecione uma pessoa"
                                loading={isPeopleLoading}
                                options={personOptions}
                                showSearch
                                filterOption={(input, option) =>
                                    String(option?.label ?? '')
                                        .toLowerCase()
                                        .includes(input.toLowerCase())
                                }
                            />
                        </Form.Item>
                    </Col>

                    <Col xs={24} sm={8}>
                        <Form.Item<FormValues>
                            name="type"
                            label="Tipo de envolvimento"
                            rules={[
                                {
                                    required: true,
                                    message:
                                        'Por favor, selecione o tipo de envolvimento.',
                                },
                            ]}
                            style={{ marginBottom: 12 }}
                        >
                            <Select
                                placeholder="Selecione o tipo"
                                options={INVOLVEMENT_TYPE_OPTIONS}
                            />
                        </Form.Item>
                    </Col>

                    <Col xs={24} sm={5}>
                        <Form.Item style={{ marginBottom: 12 }}>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<PlusOutlined />}
                                loading={isSubmitting}
                                block
                            >
                                Vincular
                            </Button>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>

            <List
                size="small"
                bordered
                loading={isListLoading}
                dataSource={involvements}
                locale={{
                    emptyText: 'Nenhum envolvido vinculado a este relato.',
                }}
                renderItem={involvement => (
                    <List.Item
                        actions={[
                            <Popconfirm
                                key="delete"
                                title="Remover envolvido"
                                description="Tem certeza que deseja remover este envolvido do relato?"
                                placement="left"
                                cancelText="Não"
                                okText="Sim"
                                okType="danger"
                                okButtonProps={{
                                    loading: removingId === involvement.id,
                                }}
                                onConfirm={() => handleRemove(involvement.id)}
                            >
                                <Button
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    title="Remover envolvido"
                                />
                            </Popconfirm>,
                        ]}
                    >
                        <List.Item.Meta
                            title={
                                <Space size={8} wrap>
                                    <span>
                                        {involvement.person?.name ??
                                            `Pessoa #${involvement.person_id}`}
                                    </span>
                                    <Tag
                                        color={
                                            INVOLVEMENT_TYPE_COLORS[
                                                involvement.type
                                            ]
                                        }
                                    >
                                        {
                                            INVOLVEMENT_TYPE_LABELS[
                                                involvement.type
                                            ]
                                        }
                                    </Tag>
                                </Space>
                            }
                            description={
                                involvement.person
                                    ? `${involvement.person.email} • CPF: ${involvement.person.cpf}`
                                    : undefined
                            }
                        />
                    </List.Item>
                )}
            />
        </div>
    );
}
