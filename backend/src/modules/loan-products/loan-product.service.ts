import LoanProduct, {
    LoanProductCreationAttributes,
} from "./loan-product.model";
import { ApiError } from "../../shared/utils/ApiError";

export class LoanProductService {
    // Create loan product
    async createLoanProduct(productData: LoanProductCreationAttributes) {
        // Check if product name already exists
        const existingProduct = await LoanProduct.findOne({
            where: { name: productData.name },
        });

        if (existingProduct) {
            throw ApiError.conflict(
                "A loan product with this name already exists"
            );
        }

        const product = await LoanProduct.create(productData);
        return product;
    }

    // Get all loan products
    async getAllLoanProducts(activeOnly = false) {
        const where: any = {};

        if (activeOnly) {
            where.isActive = true;
        }

        const products = await LoanProduct.findAll({
            where,
            order: [["createdAt", "DESC"]],
        });

        return products;
    }

    // Get loan product by ID
    async getLoanProductById(id: string) {
        const product = await LoanProduct.findByPk(id);

        if (!product) {
            throw ApiError.notFound("Loan product not found");
        }

        return product;
    }

    // Update loan product
    async updateLoanProduct(
        id: string,
        updates: Partial<LoanProductCreationAttributes>
    ) {
        const product = await this.getLoanProductById(id);

        // If updating name, check for duplicates
        if (updates.name && updates.name !== product.name) {
            const existingProduct = await LoanProduct.findOne({
                where: { name: updates.name },
            });

            if (existingProduct) {
                throw ApiError.conflict(
                    "A loan product with this name already exists"
                );
            }
        }

        await product.update(updates);
        return product;
    }

    // Delete loan product (soft delete by marking inactive)
    async deleteLoanProduct(id: string) {
        const product = await this.getLoanProductById(id);
        await product.update({ isActive: false });
        return { message: "Loan product deactivated successfully" };
    }

    // Validate loan amount against product
    async validateLoanAmount(
        productId: string,
        amount: number,
        tenure: number
    ): Promise<boolean> {
        const product = await this.getLoanProductById(productId);

        if (!product.isActive) {
            throw ApiError.badRequest("This loan product is not active");
        }

        if (amount < product.minAmount || amount > product.maxAmount) {
            throw ApiError.badRequest(
                `Loan amount must be between ${product.minAmount} and ${product.maxAmount}`
            );
        }

        if (tenure < product.tenureMin || tenure > product.tenureMax) {
            throw ApiError.badRequest(
                `Loan tenure must be between ${product.tenureMin} and ${product.tenureMax} months`
            );
        }

        return true;
    }
}

export default new LoanProductService();
