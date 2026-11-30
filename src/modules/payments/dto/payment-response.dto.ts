import { ApiProperty, ApiResponse } from "@nestjs/swagger";

export class PaymentResponseDto {
    @ApiProperty({
        example: '12536rce365bkf-235bfdkj'
    })
    id: string;

    @ApiProperty({
        example: 'order-123'
    })
    orderId: string;

    @ApiProperty({
        example: 99.99
    })
    amount: number;

    @ApiProperty({
        example: 'user-123'
    })
    userId: string;

    @ApiProperty({
        example: 'INR'
    })
    currency: string;

    @ApiProperty({
        example: 'COMPLETED',
        enum: ['PENDING', 'COMPLETED', 'FAILED', 'CANCELLED']
    })
    status: string;

    @ApiProperty({
        example: 'STRIPE',
        nullable: true
    })
    paymentMethod: string | null;

    @ApiProperty({
        example: 'pi_536735346877'
    })
    transactionId: string | null;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}

export class CreatePaymentIntentResponseDto {
    @ApiProperty({
        example: 'pi_62638354538',
        description: 'Stripe client secret for payment confirmation'
    })
    clientSecret: string;

    @ApiProperty({
        example: '14344546-476866-hsf73948vkfj',
        description: 'Payment ID in database'
    })
    paymentId: string;
}

export class CreatePaymentIntentAPiResponseDto {
    @ApiProperty({
        example: true
    })
    success : boolean;

    @ApiProperty({
        type: CreatePaymentIntentResponseDto
    })
    data: CreatePaymentIntentResponseDto

    @ApiProperty({
        example: 'Payment intent created successfully.',
        required: false
    })
    message? : string;
}


export class PaymentAPiResponseDto {
    @ApiProperty({
        example: true
    })
    success : boolean;

    @ApiProperty({
        type: PaymentResponseDto
    })
    data: PaymentResponseDto

    @ApiProperty({
        example: 'Payment retrive successfully.',
        required: false
    })
    message? : string;
}