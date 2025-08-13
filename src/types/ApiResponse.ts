import { message } from "@/model/User";

export interface ApiResponse{
    SUCCESS : boolean;
    message : string;
    isAcceptingMessage ?: boolean;
    messages?: Array<message>
}