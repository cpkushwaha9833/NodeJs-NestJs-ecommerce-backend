import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiBody,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { CartsService } from './carts.service.js';
import { GetUser } from '../../common/decorators/get-user.decorator.js';
import { ModerateThrottle, RelaxedThrottle } from '../../common/decorators/custom-throttler.decorator.js';
import { CartResponseDto } from './dto/cart-response.dto.js';
import { AddCartItemDto } from './dto/add-cart-item.dto.js';
import { UpdateCartItemDto } from './dto/update-cart-item.dto.js';

@ApiTags('carts')
@Controller('carts')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth('JWT-auth')
export class CartsController {
  constructor(private readonly cartService: CartsService) {}

  @Get()
  @RelaxedThrottle()
  @ApiOperation({
    summary: 'Get carts',
    description: 'Get all carts for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Carts fetch successfully',
    type: CartResponseDto,
  })
  getCart(@GetUser('id') userId: string) {
    return this.cartService.getCart(userId);
  }

  // POST /cart/items
  @Post('items')
  @ModerateThrottle()
  @ApiOperation({
    summary: 'Post cart',
    description: 'Add cart for the current user',
  })
  @ApiBody({
    type: AddCartItemDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Cart added successfully',
    type: CartResponseDto,
  })
  addItem(@GetUser('id') userId: string, @Body() dto: AddCartItemDto) {
    return this.cartService.addItem(userId, dto);
  }

  // PATCH /cart/items/:productId
  @Patch('items/:productId')
  @ApiOperation({
    summary: 'Update carts',
    description: 'Update cart for the current user for specific product id',
  })
  @ApiBody({
    type: UpdateCartItemDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Cart updated successfully',
    type: CartResponseDto,
  })
  updateItem(
    @GetUser('id') userId: string,
    @Param('productId') productId: string,
    @Body() dto: UpdateCartItemDto,
  ) {
    return this.cartService.updateItem(userId, productId, dto);
  }

  // DELETE /cart/items/:productId
  @Delete('items/:productId')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete cart of Product',
    description: 'Delete cart for the current user for specific product id',
  })
  @ApiResponse({
    status: 200,
    description: 'Cart deleted successfully',
  })
  removeItem(
    @GetUser('id') userId: string,
    @Param('productId') productId: string,
  ) {
    return this.cartService.removeItem(userId, productId);
  }

  // DELETE /cart
  @Delete()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Delete carts',
    description: 'Clear all carts for the current user',
  })
  @ApiResponse({
    status: 200,
    description: 'Carts cleared successfully',
  })
  clearCart(@GetUser('id') userId: string) {
    return this.cartService.clearCart(userId);
  }
}
