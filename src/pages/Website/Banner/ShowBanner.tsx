import Modal from "../../../components/Modal";
import type { IBaseProps } from "../../../interface/global.interface";
import type { IAboutUs } from "../../../interface/website.interface";



interface IProps extends IBaseProps {
    data?: IAboutUs | null;
}


export const ShowBanner = ({ data, open, setOpen, title }: IProps) => {
    if (!data) return null;
    return (
        <Modal
            isOpen={open}
            onClose={() => setOpen(false)}
            title={title}
            size="xl"
        >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                    <img src={data?.imageUrl} alt={data?.title} className="w-full h-full object-cover" />
                </div>
                <div>
                    <h1 className="text-2xl font-semibold">{data?.title}</h1>
                    <span className="text-sm">{data?.content}</span>
                </div>
            </div>
        </Modal>
    )
};