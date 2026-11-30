import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { People } from '../people.type';

type Body = Pick<People.BodyModel, 'name' | 'cpf' | 'email' | 'birth_date'>;

type Data = { company: People.Model };

type Response = Service.DefaultResponse<Data> | Service.ExceptionResponse;

/**
 * @service
 * @route /people
 * @http POST
 */
export const createPeople = (body: Body): Promise<Response> =>
    Request.post('/people', body);
