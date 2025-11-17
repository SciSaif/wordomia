import { otherApi } from "@/redux/features/apis/otherApi";
import { store } from "@/redux/store";

/**
 * Upload files to Cloudflare R2 storage
 * @param files - Array of files to upload
 * @returns Promise with array of public URLs for the uploaded files
 */
const uploadFiles = async (files: File[]): Promise<string[]> => {
    const filenames = files.map((file) => file.name);

    // Get signed URLs from backend using RTK Query
    const response = await store
        .dispatch(
            otherApi.endpoints.getSignedUrls.initiate({
                file_count: files.length,
                filenames,
            })
        )
        .unwrap();

    const urls = response.data;
    const putUrls = urls.map((url: any) => url.putUrl);

    // Upload files to Cloudflare
    await uploadToCloudflare(putUrls, files);

    // Return public URLs
    return urls.map((url: any) => url.getUrl);
};

const uploadToCloudflare = async (
    urls: string[],
    files: File[]
): Promise<void> => {
    const promises = urls.map((url, index) =>
        fetch(url, {
            method: "PUT",
            body: files[index],
            headers: {
                "Content-Type": files[index].type,
            },
        })
    );
    await Promise.all(promises);
};

export default uploadFiles;
