import { Body, Controller, Post, UseGuards, Get, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { ApiBadRequestResponse, ApiBearerAuth, ApiCreatedResponse, ApiNotFoundResponse, ApiOkResponse, ApiOperation, ApiParam, ApiResponse, ApiTags } from '@nestjs/swagger';
import { PaymentsService } from './payments.service.js';
import { CreatePaymentIntentAPiResponseDto, PaymentAPiResponseDto } from './dto/payment-response.dto.js';
import { CreatePaymentIntentDto } from './dto/create-payment-intent.dto.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { ConfirmPaymentDto } from './dto/confirm-payment.dto.js';

@Controller('payments')
@UseGuards(JwtAuthGuard)
@ApiTags('payments')
@ApiBearerAuth('JWT-auth')
export class PaymentsController {
    constructor(private readonly paymentsService: PaymentsService){}

    @Post('craete-intent')
    @ApiResponse({
        summary: 'Create payment intent',
        description: 'Create a payment intent for an order'
    })
    @ApiCreatedResponse({
        description: 'Payment intent created successfully.',
        type: CreatePaymentIntentAPiResponseDto
    })
    @ApiBadRequestResponse({
        description:'Invalid data or order not found'
    })
    async CreatePaymentIntent(@Body() createPaymentIntentDto: CreatePaymentIntentDto, @GetUser('id') userId:string){
        return await this.paymentsService.createPaymentIntent(userId, createPaymentIntentDto)
    }


    @Post('confirm')
    @ApiResponse({
        summary:'Confirm payment',
        description: 'Confirm a payment intent for an order'
    })
    @ApiResponse({
        status:200,
        description: 'Payment confirmed successfully',
        type: PaymentAPiResponseDto
    })
    @ApiBadRequestResponse({
        description: 'Payment not found or already completed'
    })
    async confirmPayment(@Body() confirmPaymentDto:ConfirmPaymentDto, @GetUser('id') userId:string){
        return await this.paymentsService.confirmPayment(userId, confirmPaymentDto)
    }


    @Get()
    @ApiOperation({
        summary: 'Get all payments',
        description: 'get all payment for the current user'
    })
    @ApiResponse({
        status: 200,
        description: 'Payment retrieved successfully',
        type: PaymentAPiResponseDto
    })
    async findAll(@GetUser('id') userId: string){
        return await this.paymentsService.findAll(userId)
    }


    @Get(':id')
    @ApiParam({
        name:'id',
        description: 'Payment ID',
        example: '478dfhgrk38474-46574-7gsjdfh478-3gjh'
    })
    @ApiOperation({
        summary: 'Get payment by ID',
        description: 'Get a specific payment by its ID'
    })
    @ApiOkResponse({
        description: 'Payment retrived successfully.',
        type: PaymentAPiResponseDto
    })
    @ApiNotFoundResponse({
        description: 'Payment not found'
    })
    async findOne(@Param('id') id:string, @GetUser('id') userId:string){
        return await this.paymentsService.findOne(userId, id)
    }

    @Get('order/:orderId')
    @ApiParam({
        name:'orderId',
        description: 'Order ID',
        example: 'order-123'
    })
    @ApiOperation({
        summary: 'Get payment by ID',
        description: 'Get payment information for a specific order'
    })
    @ApiOkResponse({
        description: 'Payment retrived successfully.',
        type: PaymentAPiResponseDto
    })
    @ApiNotFoundResponse({
        description: 'Payment not found'
    })
    async findByOrder(@Param('OrderId') OrderId:string, @GetUser('id') userId:string){
        return await this.paymentsService.findByOrder(OrderId, userId)
    }
}
