"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const url_1 = require("url");
const __filename = (0, url_1.fileURLToPath)(import.meta.url);
const __dirname = path_1.default.dirname(__filename);
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
const UserSchema = new mongoose_1.default.Schema({
    email: String,
    password: { type: String, required: true },
    role: String,
    profile: {
        firstName: String,
        lastName: String,
    },
    status: String,
});
const User = mongoose_1.default.model('User', UserSchema);
async function seedAdmin() {
    try {
        const mongoUri = process.env.MONGODB_URI || 'mongodb+srv://pritamperson_db_user:vDOMNj7B0OCzlSta@ac-skcldwn.gh4gwki.mongodb.net/POS?retryWrites=true&w=majority';
        console.log('Connecting to MongoDB...');
        await mongoose_1.default.connect(mongoUri);
        console.log('Connected.');
        const email = 'admin@bizhub.com';
        const password = 'adminpassword123';
        const existingAdmin = await User.findOne({ email });
        if (existingAdmin) {
            console.log('Admin user already exists.');
            process.exit(0);
        }
        const salt = await bcryptjs_1.default.genSalt(12);
        const hashedPassword = await bcryptjs_1.default.hash(password, salt);
        await User.create({
            email,
            password: hashedPassword,
            role: 'super_admin',
            profile: {
                firstName: 'Master',
                lastName: 'Admin',
            },
            status: 'active',
        });
        console.log('-----------------------------------');
        console.log('Super Admin Created Successfully!');
        console.log(`Email: ${email}`);
        console.log(`Password: ${password}`);
        console.log('-----------------------------------');
        process.exit(0);
    }
    catch (error) {
        console.error('Error seeding admin:', error);
        process.exit(1);
    }
}
seedAdmin();
//# sourceMappingURL=seedAdmin.js.map