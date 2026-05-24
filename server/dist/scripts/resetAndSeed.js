"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const mongoose_1 = __importDefault(require("mongoose"));
const dotenv_1 = __importDefault(require("dotenv"));
const path_1 = __importDefault(require("path"));
const url_1 = require("url");
const index_js_1 = require("../models/index.js");
const __filename = (0, url_1.fileURLToPath)(import.meta.url);
const __dirname = path_1.default.dirname(__filename);
dotenv_1.default.config({ path: path_1.default.join(__dirname, '../../.env') });
async function resetDB() {
    try {
        const mongoUri = process.env.MONGODB_URI;
        if (!mongoUri)
            throw new Error('MONGODB_URI not found in .env');
        console.log('Connecting to MongoDB...');
        await mongoose_1.default.connect(mongoUri);
        console.log('Connected.');
        // 1. Clear Database
        console.log('Clearing database...');
        const collections = await mongoose_1.default.connection.db.listCollections().toArray();
        for (const col of collections) {
            await mongoose_1.default.connection.db.dropCollection(col.name);
            console.log(`Dropped collection: ${col.name}`);
        }
        // 2. Create Super Admin
        console.log('Seeding Super Admin...');
        const superAdmin = await index_js_1.User.create({
            email: 'admin@bizhub.com',
            password: 'adminpassword123',
            role: 'super_admin',
            profile: {
                firstName: 'Master',
                lastName: 'Admin',
            },
            status: 'active',
            permissions: ['*'],
        });
        console.log('Super Admin Created.');
        // 3. Create Default Business
        console.log('Seeding Default Business...');
        const business = await index_js_1.Business.create({
            name: 'BizHub Demo Corp',
            type: 'retail',
            owner: superAdmin._id,
            contact: {
                email: 'info@democorp.com',
                phone: '0123456789',
                address: 'Dhaka, Bangladesh',
            },
            settings: {
                currency: 'BDT',
                timezone: 'Asia/Dhaka',
                language: 'en',
            },
            status: 'active',
        });
        // 4. Create Default Branch
        const branch = await index_js_1.Branch.create({
            businessId: business._id,
            name: 'Main Branch',
            code: 'MB-001',
            contact: {
                phone: '0123456789',
                address: 'Dhaka, Bangladesh',
            },
            isMain: true,
            status: 'active',
        });
        // 5. Update Super Admin with Business (Optional, but helps for testing)
        superAdmin.businessId = business._id;
        superAdmin.branchId = branch._id;
        await superAdmin.save();
        // 6. Create Default Warehouse
        await index_js_1.Warehouse.create({
            businessId: business._id,
            branchId: branch._id,
            name: 'Main Warehouse',
            code: 'WH-001',
            address: 'Dhaka, Bangladesh',
        });
        // 7. Seed Default Categories
        console.log('Seeding Categories...');
        const categories = [
            { name: { en: 'Electronics', bn: 'ইলেকট্রনিক্স' }, slug: 'electronics', businessId: business._id },
            { name: { en: 'Groceries', bn: 'মুদিখানা' }, slug: 'groceries', businessId: business._id },
            { name: { en: 'Fashion', bn: 'ফ্যাশন' }, slug: 'fashion', businessId: business._id },
        ];
        await index_js_1.Category.insertMany(categories);
        // 8. Seed Chart of Accounts
        console.log('Seeding Chart of Accounts...');
        const accounts = [
            { businessId: business._id, name: 'Cash', code: '1001', type: 'asset', currentBalance: 100000 },
            { businessId: business._id, name: 'Bank Account', code: '1002', type: 'asset', currentBalance: 500000, isBank: true },
            { businessId: business._id, name: 'Sales Revenue', code: '4001', type: 'income', currentBalance: 0 },
            { businessId: business._id, name: 'Inventory Expense', code: '5001', type: 'expense', currentBalance: 0 },
        ];
        await index_js_1.Account.insertMany(accounts);
        console.log('-----------------------------------');
        console.log('Database Reset and Seeded Successfully!');
        console.log('Super Admin: admin@bizhub.com / adminpassword123');
        console.log('Default Business: BizHub Demo Corp');
        console.log('-----------------------------------');
        process.exit(0);
    }
    catch (error) {
        console.error('Error resetting database:', error);
        process.exit(1);
    }
}
resetDB();
//# sourceMappingURL=resetAndSeed.js.map