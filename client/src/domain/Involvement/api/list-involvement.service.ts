import { Request } from '@domain/@shared/request';
import type { Service } from '@domain/@shared/service.type';

import type { Involvement } from '../Involvement.type';

type Data = Involvement.RecordInvolvements;

type Response = Service.DefaultResponse<Data> | Service.ExceptionResponse;

/**
 * @service
 * @route /records/:record_id/involvements
 * @http GET
 */
export const listInvolvement = (
    record_id: Involvement.Model['record_id'],
): Promise<Response> => Request.get(`/records/${record_id}/involvements`);
