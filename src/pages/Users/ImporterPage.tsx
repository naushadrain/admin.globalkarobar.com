


import { USER_ROLE } from "../../constant/constant";
import CommonPageIndex from "./CommonUserPage";



export default function ImporterPageIndex() {
    return (
        <CommonPageIndex
            role={USER_ROLE.IMPORTER}
            title="Importer"
        />
    )
}