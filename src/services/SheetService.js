
export const logResultToSheet = async (url, data) => {
    if (!url) {
        console.warn('No Google Sheet URL configured.');
        return;
    }

    try {
        // GAS often requires no-cors mode, but that makes response opaque.
        // We just fire and forget or hope for best.
        // Usually GAS set to "Anyone" and returns JSONP or JSON with CORS headers.

        // We construct a query string for GET request to avoid CORS preflight issues commonly found with POST
        const params = new URLSearchParams({
            action: 'log',
            customerId: data.customerId,
            orderNumber: data.orderNumber,
            prizeId: data.prizeId || (data.prize && data.prize.id),
            prizeName: data.prizeName || (data.prize && data.prize.name),
            campaignName: data.campaignName, // Added to query params
            timestamp: new Date().toISOString()
        });

        const fullUrl = `${url}?${params.toString()}`;

        // Debug Alert
        // alert(`Testing Sheet Log:\nURL: ${url}\nParams: ${params.toString()}`);

        // Use no-cors to permit the request even if GAS doesn't send CORS headers
        await fetch(fullUrl, {
            method: 'GET',
            mode: 'no-cors'
        });

        console.log('Sent to sheet:', data);
        console.log('Full URL:', fullUrl);
    } catch (error) {
        console.error('Failed to log to sheet:', error);
    }
};
