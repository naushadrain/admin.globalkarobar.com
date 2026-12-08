import { USER_ROLE } from "../../constant/constant";
import CommonPageIndex from "./CommonUserPage";



export default function AdminPageIndex() {
    return (
        <CommonPageIndex
            role={USER_ROLE.ADMIN}
            title="Admin"
        />
    )
}