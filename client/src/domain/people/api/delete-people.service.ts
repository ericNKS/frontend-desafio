import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { People } from '../people.type';

type Response = Service.DefaultResponse | Service.ExceptionResponse;

/**
 * @service
 * @route /people/:id
 * @http DELETE
 */
export const deletePeople = (id: People.Model['id']): Promise<Response> =>
    Request.delete(`/people/${id}`);
