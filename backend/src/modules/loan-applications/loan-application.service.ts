import LoanApplication, {
    LoanApplicationCreationAttributes,
} from "./loan-application.model";
import Borrower from "../borrowers/borrower.model";
import LoanProduct from "../loan-products/loan-product.model";
import User from "../auth/user.model";
import loanProductService from "../loan-products/loan-product.service";
import { ApiError } from "../../shared/utils/ApiError";
import {
    LoanApplicationStatus,
    BorrowerStatus,
} from "../../shared/constants/status";
import { Op } from "sequelize";

export class LoanApplicationService {
    // Create loan application
    async createApplication(
        applicationData: LoanApplicationCreationAttributes
    ) {
        // Verify borrower exists and is active
        const borrower = await Borrower.findByPk(applicationData.borrowerId);
        if (!borrower) {
            throw ApiError.notFound("Borrower not found");
        }

        if (borrower.status === BorrowerStatus.BLACKLISTED) {
            throw ApiError.forbidden("This borrower is blacklisted");
        }

        // Validate loan product and amount
        await loanProductService.validateLoanAmount(
            applicationData.loanProductId,
            applicationData.requestedAmount,
            applicationData.tenure
        );

        // Check for pending applications
        const pendingApplication = await LoanApplication.findOne({
            where: {
                borrowerId: applicationData.borrowerId,
                status: {
                    [Op.in]: [
                        LoanApplicationStatus.DRAFT,
                        LoanApplicationStatus.SUBMITTED,
                    ],
                },
            },
        });

        if (pendingApplication) {
            throw ApiError.conflict(
                "Borrower already has a pending application"
            );
        }

        const application = await LoanApplication.create(applicationData);
        return this.getApplicationWithDetails(application.id);
    }

    // Submit application for review
    async submitApplication(applicationId: string) {
        const application = await LoanApplication.findByPk(applicationId);
        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        if (application.status !== LoanApplicationStatus.DRAFT) {
            throw ApiError.badRequest(
                "Only draft applications can be submitted"
            );
        }

        await application.update({ status: LoanApplicationStatus.SUBMITTED });
        return this.getApplicationWithDetails(application.id);
    }

    // Review application (approve/reject)
    async reviewApplication(
        applicationId: string,
        action: "approve" | "reject",
        reviewerId: string,
        notes?: string
    ) {
        const application = await LoanApplication.findByPk(applicationId);
        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        if (application.status !== LoanApplicationStatus.SUBMITTED) {
            throw ApiError.badRequest(
                "Only submitted applications can be reviewed"
            );
        }

        const newStatus =
            action === "approve"
                ? LoanApplicationStatus.APPROVED
                : LoanApplicationStatus.REJECTED;

        await application.update({
            status: newStatus,
            reviewedBy: reviewerId,
            reviewNotes: notes,
            reviewedAt: new Date(),
        });

        return this.getApplicationWithDetails(application.id);
    }

    // Get all applications with filters
    async getAllApplications(
        page = 1,
        limit = 20,
        status?: LoanApplicationStatus,
        borrowerId?: string
    ) {
        const offset = (page - 1) * limit;
        const where: any = {};

        if (status) {
            where.status = status;
        }

        if (borrowerId) {
            where.borrowerId = borrowerId;
        }

        const { rows: applications, count: total } =
            await LoanApplication.findAndCountAll({
                where,
                include: [
                    {
                        model: Borrower,
                        as: "borrower",
                        attributes: [
                            "id",
                            "firstName",
                            "lastName",
                            "email",
                            "phone",
                            "nationalId",
                            "riskScore",
                        ],
                    },
                    {
                        model: LoanProduct,
                        as: "loanProduct",
                        attributes: [
                            "id",
                            "name",
                            "interestRate",
                            "interestType",
                        ],
                    },
                    {
                        model: User,
                        as: "reviewer",
                        attributes: ["id", "firstName", "lastName", "email"],
                    },
                ],
                limit,
                offset,
                order: [["createdAt", "DESC"]],
            });

        return {
            applications,
            pagination: {
                total,
                page,
                pages: Math.ceil(total / limit),
                limit,
            },
        };
    }

    // Get application by ID with details
    async getApplicationById(id: string) {
        return this.getApplicationWithDetails(id);
    }

    // Get application statistics
    async getApplicationStats() {
        const total = await LoanApplication.count();
        const draft = await LoanApplication.count({
            where: { status: LoanApplicationStatus.DRAFT },
        });
        const submitted = await LoanApplication.count({
            where: { status: LoanApplicationStatus.SUBMITTED },
        });
        const approved = await LoanApplication.count({
            where: { status: LoanApplicationStatus.APPROVED },
        });
        const rejected = await LoanApplication.count({
            where: { status: LoanApplicationStatus.REJECTED },
        });

        return {
            total,
            draft,
            submitted,
            approved,
            rejected,
            approvalRate:
                total > 0
                    ? ((approved / (approved + rejected)) * 100).toFixed(2)
                    : 0,
        };
    }

    // Helper method to get application with related data
    private async getApplicationWithDetails(id: string) {
        const application = await LoanApplication.findByPk(id, {
            include: [
                {
                    model: Borrower,
                    as: "borrower",
                    attributes: [
                        "id",
                        "firstName",
                        "lastName",
                        "email",
                        "phone",
                        "nationalId",
                        "riskScore",
                    ],
                },
                {
                    model: LoanProduct,
                    as: "loanProduct",
                },
                {
                    model: User,
                    as: "reviewer",
                    attributes: ["id", "firstName", "lastName", "email"],
                },
            ],
        });

        if (!application) {
            throw ApiError.notFound("Application not found");
        }

        return application;
    }
}

export default new LoanApplicationService();
