import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  Order,
  OrderItem,
  OrderStatus,
  Prisma,
  Product,
  Role,
  User,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CreateOrderDto } from './dto/create-order.dto.js';
import {
  OrderApiResponseDto,
  OrderResponseDto,
} from './dto/order-response.dto.js';
import { QueryOrderDto } from './dto/query-order.dto.js';
import { UpdateOrderDto } from './dto/update-order-status.dto.js';



@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(
    userId: string,
    createOrderDto: CreateOrderDto,
  ): Promise<OrderApiResponseDto<OrderResponseDto>> {
    const { items, shippingAddress } = createOrderDto;

    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new NotFoundException(
          `Product with ID ${item.productId} not found`,
        );
      }

      if (product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${product.name}". Available: ${product.stock}, requested: ${item.quantity}.`,
        );
      }
    }

    const total = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0,
    )

    const lastCart = await this.prisma.cart.findFirst({
      where: {userId, checkOut: false},
      orderBy: {createdAt: 'desc'}
    })

    const order = await this.prisma.$transaction(async (tx)=>{
      const newOrder = await tx.order.create({
        data: {
          userId,
          cartId: lastCart?.id,
          shippingAddress,
          status: OrderStatus.PENDING,
          totalAmount: total,
          orderItems: {
            create: items.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
            })),
          },
        },
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          user:true
        },
      });

      for(const item of items){
        await tx.product.update({
          where:{id:item.productId},
          data:{stock:{decrement:item.quantity}}
        })
      }
      return newOrder
    }
    )
    
    return this.wrap(order)
  }


  // Get all orders for admin
  async findAll(queryDto: QueryOrderDto): Promise<{
    data: OrderResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { status, page = 1, limit = 10, search } = queryDto;

    const where: any = {};
    if (status) {
      where.status = status;
    }
    if (search) {
      where.OR = [
        {id: {contains: search, mode: 'insensitive'}},
        {orderNumber: {contains: search, mode: 'insensitive'}}
      ]
    }

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
      }),
      this.prisma.order.count({where})
    ]);

    return {
      data: orders.map((order) => this.map(order)),
      total,
      page,
      limit,
    };
  }


  //get user current orders
  async findMyOrders(
    userId: string,
    queryDto: QueryOrderDto,
  ): Promise<{
    data: OrderResponseDto[];
    total: number;
    page: number;
    limit: number;
  }> {
    const { status, page = 1, limit = 10, search } = queryDto;

    const where: Prisma.OrderWhereInput = { userId };

    if (status) {
      where.status = status;
    }

    if (search) {
      where.OR = [
        { id: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [total, orders] = await Promise.all([
      this.prisma.order.count({ where }),
      this.prisma.order.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: 'desc' },
        include: {
          orderItems: {
            include: {
              product: true,
            },
          },
          user: true,
        },
      }),
      this.prisma.order.count({where})
    ]);

    return {
      data: orders.map((order) => this.map(order)),
      total,
      page,
      limit,
    };
  }

  // Get order by ID (Admin only)
  async findOne(id: string, userId?:string): Promise<OrderApiResponseDto<OrderResponseDto>> {

    const where: any = {id}
    if(userId) where.userId = userId

    const order = await this.prisma.order.findFirst({
      where,
      include: {
        orderItems: {
          include: {
            product: true,
          },
        },
        user: true,
      },
    });

    if (!order) {
      throw new NotFoundException(`Order with id "${id}" not found.`);
    }

    return this.wrap(order);
  }


  //update order by admin or user
  async updateOrder(id: string, updateOrderDto: UpdateOrderDto, userId?:string): Promise<OrderApiResponseDto<OrderResponseDto>>{
    const where:any = {id}
    if(userId) where.userId = userId;

    const existing = await this.prisma.order.findUnique({
      where
    });

    if(!existing) throw new NotFoundException(`Order ${id} not found`);

    const update = await this.prisma.order.update({
      where: {id},
      data: updateOrderDto,
      include: {
        orderItems: {
          include: {
            product: true
          }
        },
        user: true
      }
    })
    return this.wrap(update)
  }


  //cancel order -- Admin
  async cancelOrder(id: string, userId?:string): Promise<OrderApiResponseDto<OrderResponseDto>>{
    const where : any = {id}

    if(userId) where.userId = userId;

    const order = await this.prisma.order.findFirst({
      where,
      include: {
        orderItems: true,
        user: true
      }
    })
    
    if(!order) throw new NotFoundException(`Order ${id} not found`);

    if(order.status !== OrderStatus.PENDING){
      throw new BadRequestException('only pending order can be cancelled')
    }

    const cancelled = await this.prisma.$transaction(async (tx)=>{
      for(const item of order.orderItems){
        await tx.product.update({
          where: {id: item.productId},
          data: {stock: {increment: item.quantity}}
        })
      }

      return tx.order.update({
        where: {id},
        data: {status: OrderStatus.CANCELLED},
        include: {
          orderItems: {
            include: {
              product: true
            }
          },
          user: true
        }
      })

    })
    return this.wrap(cancelled)
  }
  
  private wrap(
    order: Order & {
      orderItems: (OrderItem & { product: Product })[];
      user: User;
    },
  ): OrderApiResponseDto<OrderResponseDto> {
    return {
      success: true,
      message: 'Order reterived',
      data: this.map(order),
    };
  }

  private map(
    order: Order & {
      orderItems: (OrderItem & { product: Product })[];
      user: User;
    },
  ): OrderResponseDto {
    return {
      id: order.id,
      userId: order.userId,
      status: order.status,
      total: Number(order.totalAmount),
      shippingAddress: order.shippingAddress ?? '',
      items: order.orderItems.map((item) => ({
        id: item.id,
        productId: item.productId,
        productName: item.product.name,
        quantity: item.quantity,
        price: Number(item.price),
        subtotal: Number(item.price) * item.quantity,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      })),
      ...(order.user && {
        userEmail: order.user.email,
        userName: `${order.user.firstName || ''} ${order.user.lastName || ''}`.trim()
      }),
      createdAt: order.createdAt,
      updatedAt: order.updatedAt
    }
  }
}
