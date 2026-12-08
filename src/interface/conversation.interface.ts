import type { IBase, IResponsePagination } from "./global.interface"



export interface IGroupConversationResponse {
    success: boolean;
    message: string;
    groups: IGroupConversation[]
    pagination: IResponsePagination
}



export interface IGroupConversation extends IBase {
    participants: IGroupParticipants[];
    messages: IMessages[];
    callStatus: string;
    admin: IGroupParticipants;
    groupAvatar: string;
    isGroup: boolean
}

export interface IGroupParticipants {
    _id: string,
    commonInfo: {
        personalInfo: {
            fullName: string
        }
    }
    identityInformation: {
        profileImage: string
    };
}

export interface IMessages {
    _id: string,
    senderId: string,
    type: string,
    message: string,
    files: string[],
    seen: boolean,
    seenBy: string[],
    conversationId: string,
}


export interface IConversation extends IBase {
    participants: IGroupParticipants[];
    messages: IMessages[];
    callStatus: string;
    admin: IGroupParticipants;
    groupAvatar: any[];
    isGroup: boolean
}