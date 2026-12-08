

import { USER_ROLE } from "../../constant/constant";
import CommonPageIndex from "./CommonUserPage";



export default function WholeSalerPageIndex() {
    return (
        <CommonPageIndex
            role={USER_ROLE.WHOLESALER}
            title="Wholesaler"
        />
    )
}