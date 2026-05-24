export declare const config: {
    port: string | number;
    nodeEnv: string;
    mongodb: {
        uri: string;
        options: {
            maxPoolSize: number;
            serverSelectionTimeoutMS: number;
            socketTimeoutMS: number;
        };
    };
    jwt: {
        accessSecret: string;
        refreshSecret: string;
        accessExpiry: string;
        refreshExpiry: string;
    };
    cloudinary: {
        cloudName: string;
        apiKey: string;
        apiSecret: string;
    };
    sslCommerz: {
        storeId: string;
        storePassword: string;
        isLive: boolean;
    };
    bKash: {
        appKey: string;
        appSecret: string;
        username: string;
        password: string;
        isLive: boolean;
    };
    nagad: {
        merchantId: string;
        merchantKey: string;
        isLive: boolean;
    };
    frontendUrl: string;
    rateLimit: {
        windowMs: number;
        maxRequests: number;
        authMaxRequests: number;
    };
    otp: {
        expiry: number;
        length: number;
    };
    pagination: {
        defaultLimit: number;
        maxLimit: number;
    };
};
export default config;
//# sourceMappingURL=index.d.ts.map