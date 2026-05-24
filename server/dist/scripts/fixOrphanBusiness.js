"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const url_1 = require("url");
const __filename = (0, url_1.fileURLToPath)(import.meta.url);
const __dirname = path_1.default.dirname(__filename);
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
async function fixUser() {
    try {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri)
            throw new Error('MONGODB_URI not found');
        await mongoose_1.default.connect(mongoUri);
        console.log('Connected.');
        const userId = '6a06c45a3241b2f95311a682';
        const business = await mongoose_1.default.connection.db.collection('businesses').findOne({ owner: new mongoose_1.default.Types.ObjectId(userId) });
        if (business) {
            const result = await mongoose_1.default.connection.db.collection('users').updateOne({ _id: new mongoose_1.default.Types.ObjectId(userId) }, { $set: { businessId: business._id, role: 'owner' } });
            console.log('User updated:', result);
        }
        else {
            console.log('No business found for user.');
        }
        process.exit(0);
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
}
fixUser();
//# sourceMappingURL=fixOrphanBusiness.js.map