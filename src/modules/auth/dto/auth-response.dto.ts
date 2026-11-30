import { ApiProperty } from "@nestjs/swagger";
import { Role } from "@prisma/client";

export class AuthResponseDto {
    @ApiProperty({
        description: 'JWT access token used for authenticating API requests',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
    })
    accessToken : string;

    @ApiProperty({
        description: 'JWT access token used for authenticating API requests',
        example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U',
    })
    refreshToken : string

    @ApiProperty({
        description: 'JWT access token used for authenticating API requests',
        example: {
            id: 'user-123',
            email: '<EMAIl>',
            firstName: 'John',
            lastName: 'Doe',
            role: 'USER'
        },
    })
    user:{
        id:string;
        email:string;
        firstName:string | null;
        lastName:string | null;
        role: Role;
    }
}