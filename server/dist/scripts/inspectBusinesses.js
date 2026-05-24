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
async function inspectDB() {
    try {
        await mongoose_1.default.connect(process.env.MONGODB_URI);
        const businesses = await mongoose_1.default.connection.db.collection('businesses').find({}).toArray();
        console.log('--- ALL BUSINESSES ---');
        console.log(JSON.stringify(businesses.map(b => ({
            _id: b._id,
            name: b.name,
            slug: b.slug,
            email: b.contact?.email,
            phone: b.contact?.phone,
            owner: b.owner
        })), null, 2));
        process.exit(0);
    }
    catch (err) {
        console.error(err);
        process.exit(1);
    }
}
inspectDB();
//# sourceMappingURL=inspectBusinesses.js.map