import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../Involvement.type';

type Response = Service.DefaultResponse | Service.ExceptionResponse;

/**
 * @service
 * @route /involvements/:id
 * @http DELETE
 */
export const deleteInvolvement = (
    id: Involvement.Model['id'],
    record_id: Involvement.Model['record_id'],
): Promise<Response> =>
    Request.delete(`/records/${record_id}/involvements/${id}`);
