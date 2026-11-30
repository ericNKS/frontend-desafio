import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../Involvement.type';

type Body = Pick<Involvement.Model, 'type' | 'record_id' | 'person_id'>;

type Data = { involvement: Involvement.Model };

type Response = Service.DefaultResponse<Data> | Service.ExceptionResponse;

/**
 * @service
 * @route /involvements
 * @http POST
 */
export const createInvolvement = (
    record_id: Involvement.Model['record_id'],
    body: Body,
): Promise<Response> =>
    Request.post(`/records/${record_id}/involvements`, body);
