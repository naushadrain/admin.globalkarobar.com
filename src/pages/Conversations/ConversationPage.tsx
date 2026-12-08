import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, RotateCcw, Send } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { TOKEN_NAME } from "../../constant/constant";
import { ENDPOINT } from "../../constant/endpoint";
import type {
    IGroupConversation,
    IGroupConversationResponse,
} from "../../interface/conversation.interface";
import { useMutationHandler } from "../../services/mutation";
import useFetchData from "../../services/query";
import { decodeToken } from "../../utils/validateToken";


export default function ConversationPage() {
    const [selectedId, setSelectedId] = useState("");
    const [showSidebar, setShowSidebar] = useState(true);
    const user = decodeToken(localStorage.getItem(TOKEN_NAME) || "");
    const queryClient = useQueryClient();
    const CURRENT_USER_ID = user?.id || "";
    const { data: groupData } =
        useFetchData<IGroupConversationResponse>(
            ENDPOINT.group,
            ENDPOINT.group
        );

    const { data: conversationData } = useFetchData<any>(
        ENDPOINT.conversation,
        `${ENDPOINT.conversation}?userId=${selectedId}`
    )
    const [selectedConversation, setSelectedConversation] =
        useState<IGroupConversation | null>(null);
    const [inputMessage, setInputMessage] = useState("");

    const getConversationUser = (conv: IGroupConversation) => {

        console.log(conv, "conv")
        console.log(CURRENT_USER_ID, "CURRENT_USER_ID")
        const otherUser = conv?.participants?.find(
            (p) => p._id !== CURRENT_USER_ID
        );

        return {
            name: otherUser?.commonInfo.personalInfo?.fullName || "Unknown",
            avatar: otherUser?.identityInformation?.profileImage,
            id: otherUser?._id,
        };
    };

    const messageMutation = useMutationHandler(`${ENDPOINT.message}/${selectedId}`, "POST")
    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!inputMessage.trim()) return;
        try {
            const res: any = await messageMutation.mutateAsync({ message: inputMessage });
            if (res?.success) {
                queryClient.invalidateQueries({ queryKey: [ENDPOINT.conversation] });
                setInputMessage("");

            }
        } catch (error: any) {
            toast.error(error?.response?.data?.message || "Failed to send message");
        }
        setInputMessage("");
    };

    const handleSelectConversation = (conv: IGroupConversation, userId: string) => {
        setSelectedId(userId);
        setSelectedConversation(conv);
        setShowSidebar(false);
    };

    const handleBackToList = () => {
        setShowSidebar(true);
        setSelectedConversation(null);
        setSelectedId("");
    };

    return (
        <div className="flex h-screen bg-gray-50">
            {/* ================= SIDEBAR ================= */}
            <div className={`
                ${showSidebar ? 'flex' : 'hidden'}
                md:flex
                w-full md:w-80 lg:w-96
                bg-white border-r border-gray-200 flex-col
                absolute md:relative
                inset-0 md:inset-auto
                z-10 md:z-auto
            `}>
                <div className="p-4 border-b border-gray-300">
                    <h1 className="text-xl md:text-2xl font-bold text-gray-800">Messages</h1>
                </div>

                <div className="flex-1 overflow-y-auto">
                    {groupData?.groups?.map((conv) => {
                        const user = getConversationUser(conv);
                        const lastMessage =
                            conv.messages?.[conv.messages.length - 1]?.message ||
                            "No messages yet";

                        return (
                            <div
                                key={conv._id}
                                onClick={() => handleSelectConversation(conv, user.id || "")}
                                className={`p-3 md:p-4 cursor-pointer border-b border-gray-300 hover:bg-gray-50 transition-colors ${selectedConversation?._id === conv._id
                                    ? "bg-gray-100"
                                    : ""
                                    }`}
                            >
                                <div className="flex items-center space-x-3">
                                    <img
                                        src={
                                            user.avatar ||
                                            "https://www.gravatar.com/avatar/00000000000000000000000000000000?d=mp&f=y"
                                        }
                                        alt={user.name}
                                        className="w-10 h-10 md:w-12 md:h-12 rounded-full object-cover flex-shrink-0"
                                    />

                                    <div className="flex-1 min-w-0">
                                        <h3 className="font-semibold text-sm md:text-base text-gray-900 truncate">
                                            {user.name}
                                        </h3>
                                        <p className="text-xs md:text-sm text-gray-500 truncate">
                                            {lastMessage}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* ================= CHAT AREA ================= */}
            <div className={`
                ${!showSidebar ? 'flex' : 'hidden'}
                md:flex
                flex-1 flex-col
                w-full
            `}>
                {!selectedConversation ? (
                    <div className="flex-1 flex items-center justify-center text-gray-400 px-4 text-center">
                        <div>
                            <p className="text-sm md:text-base">Select a conversation to start messaging</p>
                            <button
                                onClick={() => setShowSidebar(true)}
                                className="md:hidden mt-4 px-4 py-2 bg-orange-500 text-white rounded-lg"
                            >
                                View Conversations
                            </button>
                        </div>
                    </div>
                ) : (
                    <>
                        {/* Chat Header */}
                        <div className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 md:py-4">
                            {(() => {
                                const user = getConversationUser(selectedConversation);
                                return (
                                    <div className="flex justify-between items-center">
                                        <div className="flex items-center space-x-3">
                                            {/* Back button for mobile */}
                                            <button
                                                onClick={handleBackToList}
                                                className="md:hidden p-2 hover:bg-gray-100 rounded-full"
                                            >
                                                <ArrowLeft className="w-5 h-5 text-gray-900" />
                                            </button>

                                            <img
                                                src={
                                                    user.avatar ||
                                                    "https://api.dicebear.com/7.x/avataaars/svg"
                                                }
                                                alt={user.name}
                                                className="w-8 h-8 md:w-10 md:h-10 object-cover rounded-full"
                                            />
                                            <h2 className="font-semibold text-sm md:text-base text-gray-900 truncate">
                                                {user.name}
                                            </h2>
                                        </div>
                                        <div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    queryClient.invalidateQueries({ queryKey: [ENDPOINT.conversation] });
                                                }}
                                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                                            >
                                                <RotateCcw className="w-4 h-4 md:w-5 md:h-5 text-gray-900" />
                                            </button>
                                        </div>
                                    </div>
                                );
                            })()}
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 md:space-y-4">
                            {
                                conversationData?.messages?.map((msg: any) => {
                                    const isMe = msg.senderId === CURRENT_USER_ID;
                                    return (
                                        <div
                                            key={msg._id}
                                            className={`flex ${isMe ? "justify-end" : "justify-start"
                                                }`}
                                        >
                                            <div
                                                className={`flex items-end space-x-2 max-w-[85%] sm:max-w-md md:max-w-lg ${isMe
                                                    ? "flex-row-reverse space-x-reverse"
                                                    : ""
                                                    }`}
                                            >
                                                <div
                                                    className={`px-3 py-2 md:px-4 md:py-2 rounded-2xl text-sm md:text-base break-words ${isMe
                                                        ? "bg-blue-500 text-white rounded-br-none"
                                                        : "bg-white shadow rounded-bl-none text-gray-900"
                                                        }`}
                                                >
                                                    {msg.message}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                        </div>

                        {/* Input */}
                        <div className="bg-white border-t border-gray-300 px-4 md:px-6 py-3 md:py-4 safe-area-bottom">
                            <form
                                onSubmit={handleSendMessage}
                                className="flex items-center space-x-2"
                            >
                                <input
                                    value={inputMessage}
                                    onChange={(e) =>
                                        setInputMessage(e.target.value)
                                    }
                                    className="flex-1 px-3 py-2 md:px-4 md:py-2 text-sm md:text-base bg-gray-100 rounded-full outline-none focus:ring-2 focus:ring-orange-500"
                                    placeholder="Type a message..."
                                />
                                <button
                                    type="submit"
                                    disabled={!inputMessage.trim()}
                                    className="p-2 md:p-2 bg-orange-500 rounded-full disabled:opacity-50 disabled:cursor-not-allowed hover:bg-orange-600 transition-colors flex-shrink-0"
                                >
                                    <Send className="w-4 h-4 md:w-5 md:h-5 text-white" />
                                </button>
                            </form>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}