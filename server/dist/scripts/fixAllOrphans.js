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
async function fixAllOrphans() {
    try {
        await mongoose_1.default.connect(process.env.MONGODB_URI);
        console.log('Connected.');
        const users = await mongoose_1.default.connection.db.collection('users').find({ role: 'owner', businessId: { $exists: false } }).toArray();
        console.log(`Found ${users.length} owners without businessId.`);
        for (const user of users) {
            const business = await mongoose_1.default.connection.db.collection('businesses').findOne({ owner: user._id });
            if (business) {
                const branch = await mongoose_1.default.connection.db.collection('branches').findOne({ businessId: business._id });
                const result = await mongoose_1.default.connection.db.collection('users').updateOne({ _id: user._id }, { $set: { businessId: business._id, branchId: branch ? branch._id : null, permissions: ['*'] } });
                console.log(`Fixed user ${user.email}:`, result.modifiedCount);
            }
            else {
                console.log(`User ${user.email} has no business doc yet.`);
            }
        }
        process.exit(0);
    }
    catch (error) {
        console.error(error);
        process.exit(1);
    }
}
fixAllOrphans();
//# sourceMappingURL=fixAllOrphans.js.map