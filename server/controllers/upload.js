import crypto from 'crypto';

// POST /posts/upload  { image: <base64 data URL> }
// If Cloudinary env vars are configured the image is stored there and its URL
// is returned; otherwise the base64 is echoed back so the app still works
// (base64 fallback). This keeps a single client code path.
export const uploadImage = async (req, res) => {
    const { image } = req.body;
    if (!image) return res.status(400).json({ msg: 'No image provided' });

    const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
    const configured = CLOUDINARY_CLOUD_NAME && CLOUDINARY_API_KEY && CLOUDINARY_API_SECRET;

    if (!configured) {
        // Fallback: no object storage configured, keep using the data URL.
        return res.status(200).json({ url: image, storage: 'inline' });
    }

    try {
        const timestamp = Math.round(Date.now() / 1000);
        const folder = 'chronicle';
        // Cloudinary signature: sha1 of sorted params (excluding file/api_key/signature) + api_secret
        const toSign = `folder=${folder}&timestamp=${timestamp}`;
        const signature = crypto.createHash('sha1').update(toSign + CLOUDINARY_API_SECRET).digest('hex');

        const form = new URLSearchParams();
        form.append('file', image);
        form.append('api_key', CLOUDINARY_API_KEY);
        form.append('timestamp', String(timestamp));
        form.append('folder', folder);
        form.append('signature', signature);

        const resp = await fetch(`https://api.cloudinary.com/v1_1/${CLOUDINARY_CLOUD_NAME}/image/upload`, {
            method: 'POST',
            body: form,
        });
        const data = await resp.json();
        if (!resp.ok) throw new Error(data?.error?.message || 'Cloudinary upload failed');

        return res.status(200).json({ url: data.secure_url, storage: 'cloudinary' });
    } catch (error) {
        // On any failure, degrade gracefully to the inline image.
        return res.status(200).json({ url: image, storage: 'inline', warning: error.message });
    }
};
