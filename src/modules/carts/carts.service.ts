import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service.js';
import { CartResponseDto } from './dto/cart-response.dto.js';
import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';

@Injectable()
export class CartsService {
    constructor(private prisma:PrismaService){}

    // Get or create an active cart for the user
  private async getOrCreateCart(userId: string) {
    let cart = await this.prisma.cart.findFirst({
      where: {
        userId,
        checkOut: false,
      },
    });

    if (!cart) {
      cart = await this.prisma.cart.create({
        data: {
          userId,
        },
      });
    }

    return cart;
  }

  // Map Prisma cart data into our API response
  private mapCart(cart: any): CartResponseDto {
    const items = cart.cartItems.map((item:any) => {
      const price = Number(item.product.price);
      const subtotal = price * item.quantity;

      return {
        id: item.id,
        productId: item.productId,
        quantity: item.quantity,
        price,
        subtotal,
        product: {
          id: item.product.id,
          name: item.product.name,
          sku: item.product.sku,
          price,
          imageUrl: item.product.imageUrl,
        },
      };
    });

    const totalItems = items.reduce(
      (sum:any, item:any) => sum + item.quantity,
      0,
    );

    const totalAmount = items.reduce(
      (sum:any, item:any) => sum + item.subtotal,
      0,
    );

    return {
      id: cart.id,
      userId: cart.userId,
      checkOut: cart.checkOut,
      items,
      totalItems,
      totalAmount: Number(totalAmount.toFixed(2)),
      createdAt: cart.createdAt,
      updatedAt: cart.updatedAt,
    };
  }

  // GET CART
  async getCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.getOrCreateCart(userId);

    const cartWithItems = await this.prisma.cart.findUnique({
      where: {
        id: cart.id,
      },
      include: {
        cartItems: {
          include: {
            product: true,
          },
        },
      },
    });

    return this.mapCart(cartWithItems);
  }

  // ADD ITEM TO CART
  async addItem(
    userId: string,
    dto: AddCartItemDto,
  ): Promise<CartResponseDto> {
    const product = await this.prisma.product.findUnique({
      where: {
        id: dto.productId,
      },
    });

    if (!product || !product.isActive) {
      throw new NotFoundException('Product not found or inactive');
    }

    if (product.stock < dto.quantity) {
      throw new BadRequestException('Insufficient product stock');
    }

    const cart = await this.getOrCreateCart(userId);

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: dto.productId,
        },
      },
    });

    const newQuantity = existingItem
      ? existingItem.quantity + dto.quantity
      : dto.quantity;

    if (newQuantity > product.stock) {
      throw new BadRequestException(
        'Requested quantity exceeds available stock',
      );
    }

    await this.prisma.cartItem.upsert({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId: dto.productId,
        },
      },
      update: {
        quantity: newQuantity,
      },
      create: {
        cartId: cart.id,
        productId: dto.productId,
        quantity: dto.quantity,
      },
    });

    return this.getCart(userId);
  }

  // UPDATE ITEM QUANTITY
  async updateItem(
    userId: string,
    productId: string,
    dto: UpdateCartItemDto,
  ): Promise<CartResponseDto> {
    const cart = await this.prisma.cart.findFirst({
      where: {
        userId,
        checkOut: false,
      },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const cartItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
      include: {
        product: true,
      },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    if (!cartItem.product.isActive) {
      throw new BadRequestException('Product is inactive');
    }

    if (dto.quantity > cartItem.product.stock) {
      throw new BadRequestException('Insufficient product stock');
    }

    await this.prisma.cartItem.update({
      where: {
        id: cartItem.id,
      },
      data: {
        quantity: dto.quantity,
      },
    });

    return this.getCart(userId);
  }

  // REMOVE ITEM
  async removeItem(
    userId: string,
    productId: string,
  ): Promise<CartResponseDto> {
    const cart = await this.prisma.cart.findFirst({
      where: {
        userId,
        checkOut: false,
      },
    });

    if (!cart) {
      throw new NotFoundException('Cart not found');
    }

    const cartItem = await this.prisma.cartItem.findUnique({
      where: {
        cartId_productId: {
          cartId: cart.id,
          productId,
        },
      },
    });

    if (!cartItem) {
      throw new NotFoundException('Cart item not found');
    }

    await this.prisma.cartItem.delete({
      where: {
        id: cartItem.id,
      },
    });

    return this.getCart(userId);
  }

  // CLEAR CART
  async clearCart(userId: string): Promise<CartResponseDto> {
    const cart = await this.prisma.cart.findFirst({
      where: {
        userId,
        checkOut: false,
      },
    });

    if (!cart) {
      return this.getCart(userId);
    }

    await this.prisma.cartItem.deleteMany({
      where: {
        cartId: cart.id,
      },
    });

    return this.getCart(userId);
  }
}
