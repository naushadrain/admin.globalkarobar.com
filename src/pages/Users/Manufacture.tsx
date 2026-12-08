


import { USER_ROLE } from "../../constant/constant";
import CommonPageIndex from "./CommonUserPage";



export default function ManufacturerPageIndex() {
    return (
        <CommonPageIndex
            role={USER_ROLE.MANUFACTURER}
            title="Manufacturer"
        />
    )
}