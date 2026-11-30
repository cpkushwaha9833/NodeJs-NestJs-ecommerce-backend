import { ApiProperty } from "@nestjs/swagger";
import { IsBoolean, IsNumber, IsOptional, IsString } from "class-validator";

export class CartProductResponseDto {
    @ApiProperty()
    @IsString()
    id: string;

    @ApiProperty()
    @IsString()
    name: string;

    @ApiProperty()
    @IsString()
    sku: string;

    @ApiProperty()
    @IsNumber()
    price: number;

    @ApiProperty()
    @IsString()
    imageUrl: string | null;
}

export class CartItemResponseDto {
    @ApiProperty()
    @IsString()
    id: string;

    @ApiProperty()
    @IsString()
    productId: string;

    @ApiProperty()
    @IsNumber()
    quantity: number;

    @ApiProperty()
    @IsString()
    price: number;

    @ApiProperty()
    @IsNumber()
    subtotal: number;

    @ApiProperty({
        type: CartProductResponseDto
    })
    product: CartProductResponseDto;
}

export class CartResponseDto {
    @ApiProperty()
    @IsString()
    id: string;

    @ApiProperty()
    @IsString()
    userId: string;

    @ApiProperty()
    @IsBoolean()
    checkOut: boolean;

    @ApiProperty({
        type: [CartItemResponseDto]
    })
    items: CartItemResponseDto[];

    @ApiProperty()
    @IsNumber()
    totalItems: number;

    @ApiProperty()
    @IsNumber()
    totalAmount: number;

    @ApiProperty()
    createdAt: Date;

    @ApiProperty()
    updatedAt: Date;
}
