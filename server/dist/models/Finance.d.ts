import mongoose from 'mongoose';
export declare const EMIRecord: mongoose.Model<{
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    status: "active" | "completed" | "overdue";
    startDate: NativeDate;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    note: string;
    title: string;
    paidAmount: number;
    totalAmount: number;
    installmentAmount: number;
    totalInstallments: number;
    paidInstallments: number;
    frequency: "weekly" | "monthly" | "quarterly";
    borrowerName: string;
    borrowerPhone: string;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
    nextDueDate?: NativeDate | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export declare const DueRecord: mongoose.Model<{
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    status: "pending" | "paid" | "partial" | "overdue";
    description: string;
    payments: mongoose.Types.DocumentArray<{
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }> & {
        date: NativeDate;
        amount: number;
        note?: string | null | undefined;
    }>;
    paidAmount: number;
    totalAmount: number;
    personName: string;
    personPhone: string;
    personType: "customer" | "other" | "employee" | "supplier";
    dueDate: NativeDate;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
export declare const Association: mongoose.Model<{
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {}, {}, mongoose.Document<unknown, {}, {
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, {}, {
    timestamps: true;
}> & {
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}, mongoose.Schema<any, mongoose.Model<any, any, any, any, any, any>, {}, {}, {}, {}, {
    timestamps: true;
}, {
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps, mongoose.Document<unknown, {}, mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps>, {}, mongoose.MergeType<mongoose.DefaultSchemaOptions, {
    timestamps: true;
}>> & mongoose.FlatRecord<{
    businessId: mongoose.Types.ObjectId;
    name: string;
    description: string;
    transactions: mongoose.Types.DocumentArray<{
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }> & {
        type: "credit" | "debit";
        date: NativeDate;
        description: string;
        amount: number;
        member?: string | null | undefined;
    }>;
    monthlyContribution: number;
    totalFund: number;
    memberCount: number;
    members: mongoose.Types.DocumentArray<{
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }, mongoose.Types.Subdocument<mongoose.mongo.BSON.ObjectId, any, {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }> & {
        phone: string;
        name: string;
        paidAmount: number;
        shareAmount: number;
        joinDate: NativeDate;
    }>;
    createdBy?: mongoose.Types.ObjectId | null | undefined;
} & mongoose.DefaultTimestampProps> & {
    _id: mongoose.Types.ObjectId;
} & {
    __v: number;
}>>;
//# sourceMappingURL=Finance.d.ts.map