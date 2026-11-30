import { Body, Controller, Delete, Get, HttpCode, HttpStatus, Param, Patch, Post, Query, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiBody, ApiOperation, ApiParam, ApiProperty, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CategoryService } from './category.service.js';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard.js';
import { RolesGuard } from '../../common/guards/roles.gaurd.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { Role } from '@prisma/client';
import { CreateCategoryDto } from './dto/create-category.dto.js';
import { CategoryResponseDto } from './dto/category-response.dto.js';
import { QueryCategoryDto } from './dto/query-category.dto.js';
import { UpdateCategoryDto } from './dto/update-category.dto.js';

@ApiTags('categories')
@Controller('categories')
export class CategoryController {
    constructor(private readonly categoryService:CategoryService){}

    //create a new category
    @Post()
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({summary: 'Create a new category.'})
    @ApiBody({type: CreateCategoryDto})
    @ApiResponse({
        status:201,
        description:'Category created successfully.'
    })
    @ApiResponse({
        status:400,
        description:'Invalid input data.'
    })
    @ApiResponse({
        status:401,
        description:'Unauthorized.'
    })
    @ApiResponse({
        status:403,
        description:'Forbidden.'
    })
    async create(@Body() createCategoryDto: CreateCategoryDto): Promise<CategoryResponseDto>{
        return await this.categoryService.create(createCategoryDto)
    }

    //Get all categories
    @Get()
    @ApiOperation({
        summary: 'Get all categories',
        description: 'Returns a list of all categories with their product counts.',
    })
    @ApiResponse({
        status: 200,
        description: 'List of all categories returned successfully.',
        schema:{
            type: 'object',
            properties: {
                data: {
                    type: 'array',
                    items: { $ref: '#/components/schemas/CategoryResponseDto' }
                },
                meta: {
                    type: 'object',
                    properties: {
                        total: {type: 'number'},
                        page: {type: 'number'},
                        limit: {type: 'number'},
                        totalPages: {type: 'number'}
                    }
                }
            }
        }
    })
    async findAll(@Query() queryDto: QueryCategoryDto) {
        return await this.categoryService.findAll(queryDto);
    }

    // Get category by slug
    @Get('slug/:slug')
    @ApiOperation({
        summary: 'Get category by slug',
        description: 'Returns a single category by its URL-friendly slug along with its product count.',
    })
    @ApiParam({
        name: 'slug',
        description: 'The URL-friendly slug of the category to retrieve',
        example: 'electronics',
    })
    @ApiResponse({
        status: 200,
        description: 'Category found and returned successfully.',
        type: CategoryResponseDto,
    })
    @ApiResponse({
        status: 404,
        description: 'Category not found.',
    })
    async findBySlug(@Param('slug') slug: string): Promise<CategoryResponseDto> {
        return await this.categoryService.findBySlug(slug);
    }

    // Get category by ID
    @Get(':id')
    @ApiOperation({
        summary: 'Get category by ID',
        description: 'Returns a single category by its UUID along with its product count.',
    })
    @ApiResponse({
        status: 200,
        description: 'Category found and returned successfully.',
        type: CategoryResponseDto,
    })
    @ApiResponse({
        status: 404,
        description: 'Category not found.',
    })
    async findOne(@Param('id') id: string): Promise<CategoryResponseDto> {
        return await this.categoryService.findOne(id);
    }

    //Update category (Admin only)
    @Patch(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @ApiOperation({
        summary: 'Update category admin only'
    })
    @ApiBody({
        type: UpdateCategoryDto
    })
    @ApiResponse({
        status: 200,
        description: 'Category updated successfully',
        type: CategoryResponseDto
    })
    @ApiResponse({
        status: 404,
        description: 'Category not found.',
    })
    @ApiResponse({
        status: 409,
        description: 'Category slug already exists.',
    })
    async updateCategory(@Param('id') id: string, @Body() updateCategoryDto:UpdateCategoryDto): Promise<CategoryResponseDto> {
        return await this.categoryService.updateCategory(id, updateCategoryDto)
    }

    //Delete category (Admin only)
    @Delete(':id')
    @UseGuards(JwtAuthGuard, RolesGuard)
    @Roles(Role.ADMIN)
    @ApiBearerAuth('JWT-auth')
    @HttpCode(HttpStatus.OK)
    @ApiOperation({
        summary: 'Delete category (Admin only)',
        description: 'Deletes a category by its UUID. Only accessible by ADMIN users. Fails if the category still has associated products.',
    })
    @ApiResponse({
        status: 400,
        description: 'Cannot delete category with associated products.',
    })
    async deleteCategory(@Param('id') id: string): Promise<{ message: string }> {
        return await this.categoryService.deleteCategory(id);
    }
}
