import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { People } from '../people.type';

type Body = Pick<People.BodyModel, 'name' | 'cpf' | 'email' | 'birth_date'>;

type Data = { people: People.Model };

type Response = Service.DefaultResponse<Data> | Service.ExceptionResponse;

/**
 * @service
 * @route /people/:id
 * @http PUT
 */
export const updatePeople = (
    id: People.Model['id'],
    body: Body,
): Promise<Response> => Request.put(`/people/${id}`, body);
