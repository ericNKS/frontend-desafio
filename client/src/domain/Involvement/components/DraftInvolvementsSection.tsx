import { useMemo } from 'react';

import {
    App,
    Button,
    Col,
    Form,
    type FormInstance,
    List,
    Row,
    Select,
    Space,
    Tag,
    Typography,
} from 'antd';

import { DeleteOutlined, PlusOutlined } from '@ant-design/icons';
import { usePeopleContext } from '@domain/people/People.context';
import type { People } from '@domain/people/people.type';

import {
    type DraftInvolvement,
    hasPersonInvolvement,
    INVOLVEMENT_TYPE_COLORS,
    INVOLVEMENT_TYPE_LABELS,
    INVOLVEMENT_TYPE_OPTIONS,
    isDraftListAnonymous,
} from '../involvement.helper';

type Props = {
    form: FormInstance<DraftInvolvement>;
    involvements: DraftInvolvement[];
    onAdd: (involvement: DraftInvolvement) => void;
    onRemove: (personId: People.Model['id']) => void;
};

export function DraftInvolvementsSection({
    form,
    involvements,
    onAdd,
    onRemove,
}: Props) {
    const { people, isLoading: isPeopleLoading } = usePeopleContext();
    const app = App.useApp();

    const peopleById = useMemo(
        () => new Map(people.map(person => [person.id, person])),
        [people],
    );

    const personOptions = useMemo(
        () =>
            people.map(person => {
                const alreadyLinked = hasPersonInvolvement(
                    involvements,
                    person.id,
                );

                return {
                    value: person.id,
                    disabled: alreadyLinked,
                    label: alreadyLinked
                        ? `${person.name} (${person.cpf}) — Já vinculada`
                        : `${person.name} (${person.cpf})`,
                };
            }),
        [people, involvements],
    );

    const anonymous = isDraftListAnonymous(involvements);

    const handleAdd = (values: DraftInvolvement) => {
        if (hasPersonInvolvement(involvements, values.person_id)) {
            app.notification.error({
                message: 'Algo deu errado!',
                description:
                    'Esta pessoa já possui um envolvimento neste relato.',
            });
            return;
        }

        onAdd(values);
        form.resetFields();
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

                <Tag color={anonymous ? 'default' : 'green'}>
                    {anonymous ? 'Relato anônimo' : 'Relato identificado'}
                </Tag>
            </Row>

            <Form
                form={form}
                name="draftInvolvement"
                layout="vertical"
                autoComplete="off"
                onFinish={handleAdd}
            >
                <Row gutter={12} align="bottom">
                    <Col xs={24} sm={11}>
                        <Form.Item<DraftInvolvement>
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
                                allowClear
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
                        <Form.Item<DraftInvolvement>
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
                                allowClear
                                placeholder="Selecione o tipo"
                                options={INVOLVEMENT_TYPE_OPTIONS}
                            />
                        </Form.Item>
                    </Col>

                    <Col xs={24} sm={5}>
                        <Form.Item style={{ marginBottom: 12 }}>
                            <Button
                                type="default"
                                htmlType="submit"
                                icon={<PlusOutlined />}
                                block
                            >
                                Adicionar
                            </Button>
                        </Form.Item>
                    </Col>
                </Row>
            </Form>

            <List
                size="small"
                bordered
                dataSource={involvements}
                locale={{
                    emptyText:
                        'Nenhum envolvido adicionado. Sem um relatante, o relato será anônimo.',
                }}
                renderItem={involvement => {
                    const person = peopleById.get(involvement.person_id);

                    return (
                        <List.Item
                            actions={[
                                <Button
                                    key="remove"
                                    type="text"
                                    danger
                                    icon={<DeleteOutlined />}
                                    title="Remover envolvido"
                                    onClick={() =>
                                        onRemove(involvement.person_id)
                                    }
                                />,
                            ]}
                        >
                            <List.Item.Meta
                                title={
                                    <Space size={8} wrap>
                                        <span>
                                            {person?.name ??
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
                                    person
                                        ? `${person.email} • CPF: ${person.cpf}`
                                        : undefined
                                }
                            />
                        </List.Item>
                    );
                }}
            />
        </div>
    );
}
