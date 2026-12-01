import { DatePicker, Form, Input } from 'antd';

import type { Dayjs } from 'dayjs';
import dayjs from 'dayjs';

export type Values = {
    name: string;
    cpf: string;
    email: string;
    birth_date: Date;
};

export function PeopleFields() {
    return (
        <>
            <Form.Item<Values>
                name="name"
                label="Nome completo"
                rules={[
                    {
                        required: true,
                        message: 'Por favor, digite o nome completo.',
                    },
                ]}
            >
                <Input placeholder="Nome completo" />
            </Form.Item>

            <Form.Item<Values>
                name="cpf"
                label="CPF"
                rules={[
                    { required: true, message: 'Por favor, digite um CPF.' },
                    { len: 11, message: 'O CPF deve ter 11 dígitos.' },
                    {
                        pattern: /^\d{11}$/,
                        message: 'O CPF deve conter apenas números.',
                    },
                ]}
            >
                <Input
                    placeholder="Somente números, sem pontuação"
                    maxLength={11}
                />
            </Form.Item>

            <Form.Item<Values>
                name="email"
                label="E-mail"
                rules={[
                    { required: true, message: 'Por favor, digite um e-mail.' },
                    {
                        type: 'email',
                        message: 'Por favor, digite um e-mail válido.',
                    },
                ]}
            >
                <Input placeholder="E-mail de contato" />
            </Form.Item>

            <Form.Item<Values>
                name="birth_date"
                label="Data de nascimento"
                rules={[
                    {
                        required: true,
                        message: 'Por favor, digite uma data de nascimento',
                    },
                    {
                        validator: (_, value: Dayjs) => {
                            if (!value) return Promise.resolve();

                            const today = dayjs().startOf('day');
                            const minDate = dayjs().subtract(120, 'year');

                            if (value.isAfter(today)) {
                                return Promise.reject(
                                    new Error('A data não pode ser no futuro.'),
                                );
                            }

                            if (value.isBefore(minDate)) {
                                return Promise.reject(
                                    new Error(
                                        'Por favor, insira uma data válida.',
                                    ),
                                );
                            }

                            return Promise.resolve();
                        },
                    },
                ]}
            >
                <DatePicker
                    format="DD/MM/YYYY"
                    placeholder="Selecione a data"
                    style={{ width: '100%' }}
                    disabledDate={(current) =>
                        current && current > dayjs().endOf('day')
                    }
                />
            </Form.Item>
        </>
    );
}
