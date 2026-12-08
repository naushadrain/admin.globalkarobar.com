

import { USER_ROLE } from "../../constant/constant";
import CommonPageIndex from "./CommonUserPage";



export default function RetailPageIndex() {
    return (
        <CommonPageIndex
            role={USER_ROLE.RETAILER}
            title="Retailer"
        />
    )
}
