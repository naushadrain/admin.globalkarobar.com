import { ENDPOINT } from "../../constant/endpoint";
import type { IBank } from "../../interface/bank.interface";
import apiClient from "../../services/request";

// Only one bank can be active: deactivate every active bank except `activeId`.
// Fetches all banks (not just the current table page) to find the other active ones.
export const deactivateOtherBanks = async (activeId: string) => {
    const res = await apiClient.get(ENDPOINT.bank, { params: { page: 1, limit: 1000 } });
    const banks: IBank[] = res.data?.data?.banks || [];
    await Promise.all(
        banks
            .filter(bank => bank.isActive && bank._id !== activeId)
            .map(bank => apiClient.patch(`${ENDPOINT.bank}/${bank._id}`, { isActive: false }))
    );
};
