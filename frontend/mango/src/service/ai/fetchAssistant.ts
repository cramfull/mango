import type { AssistResType } from "../../type/ai/assistResType";
import type Response from "../../type/response";
import authClient from "../authClient";

export const postAssistant = async (url: string) => {
    const response = await authClient.post<Response<AssistResType>>("/core/api/v1/ai/assist", {
        url: url,
    }, {
        headers: {
            "Content-Type": "application/json",
        },
    });
    return response.data.data;
}