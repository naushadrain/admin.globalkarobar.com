import { OnDeleteIcon, OnEditIcon, OnPrintIcon, OnShowIcon } from "../assets/Icon";
import { Tooltip } from "./Tooltip";



interface IProps {
    onShow?: () => void;
    onEdit?: () => void;
    onDelete?: () => void;
    onPrint?: () => void;
}

export function TableAction({
    onShow,
    onEdit,
    onDelete,
    onPrint,
}: IProps) {
    return (
        <div className="flex items-center  w-full gap-4" >
            {
                onShow && (

                    <Tooltip label="Show Details">
                        <div className="cursor-pointer " onClick={onShow} >
                            <div className="p-1   rounded-full" >
                                <OnShowIcon />
                            </div>

                        </div>
                    </Tooltip>
                )}
            {onEdit && (
                <Tooltip label="Edit">
                    <div className="cursor-pointer " onClick={onEdit}>
                        <div className="p-1  rounded-full"  >
                            <OnEditIcon />
                        </div>

                    </div>
                </Tooltip>
            )}
            {onDelete && (
                <Tooltip label="Delete">
                    <div className="cursor-pointer " onClick={onDelete}>
                        <div className="p-1  rounded-full" >
                            <OnDeleteIcon />
                        </div>
                    </div>
                </Tooltip>
            )}
            {
                onPrint && (
                    <Tooltip label="Print">
                        <div className="cursor-pointer " onClick={onPrint}>
                            <div className="p-1  rounded-full" >
                                <OnPrintIcon />
                            </div>
                        </div>
                    </Tooltip>
                )
            }
        </div>
    )
}

