import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiParam,
  ApiQuery,
  ApiResponse,
  ApiTags,
  ApiTooManyRequestsResponse,
  getSchemaPath,
} from '@nestjs/swagger';
import { Role } from '@prisma/client';
import {
  ModerateThrottle,
  RelaxedThrottle,
} from '../../common/decorators/custom-throttler.decorator.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.gaurd.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import {
  OrderApiResponseDto,
  OrderResponseDto,
  PaginatedOrderResponseDto,
} from './dto/order-response.dto.js';
import { QueryOrderDto } from './dto/query-order.dto.js';
import { UpdateOrderDto, UpdateOrderStatusDto } from './dto/update-order-status.dto.js';
import { OrdersService } from './orders.service.js';

@ApiTags('orders')
@ApiBearerAuth('JWT-auth')
@Controller('orders')
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ModerateThrottle()
  @ApiOperation({
    summary: 'Create a new order',
    description:
      'Creates a new order for the authenticated user, validates stock, and decrements product inventory.',
  })
  @ApiBody({ type: CreateOrderDto })
  @ApiResponse({
    status: 201,
    description: 'Order created successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid input or insufficient product stock.',
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 404,
    description: 'Product or cart not found.',
  })
  @ApiTooManyRequestsResponse({
    description: 'Too many request - rate limit exceeded',
  })
  async createOrder(
    @GetUser('id') userId: string,
    @Body() createOrderDto: CreateOrderDto,
  ) {
    return this.ordersService.create(userId, createOrderDto);
  }

  @Get('')
  @RelaxedThrottle()
  @ApiOperation({
    summary: 'Get current user orders',
    description:
      'Returns a paginated list of orders belonging to the currently authenticated user.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'User orders returned successfully.',
    type: PaginatedOrderResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  async findMyOrders(
    @GetUser('id') userId: string,
    @Query() queryDto: QueryOrderDto,
  ) {
    return this.ordersService.findMyOrders(userId, queryDto);
  }

  @Get()
  @Roles(Role.ADMIN)
  @ApiOperation({
    summary: 'Get all orders (Admin only)',
    description:
      'Returns a paginated list of all orders across all users. Accessible only by ADMIN.',
  })
  @ApiQuery({
    name: 'status',
    required: false,
    type: String,
  })
  @ApiQuery({
    name: 'page',
    required: false,
    type: Number,
  })
  @ApiQuery({
    name: 'limit',
    required: false,
    type: Number,
  })
  @ApiResponse({
    status: 200,
    description: 'All orders returned successfully.',
    schema: {
      type: 'object',
      properties: {
        data: {
          type: 'array',
          items: { $ref: getSchemaPath(OrderResponseDto) },
        },
        total: { type: 'number' },
        page: { type: 'number' },
        limit: { type: 'number' },
      },
    },
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden — ADMIN role required.',
  })
  async findAll(@Query() queryDto: QueryOrderDto) {
    return this.ordersService.findAll(queryDto);
  }

  //Get order by ID only for admin
  @Get('admin/:id')
  @Roles(Role.ADMIN)
  @RelaxedThrottle()
  @ApiOperation({
    summary: 'Get order by ID (Admin only)',
    description:
      'Returns a single order by ID. Accessible only by users with the ADMIN role.',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the order',
  })
  @ApiResponse({
    status: 200,
    description: 'Order found and returned successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Unauthorized.',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden — ADMIN role required.',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found.',
  })
  async findOneAdmin(@Param('id') id: string) {
    return this.ordersService.findOne(id);
  }

  //Get own order by id
  @Get(':id')
  @RelaxedThrottle()
  @ApiOperation({
    summary: 'Get an order by ID for current user',
    description:
      'Returns a single order by UUID. Accessible only by users with the ADMIN role.',
  })
  @ApiParam({
    name: 'id',
    description: 'The order Id',
  })
  @ApiResponse({
    status: 200,
    description: 'Order found and returned successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found.',
  })
  async findOwnOrder(@Param('id') id: string, @GetUser('id') userId: string) {
    return this.ordersService.findOne(id, userId);
  }


  //Admin update order
  @Patch('admin/:id')
  @Roles(Role.ADMIN)
  @ModerateThrottle()
  @ApiOperation({
    summary: '[ADMIN] Update any order',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the order',
  })
  @ApiBody({
    type: UpdateOrderDto
  })
  @ApiResponse({
    status: 200,
    description: 'Order update successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden — you can only cancel your own orders.',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found.',
  })
  async updateOrderAdmin(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto) {
    return this.ordersService.updateOrder(id, updateOrderDto);
  }


  //user update order
  @Patch(':id')
  @ModerateThrottle()
  @ApiOperation({
    summary: 'Update your own order',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the order',
  })
  @ApiBody({
    type: UpdateOrderDto
  })
  @ApiResponse({
    status: 200,
    description: 'Order update successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found.',
  })
  async updateOrder(@Param('id') id: string, @Body() updateOrderDto: UpdateOrderDto, @GetUser('id') userId:string) {
    return this.ordersService.updateOrder(id, updateOrderDto, userId);
  }


  //Admin: cancel an order
  @Delete('admin/:id')
  @Roles(Role.ADMIN)
  @ModerateThrottle()
  @ApiOperation({
    summary: 'Admin cancel order by ID',
  })
  @ApiParam({
    name: 'id',
    description: 'The ID of the order to cancel',
  })
  @ApiResponse({
    status: 200,
    description: 'Order cancelled successfully.',
    type: OrderApiResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Only PENDING orders can be cancelled.',
  })
  @ApiResponse({
    status: 404,
    description: 'Order not found.',
  })
  async cancelOrderAdmin(@Param('id') id: string) {
    return this.ordersService.cancelOrder(id);
  }


  // user cancel own order
  @Delete(':id')
    @ApiOperation({
      summary: 'Cancel own pending order',
      description:
        'Allows a user to cancel their own PENDING order and restores product stock.',
    })
    @ApiParam({
      name: 'id',
      description: 'The ID of the order to cancel'
    })
    @ApiResponse({
      status: 200,
      description: 'Order cancelled successfully.',
      type: OrderApiResponseDto,
    })
    @ApiResponse({
      status: 400,
      description: 'Only PENDING orders can be cancelled.',
    })
    @ApiResponse({
      status: 404,
      description: 'Order not found.',
    })
    async cancelOrderuser(@Param('id') id: string, @GetUser('id') userId: string) {
      return this.ordersService.cancelOrder(id, userId);
    }
}

