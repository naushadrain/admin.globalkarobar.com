import Modal from "../../components/Modal";
import type { IBaseProps } from "../../interface/global.interface";
import type { IProduct } from "../../interface/product.interface";

interface IProps extends IBaseProps {
  data?: IProduct | null;
}

export const ProductShow = ({ data, open, setOpen, title }: IProps) => {
  if (!data) return null;

  return (
    <Modal
      isOpen={open}
      onClose={() => setOpen(false)}
      title={title}
      size="xl"
      className="max-w-4xl"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LEFT: Images */}
        <div>
          {data.images?.length ? (
            <div className="space-y-4">
              {data.images.map((img, index) => (
                <div
                  key={index}
                  className="border border-gray-300 rounded-lg overflow-hidden"
                >
                  <img
                    src={img.image}
                    alt={img.code}
                    className="w-full h-48 object-cover"
                  />
                  
                  {/* Color Code & Available Sizes */}
                  <div className="p-3 bg-gray-50 space-y-2">
                    {img.code && (
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-medium text-gray-600">Color:</span>
                        <div
                          className="w-5 h-5 rounded border border-gray-300"
                          style={{ backgroundColor: img.code }}
                        />
                        <span className="text-xs text-gray-700">{img.code}</span>
                      </div>
                    )}
                    
                    {img.sizesAvailable && img.sizesAvailable.length > 0 && (
                      <div>
                        <span className="text-xs font-medium text-gray-600 block mb-1">
                          Available Sizes:
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {img.sizesAvailable.map((size, sizeIndex) => (
                            <span
                              key={sizeIndex}
                              className="inline-block px-2 py-1 bg-white border border-gray-300 rounded text-xs"
                            >
                              {size}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="h-40 flex items-center justify-center border border-gray-300 rounded-lg text-gray-400">
              No Images Available
            </div>
          )}
        </div>

        {/* RIGHT: Basic Info */}
        <div className="space-y-3">
          <div>
            <h2 className="text-xl font-semibold">{data.productName}</h2>
            {data.differenciator && (
              <span className="inline-block mt-2 px-3 py-1 bg-[#f85606] text-white text-xs rounded-full">
                {data.differenciator}
              </span>
            )}
          </div>

          <div className="text-sm text-gray-600 space-y-1">
            <p>
              <span className="font-medium">Product Code:</span>{" "}
              {data.productCode}
            </p>
            {data.barcode && (
              <p>
                <span className="font-medium">Barcode:</span> {data.barcode}
              </p>
            )}
            <p>
              <span className="font-medium">Brand:</span>{" "}
              {data.brand?.name}
            </p>
            <p>
              <span className="font-medium">Category:</span>{" "}
              {data.category?.name}
            </p>
            <p>
              <span className="font-medium">Stock Count:</span>{" "}
              {data.stockCount}
            </p>
          </div>

          {/* Pricing & Stats */}
          <div className="grid grid-cols-2 gap-4 pt-3">
            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">MRP</p>
              <p className="text-lg font-semibold">
                Rs. {data.mrpRate.toLocaleString()}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Minimum Order</p>
              <p className="text-lg font-semibold">
                {data.minimumOrderQuantity}
              </p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Total Sold</p>
              <p className="text-lg font-semibold">{data.totalSold}</p>
            </div>

            <div className="bg-gray-50 p-3 rounded-lg">
              <p className="text-xs text-gray-500">Visits</p>
              <p className="text-lg font-semibold">
                {data.visitCount ?? 0}
              </p>
            </div>
          </div>

          {/* All Available Sizes Summary */}
          {data.images?.some(img => img.sizesAvailable?.length > 0) && (
            <div className="pt-3 border-t border-gray-300">
              <h4 className="text-sm font-semibold mb-2">All Available Sizes</h4>
              <div className="flex flex-wrap gap-2">
                {Array.from(
                  new Set(
                    data.images
                      .flatMap(img => img.sizesAvailable || [])
                  )
                ).map((size, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-50 text-blue-700 text-xs font-medium rounded-full"
                  >
                    {size}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Description */}
      {data.details && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-2">Product Details</h3>
          <p className="text-sm text-gray-700 whitespace-pre-line">
            {data.details}
          </p>
        </div>
      )}

      {/* Specifications */}
      {data.specifications?.length > 0 && (
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Specifications</h3>

          <div className="overflow-x-auto border border-gray-300 rounded-lg">
            <table className="w-full text-sm">
              <thead className="bg-gray-100">
                <tr>
                  <th className="text-left px-4 py-2">Key</th>
                  <th className="text-left px-4 py-2">Value</th>
                  <th className="text-left px-4 py-2">Unit</th>
                </tr>
              </thead>
              <tbody>
                {data.specifications.map((spec, index) => (
                  <tr
                    key={index}
                    className="border-t border-gray-300 hover:bg-gray-50"
                  >
                    <td className="px-4 py-2 font-medium">
                      {spec.key}
                    </td>
                    <td className="px-4 py-2">{spec.value}</td>
                    <td className="px-4 py-2">{spec.unit}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </Modal>
  );
};