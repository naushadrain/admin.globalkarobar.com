import Modal from "../../components/Modal";
import type { ICategory } from "../../interface/category.interface";
import type { IBaseProps } from "../../interface/global.interface";


interface IProps extends IBaseProps {
    data: ICategory | null
}

export default function ShowCategories({ data, open, setOpen, title }: IProps) {
    return (
        <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title={title}
            size="xl"
        >
            <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                    <div className="col-span-1">
                        <img src={data?.logo} alt={data?.name} className="w-full h-full object-cover" />
                    </div>
                    <div className="col-span-1">
                        <h1 className="text-2xl font-semibold">{data?.name}</h1>
                        <span className="text-sm">{data?.details}</span>
                    </div>
                </div>
            </div>
        </Modal>
    )
}