

export const FileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file); // <-- base64
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = error => reject(error);
  });
};

export const  CompressImageToMaxSize = (
  file: File,
  maxSizeKB = 900,
  maxWidth = 1024,
  maxHeight = 1024
): Promise<File> => {
  return new Promise((resolve, reject) => {
    const img = new Image()
    const reader = new FileReader()

    reader.onload = e => {
      img.src = e.target?.result as string
    }

    reader.onerror = reject
    reader.readAsDataURL(file)

    img.onload = async () => {
      let { width, height } = img

      // Maintain aspect ratio
      if (width > maxWidth || height > maxHeight) {
        const ratio = Math.min(maxWidth / width, maxHeight / height)
        width = Math.round(width * ratio)
        height = Math.round(height * ratio)
      }

      const canvas = document.createElement("canvas")
      canvas.width = width
      canvas.height = height

      const ctx = canvas.getContext("2d")!
      ctx.drawImage(img, 0, 0, width, height)

      let quality = 0.8
      const minQuality = 0.3
      let compressedFile: File | null = null

      while (quality >= minQuality) {
        const blob: Blob | null = await new Promise(resolve =>
          canvas.toBlob(resolve, "image/webp", quality)
        )

        if (!blob) return reject("Compression failed")

        if (blob.size <= maxSizeKB * 1024) {
          compressedFile = new File([blob], file.name, {
            type: "image/jpeg",
            lastModified: Date.now()
          })
          break
        }

        quality -= 0.1
      }

      if (!compressedFile) {
        reject("Unable to compress image below 900KB")
      } else {
        resolve(compressedFile)
      }
    }

    img.onerror = reject
  })
}
