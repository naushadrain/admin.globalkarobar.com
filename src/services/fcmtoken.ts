import apiClient from "./request";

export const saveFcmToken = async (token: string, userId: string) => {
  return apiClient.patch(`/user/${userId}`, {
    fcmToken: token
  });
};
